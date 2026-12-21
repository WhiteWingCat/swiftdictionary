#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {spawnSync} from "node:child_process";

const cases=[
 {language:"en",id:"b-sentence",mustContain:"Build a clear basic sentence"},
 {language:"zh",id:"zh-b-pinyin-foundations",mustContain:"拼音基础与四声"},
 {language:"ms",id:"ms-b-greetings",mustContain:"Memberi salam dan menyapa"}
];
const temp=fs.mkdtempSync(path.join(os.tmpdir(),"swift-u311-lessons-"));
try{
 for(const item of cases){
  const ids=path.join(temp,item.language+".ids"),out=path.join(temp,item.language+".jsonl");
  fs.writeFileSync(ids,item.id+"\n");
  const run=spawnSync(process.execPath,["scripts/translation/export-lesson-sources.mjs","--language",item.language,"--ids-file",ids,"--out",out],{encoding:"utf8"});
  assert.equal(run.status,0,item.language+" Lesson exporter failed: "+run.stderr);
  const rows=fs.readFileSync(out,"utf8").trim().split(/\r?\n/).map(JSON.parse);
  assert.equal(rows.length,1);
  const row=rows[0];
  assert.equal(row.contentType,"lesson");
  assert.equal(row.sourceId,item.id);
  assert.equal(row.sourceLanguage,item.language);
  assert.equal(row.payload.title,item.mustContain);
  assert.equal(row.payload.id,item.id);
  assert.ok(row.payload.explanation||row.payload.summary,"Lesson learning text is required");
  assert.ok(!("topicDisplay" in row.payload),"localized display objects must be projected to source-language text");
 }
 const japaneseOut=path.join(temp,"ja.jsonl");
 const japanese=spawnSync(process.execPath,["scripts/translation/export-lesson-sources.mjs","--language","ja","--all-ids","--out",japaneseOut],{encoding:"utf8",env:{...process.env,SWIFT_TRANSLATION_DIFF_MODE:"1"}});
 assert.equal(japanese.status,0,"Japanese Lesson exporter must accept an empty pre-course catalogue and future Japanese assets: "+japanese.stderr);
 const japaneseRows=fs.readFileSync(japaneseOut,"utf8").split(/\r?\n/).filter(Boolean).map(JSON.parse);
 const japaneseManifest=JSON.parse(fs.readFileSync("content/languages/ja/manifest.json","utf8"));
 assert.ok(japaneseRows.every(row=>row.contentType==="lesson"&&row.sourceLanguage==="ja"),"Japanese Lesson export must retain source-language metadata");
 assert.equal(japaneseRows.length,japaneseManifest.packages.lessons.totalLessons,"Japanese source exporter must load the full manifest-registered curriculum.");
 const greeting=japaneseRows.find(row=>row.sourceId==="ja.lesson.n5.greetings");
 assert.ok(greeting,"Japanese N5 greeting lesson must be exported.");
 assert.ok(greeting.payload.examples[0].reading,"Kana readings must survive source export.");
 assert.ok(greeting.payload.practices[0].q&&Array.isArray(greeting.payload.practices[0].options),"Runtime practice fields must be adapted for Translation Bus export.");
 assert.equal(greeting.sourceRevision,"1","Source revision must be pinned for stale-output protection.");

 const empty=path.join(temp,"empty.ids"),out=path.join(temp,"empty.jsonl");
 fs.writeFileSync(empty,"");
 const run=spawnSync(process.execPath,["scripts/translation/export-lesson-sources.mjs","--language","en","--ids-file",empty,"--out",out],{encoding:"utf8"});
 assert.notEqual(run.status,0,"unfiltered Lesson export must be blocked");
 const unguarded=spawnSync(process.execPath,["scripts/translation/export-lesson-sources.mjs","--language","en","--all-ids","--out",out],{encoding:"utf8",env:{...process.env,SWIFT_TRANSLATION_DIFF_MODE:"0"}});
 assert.notEqual(unguarded.status,0,"all-entry Lesson export must require internal diff mode");
 process.stdout.write("U3.11 Lesson exporter fixtures passed for en/zh/ms/ja.\n");
}finally{fs.rmSync(temp,{recursive:true,force:true});}
