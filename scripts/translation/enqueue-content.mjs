#!/usr/bin/env node
import fs from "node:fs";

function validateEnvelope(value) {
 if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Each input line must be a JSON object.");
 for (const key of ["contentType","sourceId","sourceRevision","sourceLanguage"]) {
  if (typeof value[key] !== "string" || !value[key].trim()) throw new Error(key + " is required.");
 }
 if (!/^[a-z][a-z0-9_]{1,63}$/.test(value.contentType)) throw new Error("contentType must be a stable snake_case identifier.");
 if (!value.payload || typeof value.payload !== "object" || (Array.isArray(value.payload) ? value.payload.length === 0 : Object.keys(value.payload).length === 0)) {
  throw new Error("payload must be a non-empty object or array.");
 }
 if (Buffer.byteLength(JSON.stringify(value.payload),"utf8") > 64000) throw new Error("payload exceeds the 64 KB translation limit.");
 return value;
}

async function main() {
 const inputPath=process.argv[2],dryRun=process.argv.includes("--dry-run");
 if(!inputPath) throw new Error("Usage: node scripts/translation/enqueue-content.mjs <source-envelopes.jsonl> [--dry-run]");
 const envelopes=fs.readFileSync(inputPath,"utf8").split(/\r?\n/).filter(line=>line.trim()).map((line,index)=>{
  try{return validateEnvelope(JSON.parse(line));}
  catch(error){throw new Error("Invalid input line "+(index+1)+": "+error.message);}
 });
 if(!envelopes.length) throw new Error("Input contains no source envelopes.");
 const keys=new Set();
 for(const envelope of envelopes){
  const key=[envelope.contentType,envelope.sourceId,envelope.sourceRevision,envelope.sourceLanguage].join("|");
  if(keys.has(key)) throw new Error("Duplicate source envelope in one input: "+key);
  keys.add(key);
 }
 if(dryRun){
  process.stdout.write(JSON.stringify({dryRun:true,validated:envelopes.length,sourceLanguages:[...new Set(envelopes.map(x=>x.sourceLanguage))]})+"\n");
  return;
 }
 const supabaseUrl=process.env.SUPABASE_URL;
 const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!supabaseUrl||!serviceKey) throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be configured as server-side secrets.");
 let enqueued=0;
 for(const envelope of envelopes){
  const response=await fetch(supabaseUrl.replace(/\/$/,"")+"/rest/v1/rpc/u311_enqueue_translation_jobs",{
   method:"POST",
   headers:{"apikey":serviceKey,"Authorization":"Bearer "+serviceKey,"Content-Type":"application/json"},
   body:JSON.stringify({
    p_content_type:envelope.contentType,p_source_id:envelope.sourceId,
    p_source_revision:envelope.sourceRevision,p_source_language:envelope.sourceLanguage,
    p_source_payload:envelope.payload,p_schema_version:envelope.schemaVersion||"1",
    p_prompt_version:envelope.promptVersion||"u3.11-1"
   }),
   signal:AbortSignal.timeout(20000)
  });
  if(!response.ok) throw new Error("Supabase enqueue RPC failed for "+envelope.sourceId+" (HTTP "+response.status+").");
  enqueued+=Number(await response.json())||0;
 }
 process.stdout.write(JSON.stringify({validated:envelopes.length,enqueued})+"\n");
}
main().catch(error=>{process.stderr.write(error.message+"\n");process.exitCode=1;});
