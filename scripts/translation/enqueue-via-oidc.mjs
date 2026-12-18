#!/usr/bin/env node
/* Send revision-guarded source envelopes through the OIDC bridge; never expose service-role credentials. */
import fs from "node:fs";
import path from "node:path";
import {pathToFileURL} from "node:url";

export const ALLOWED_TYPES=new Set(["dictionary_entry","lesson","daily_learning_item","flashcard_item"]);
export const MAX_RECORD_BYTES=64000;
export const MAX_BATCH=20;
export const AUDIENCE="https://github.com/WhiteWingCat/swiftdictionary";

export function validateEnvelope(value){
 if(!value||typeof value!=="object"||Array.isArray(value))throw new Error("Source envelope must be an object.");
 for(const key of ["contentType","sourceId","sourceRevision","sourceLanguage"]){
  if(typeof value[key]!=="string"||!value[key].trim())throw new Error(key+" is required.");
 }
 if(!ALLOWED_TYPES.has(value.contentType))throw new Error("Unsupported source content type: "+value.contentType);
 if(value.sourceId.length>240||value.sourceRevision.length>64||! /^[a-z]{2,3}$/.test(value.sourceLanguage))throw new Error("Source identity or language code is invalid.");
 if(!value.payload||typeof value.payload!=="object")throw new Error("Source payload must be a non-empty object or array.");
 if(Array.isArray(value.payload)?value.payload.length===0:Object.keys(value.payload).length===0)throw new Error("Source payload must not be empty.");
 if(Buffer.byteLength(JSON.stringify(value.payload),"utf8")>MAX_RECORD_BYTES)throw new Error("Source payload exceeds the 64 KB limit.");
 return {
  content_type:value.contentType,source_id:value.sourceId,source_revision:value.sourceRevision,
  source_language:value.sourceLanguage,payload:value.payload,
  schema_version:typeof value.schemaVersion==="string"?value.schemaVersion.slice(0,64):"1",
  prompt_version:typeof value.promptVersion==="string"?value.promptVersion.slice(0,64):"u3.11-1"
 };
}

export function deduplicateEnvelopes(rows){
 const unique=new Map();
 for(const row of rows){
  const key=[row.content_type,row.source_id,row.source_language].join("|");
  const prior=unique.get(key);
  if(prior&&JSON.stringify(prior)!==JSON.stringify(row))throw new Error("Conflicting duplicate source envelope: "+key);
  unique.set(key,row);
 }
 return [...unique.values()];
}

export function readEnvelopes(files){
 const rows=[];
 for(const file of files){
  const content=fs.readFileSync(file,"utf8");
  for(const [index,line] of content.split(/\r?\n/).entries()){
   if(!line.trim())continue;
   try{rows.push(validateEnvelope(JSON.parse(line)));}
   catch(error){throw new Error(file+":"+String(index+1)+": "+error.message);}
  }
 }
 return deduplicateEnvelopes(rows);
}

async function oidcToken(){
 const endpoint=process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
 const requestToken=process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
 if(!endpoint||!requestToken)throw new Error("GitHub Actions OIDC token request is unavailable; grant id-token: write.");
 const url=new URL(endpoint);url.searchParams.set("audience",AUDIENCE);
 const response=await fetch(url,{headers:{Authorization:"Bearer "+requestToken},signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw new Error("Could not obtain GitHub OIDC identity (HTTP "+response.status+").");
 const body=await response.json();
 if(typeof body.value!=="string"||!body.value)throw new Error("GitHub OIDC response did not contain a token.");
 return body.value;
}

export async function bridgeCall(body,bridgeUrl){
 if(!bridgeUrl)throw new Error("TRANSLATION_BRIDGE_URL is required.");
 const token=await oidcToken();
 const response=await fetch(bridgeUrl,{
  method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
  body:JSON.stringify(body),signal:AbortSignal.timeout(30000)
 });
 const result=await response.json().catch(()=>({}));
 if(!response.ok||result.ok!==true)throw new Error("Translation bridge request failed (HTTP "+response.status+").");
 if(result.disabled)throw new Error("Translation source/rollout controls are disabled at the bridge.");
 return result;
}

export async function enqueue(rows,bridgeUrl){
 if(!rows.length)return {validated:0,enqueued:0};
 let enqueued=0;
 for(let offset=0;offset<rows.length;offset+=MAX_BATCH){
  const result=await bridgeCall({action:"enqueue",jobs:rows.slice(offset,offset+MAX_BATCH)},bridgeUrl);
  enqueued+=Number(result.enqueued)||0;
 }
 return {validated:rows.length,enqueued};
}

export async function configureRollout(targetLanguage,sourceLanguages,bridgeUrl){
 if(!/^[a-z]{2,3}$/.test(targetLanguage)||!Array.isArray(sourceLanguages)||!sourceLanguages.length||sourceLanguages.length>20)
  throw new Error("Invalid target language or source-course order.");
 const result=await bridgeCall({action:"configure_rollout",target_language:targetLanguage,mode:"course_first",source_languages:sourceLanguages},bridgeUrl);
 if(result.configured!==true)throw new Error("The translation rollout was not configured.");
 return result;
}

export async function enqueueDatabaseCourseSources(targetLanguage,sourceLanguage,bridgeUrl){
 if(!/^[a-z]{2,3}$/.test(targetLanguage)||! /^[a-z]{2,3}$/.test(sourceLanguage)||targetLanguage===sourceLanguage)
  throw new Error("Invalid database-backed source-course request.");
 const result=await bridgeCall({action:"enqueue_course_database_sources",target_language:targetLanguage,source_language:sourceLanguage},bridgeUrl);
 if(!Number.isInteger(Number(result.source_records))||Number(result.source_records)<0)
  throw new Error("Database-backed course inventory returned an invalid count.");
 return Number(result.source_records);
}

export async function completeCourseScan(targetLanguage,sourceLanguage,expectedSourceCount,bridgeUrl){
 if(!Number.isInteger(expectedSourceCount)||expectedSourceCount<0)throw new Error("Invalid course source count.");
 const result=await bridgeCall({action:"complete_course_scan",target_language:targetLanguage,source_language:sourceLanguage,expected_source_count:expectedSourceCount},bridgeUrl);
 if(result.completed!==true)throw new Error("The translation course scan was not completed.");
 return result;
}

async function main(){
 const args=process.argv.slice(2),dryRun=args.includes("--dry-run"),files=args.filter(x=>x!=="--dry-run");
 if(!files.length)throw new Error("Usage: node scripts/translation/enqueue-via-oidc.mjs <source.jsonl> [...] [--dry-run]");
 const rows=readEnvelopes(files);
 if(dryRun){process.stdout.write(JSON.stringify({dryRun:true,validated:rows.length,batches:Math.ceil(rows.length/MAX_BATCH)})+"\n");return;}
 const result=await enqueue(rows,process.env.TRANSLATION_BRIDGE_URL);
 process.stdout.write(JSON.stringify(result)+"\n");
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 main().catch(error=>{process.stderr.write(error.message+"\n");process.exitCode=1;});
}
