#!/usr/bin/env node
/* Send bounded, authenticated source-withdrawal batches to the translation bridge. */
import fs from "node:fs";
import {pathToFileURL} from "node:url";
import path from "node:path";
import {bridgeCall} from "./enqueue-via-oidc.mjs";

export const MAX_BATCH=20;
const TYPES=new Set(["dictionary_entry","lesson","daily_learning_item","flashcard_item"]);
export function validateWithdrawal(row){
 if(!row||typeof row!=="object"||Array.isArray(row)||
  !TYPES.has(row.content_type)||
  typeof row.source_id!=="string"||!row.source_id.trim()||row.source_id.length>240||
  typeof row.source_language!=="string"||!/^[a-z]{2,3}$/.test(row.source_language)){
  throw new Error("Invalid static source withdrawal record.");
 }
 return {content_type:row.content_type,source_id:row.source_id,source_language:row.source_language};
}
export async function withdraw(rows,bridgeUrl,call=bridgeCall){
 const unique=new Map();
 for(const row of rows){
  const item=validateWithdrawal(row),key=[item.content_type,item.source_language,item.source_id].join("|");
  unique.set(key,item);
 }
 const all=[...unique.values()];
 for(let offset=0;offset<all.length;offset+=MAX_BATCH){
  const result=await call({action:"withdraw",sources:all.slice(offset,offset+MAX_BATCH)},bridgeUrl);
  if(result.disabled)throw new Error("Translation source withdrawal is disabled at the bridge.");
 }
 return {records:all.length,batches:Math.ceil(all.length/MAX_BATCH)};
}
async function main(){
 const files=process.argv.slice(2);
 if(!files.length)throw new Error("Usage: node scripts/translation/withdraw-via-oidc.mjs <removed.jsonl> [...]");
 const rows=[];
 for(const file of files){
  for(const [i,line] of fs.readFileSync(file,"utf8").split(/\r?\n/).entries()){
   if(!line.trim())continue;
   try{rows.push(JSON.parse(line));}catch{throw new Error(file+":"+(i+1)+": invalid JSON");}
  }
 }
 const result=await withdraw(rows,process.env.TRANSLATION_BRIDGE_URL);
 process.stdout.write(JSON.stringify(result)+"\n");
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 main().catch(error=>{process.stderr.write(error.message+"\n");process.exitCode=1;});
}
