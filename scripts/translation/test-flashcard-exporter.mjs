#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {spawnSync} from "node:child_process";
const cases=[
 {language:"en",id:"flashcards.en.phrase.make-a-decision",word:"make a decision",text:"to choose what you will do after thinking about the options"},
 {language:"zh",id:"flashcards.zh.card.zh-char-516b",word:"八",text:"数字8。"}
];
const temp=fs.mkdtempSync(path.join(os.tmpdir(),"swift-u311-flashcards-"));
try{
 for(const item of cases){
  const ids=path.join(temp,item.language+".ids"),out=path.join(temp,item.language+".jsonl");
  fs.writeFileSync(ids,item.id+"\n");
  const run=spawnSync(process.execPath,["scripts/translation/export-flashcard-sources.mjs","--language",item.language,"--ids-file",ids,"--out",out],{encoding:"utf8"});
  assert.equal(run.status,0,item.language+" Flashcards exporter failed: "+run.stderr);
  const rows=fs.readFileSync(out,"utf8").trim().split(/\r?\n/).map(JSON.parse);
  assert.equal(rows.length,1);const row=rows[0];
  assert.equal(row.contentType,"flashcard_item");assert.equal(row.sourceId,item.id);
  assert.equal(row.payload.word,item.word);assert.ok(JSON.stringify(row.payload.text).includes(item.text));
  assert.ok(!("answer" in row.payload)&&!("options" in row.payload),"Flashcard source export must not include answer mechanics");
 }
 const empty=path.join(temp,"empty.ids");fs.writeFileSync(empty,"");
 const blocked=spawnSync(process.execPath,["scripts/translation/export-flashcard-sources.mjs","--language","en","--ids-file",empty,"--out",path.join(temp,"empty.jsonl")],{encoding:"utf8"});
 assert.notEqual(blocked.status,0,"unfiltered Flashcards export must be blocked");
 process.stdout.write("U3.11 built-in Flashcards exporter fixtures passed for en/zh.\n");
}finally{fs.rmSync(temp,{recursive:true,force:true});}
