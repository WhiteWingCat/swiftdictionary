#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {spawnSync} from "node:child_process";
const cases=[
 {language:"en",id:"daily-learning.topics.topic-present-perfect-01",mustContain:"Past simple or present perfect?"},
 {language:"zh",id:"daily-learning.topics.zh-topic-tones-01",mustContain:"认识普通话四声"},
 {language:"ms",id:"daily-learning.topics.ms-topic-greetings-01",mustContain:"Pilih sapaan mengikut waktu"}
];
const temp=fs.mkdtempSync(path.join(os.tmpdir(),"swift-u311-daily-"));
try{
 for(const item of cases){
  const ids=path.join(temp,item.language+".ids"),out=path.join(temp,item.language+".jsonl");
  fs.writeFileSync(ids,item.id+"\n");
  const run=spawnSync(process.execPath,["scripts/translation/export-daily-learning-sources.mjs","--language",item.language,"--ids-file",ids,"--out",out],{encoding:"utf8"});
  assert.equal(run.status,0,item.language+" Daily Learning exporter failed: "+run.stderr);
  const rows=fs.readFileSync(out,"utf8").trim().split(/\r?\n/).map(JSON.parse);
  assert.equal(rows.length,1);
  const row=rows[0];assert.equal(row.contentType,"daily_learning_item");assert.equal(row.sourceId,item.id);assert.equal(row.sourceLanguage,item.language);
  assert.ok(JSON.stringify(row.payload).includes(item.mustContain));
  assert.ok(!JSON.stringify(row.payload).includes('"options"'),"answer options must never enter provider payloads");
  assert.ok(!JSON.stringify(row.payload).includes('"answer"'),"answer indexes must never enter provider payloads");
 }
 const ids=path.join(temp,"application.ids"),out=path.join(temp,"application.jsonl");
 fs.writeFileSync(ids,"daily-learning.applications.application-verb-patterns-01\n");
 const en=spawnSync(process.execPath,["scripts/translation/export-daily-learning-sources.mjs","--language","en","--ids-file",ids,"--out",out],{encoding:"utf8"});
 assert.equal(en.status,0,en.stderr);
 const app=JSON.parse(fs.readFileSync(out,"utf8").trim());
 assert.ok(app.payload.text.questions?.length>0,"question prompts and explanations should be exported");
 assert.ok(!app.payload.text.questions.some(q=>"options" in q||"answer" in q),"quiz mechanics must be excluded");
 const empty=path.join(temp,"empty.ids");fs.writeFileSync(empty,"");
 const blocked=spawnSync(process.execPath,["scripts/translation/export-daily-learning-sources.mjs","--language","en","--ids-file",empty,"--out",out],{encoding:"utf8"});
 assert.notEqual(blocked.status,0,"unfiltered export must be blocked");
 const unguarded=spawnSync(process.execPath,["scripts/translation/export-daily-learning-sources.mjs","--language","en","--all-ids","--out",out],{encoding:"utf8",env:{...process.env,SWIFT_TRANSLATION_DIFF_MODE:"0"}});
 assert.notEqual(unguarded.status,0,"all-entry export must require internal diff mode");
 process.stdout.write("U3.11 Daily Learning exporter fixtures passed for en/zh/ms.\n");
}finally{fs.rmSync(temp,{recursive:true,force:true});}
