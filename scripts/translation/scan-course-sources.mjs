#!/usr/bin/env node
/* Build a complete, revision-pinned course inventory before allowing course-first queue progression. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {spawnSync} from "node:child_process";
import {pathToFileURL} from "node:url";
import {readEnvelopes,enqueue,enqueueDatabaseCourseSources,configureRollout,completeCourseScan} from "./enqueue-via-oidc.mjs";

const args=process.argv.slice(2),arg=name=>{const i=args.indexOf(name);return i<0?null:args[i+1];};
const target=arg("--target"),targetsRaw=arg("--targets"),source=arg("--source"),orderRaw=arg("--configure-order"),dryRun=args.includes("--dry-run"),skipStaticEnqueue=args.includes("--skip-static-enqueue");
const supported=["en","zh","ms","ja","ko"];
const configured=["en","zh","ms","ja"]; // Current staging languages; keep future targets out of automatic source order until registered.
const targets=targetsRaw?targetsRaw.split(",").map(x=>x.trim()).filter(Boolean):[target];
if(!targets.length||targets.length>20||new Set(targets).size!==targets.length||
 targets.some(x=>!supported.includes(x)||x===source)||!supported.includes(source||""))
 throw new Error("Usage: node scripts/translation/scan-course-sources.mjs (--target <target> | --targets en,zh,ms) --source <en|zh|ms|ja> [--configure-order en,zh,ms|auto] [--dry-run]");
if(targetsRaw&&target)throw new Error("Use either --target or --targets, not both.");
function orderFor(targetLanguage){
 if(!orderRaw)return null;
 if(orderRaw==="auto")return [source,...configured.filter(code=>code!==source&&code!==targetLanguage)];
 const order=orderRaw.split(",").map(x=>x.trim()).filter(Boolean);
 if(order.length<1||order.length>20||new Set(order).size!==order.length||
  order.some(x=>!supported.includes(x)||x===targetLanguage)||!order.includes(source))
  throw new Error("--configure-order must include the source and exclude each target language.");
 return order;
}
const rolloutOrders=Object.fromEntries(targets.map(language=>[language,orderFor(language)]));
const root=process.cwd(),temp=fs.mkdtempSync(path.join(os.tmpdir(),"swift-u311-course-scan-"));
const exporters=[
 ["dictionary","scripts/translation/export-dictionary-sources.mjs",supported],
 ["lessons","scripts/translation/export-lesson-sources.mjs",["en","zh","ms","ja"]],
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
 const summary={targets,source,sourceRecords:rows.length,contentTypes:[...new Set(rows.map(row=>row.content_type))].sort()};
 if(dryRun){
  process.stdout.write(JSON.stringify({dryRun:true,...summary})+"\\n");
 }else{
  const bridgeUrl=process.env.TRANSLATION_BRIDGE_URL;
  if(!bridgeUrl)throw new Error("TRANSLATION_BRIDGE_URL is required.");
  for(const language of targets){
   const order=rolloutOrders[language];
   if(order)await configureRollout(language,order,bridgeUrl);
  }
  // Register database-backed records per target, then enqueue the static source envelope once.
  const databaseSourceCounts={};
  for(const language of targets){
   databaseSourceCounts[language]=await enqueueDatabaseCourseSources(language,source,bridgeUrl);
  }
  const queued=skipStaticEnqueue?{validated:rows.length,enqueued:0,staticEnqueueSkipped:true}:await enqueue(rows,bridgeUrl);
  const scanResults={};
  for(const language of targets){
   const totalSourceCount=rows.length+databaseSourceCounts[language];
   await completeCourseScan(language,source,totalSourceCount,bridgeUrl);
   scanResults[language]={databaseSourceCount:databaseSourceCounts[language],totalSourceCount,scanComplete:true};
  }
  process.stdout.write(JSON.stringify({...summary,...queued,scanResults})+"\\n");
 }
}finally{
 fs.rmSync(temp,{recursive:true,force:true});
}
