#!/usr/bin/env node
/* Build a complete, revision-pinned course inventory before allowing course-first queue progression. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {spawnSync} from "node:child_process";
import {pathToFileURL} from "node:url";
import {readEnvelopes,enqueue,enqueueDatabaseCourseSources,configureRollout,completeCourseScan} from "./enqueue-via-oidc.mjs";

const args=process.argv.slice(2),arg=name=>{const i=args.indexOf(name);return i<0?null:args[i+1];};
const target=arg("--target"),source=arg("--source"),orderRaw=arg("--configure-order"),dryRun=args.includes("--dry-run");
const supported=["en","zh","ms","ja"];
if(!/^[a-z]{2,3}$/.test(target||"")||!supported.includes(source||"")||target===source)
 throw new Error("Usage: node scripts/translation/scan-course-sources.mjs --target <target> --source <en|zh|ms> [--configure-order en,zh,ms] [--dry-run]");
const order=orderRaw?orderRaw.split(",").map(x=>x.trim()).filter(Boolean):null;
if(order&&(order.length<1||order.length>20||new Set(order).size!==order.length||order.some(x=>!supported.includes(x)||x===target)||!order.includes(source)))
 throw new Error("--configure-order must be a unique ordered list of supported source courses and include --source.");
const root=process.cwd(),temp=fs.mkdtempSync(path.join(os.tmpdir(),"swift-u311-course-scan-"));
const exporters=[
 ["dictionary","scripts/translation/export-dictionary-sources.mjs",supported],
 ["lessons","scripts/translation/export-lesson-sources.mjs",["en","zh","ms"]],
 ["daily","scripts/translation/export-daily-learning-sources.mjs",["en","zh","ms"]],
 ["flashcards","scripts/translation/export-flashcard-sources.mjs",["en","zh"]]
];
function runExporter(name,script,output){
 const run=spawnSync(process.execPath,[script,"--language",source,"--all-ids","--out",output],{
  cwd:root,encoding:"utf8",env:{...process.env,SWIFT_TRANSLATION_DIFF_MODE:"1"}
 });
 if(run.status!==0)throw new Error(name+" full-course export failed: "+(run.stderr||run.stdout||"unknown error").trim());
}
try{
 const files=[];
 for(const [name,script,languages] of exporters){
  if(!languages.includes(source))continue;
  const output=path.join(temp,name+".jsonl");
  runExporter(name,script,output);
  files.push(output);
 }
 const rows=readEnvelopes(files);
 if(rows.some(row=>row.source_language!==source))throw new Error("Full-course scan contains a source-language mismatch.");
 const summary={target,source,sourceRecords:rows.length,contentTypes:[...new Set(rows.map(row=>row.content_type))].sort()};
 if(dryRun){
  process.stdout.write(JSON.stringify({dryRun:true,...summary})+"\\n");
 }else{
  const bridgeUrl=process.env.TRANSLATION_BRIDGE_URL;
  if(!bridgeUrl)throw new Error("TRANSLATION_BRIDGE_URL is required.");
  if(order)await configureRollout(target,order,bridgeUrl);
  // Validate target-language activation before static enqueue can fan out to any enabled targets.
  const databaseSourceCount=await enqueueDatabaseCourseSources(target,source,bridgeUrl);
  const queued=await enqueue(rows,bridgeUrl);
  await completeCourseScan(target,source,rows.length+databaseSourceCount,bridgeUrl);
  process.stdout.write(JSON.stringify({...summary,...queued,databaseSourceCount,totalSourceCount:rows.length+databaseSourceCount,scanComplete:true})+"\\n");
 }
}finally{
 fs.rmSync(temp,{recursive:true,force:true});
}
