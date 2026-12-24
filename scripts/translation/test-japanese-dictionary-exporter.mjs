#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {spawnSync} from "node:child_process";

const root=process.cwd();
const source=JSON.parse(fs.readFileSync("content/languages/ja/dictionary/source-content.json","utf8"));
const ids=["ja.word.oka","ja.kanji.yama","ja.word.kougen","ja.word.benkyou","ja.word.shigoto-b03","ja.word.toshokan","ja.word.momo","ja.word.sakura","ja.word.kazan-b03","ja.word.kippu","ja.word.kusuri"];
const temp=fs.mkdtempSync(path.join(os.tmpdir(),"swift-u40-ja-export-"));
try{
 const idsPath=path.join(temp,"ids.txt"),outPath=path.join(temp,"sources.jsonl");
 fs.writeFileSync(idsPath,ids.join("\n")+"\n");
 const run=spawnSync(process.execPath,["scripts/translation/export-japanese-dictionary-sources.mjs","--ids-file",idsPath,"--out",outPath],{cwd:root,encoding:"utf8"});
 assert.equal(run.status,0,run.stderr||run.stdout);
 const rows=fs.readFileSync(outPath,"utf8").trim().split(/\r?\n/).map(JSON.parse);
 assert.equal(rows.length,ids.length);
 assert.deepEqual(rows.map(row=>row.sourceId),ids);
 for(const row of rows){
  const original=source.words.find(word=>word.id===row.sourceId);
  const character=source.characters.find(item=>item.id===row.sourceId);
  assert.equal(row.contentType,"dictionary_entry");
  assert.equal(row.sourceLanguage,"ja");
  assert.equal(row.sourceRevision,String((original||character).revision));
  assert.ok(row.payload.headword);
  assert.ok(row.payload.definition);
  assert.ok(Array.isArray(row.payload.senses));
  assert.equal(JSON.stringify(row.payload).includes("translations"),false);
  if(original){
   assert.equal(row.payload.record_kind,"lexical_word");
   assert.equal(row.payload.headword,original.writtenForm);
   assert.equal(row.payload.part_of_speech,original.partOfSpeech.join(", "));
   assert.equal(row.payload.senses.length,original.senses.length);
   assert.ok(row.payload.senses.every(sense=>sense.definition&&sense.examples.length));
   assert.deepEqual(row.payload.furigana,original.furigana.map(item=>({reading:item.reading,surface:item.surface})));
  }else{
   assert.equal(row.payload.record_kind,"kanji_character");
   assert.equal(row.payload.headword,character.character);
   assert.equal(row.payload.senses.length,character.meaningsJa.length);
   assert.ok(row.payload.senses.every(sense=>sense.part==="kanji-character"&&sense.examples.length===0));
   assert.equal(row.payload.readings.length,character.readings.length);
   assert.equal(row.payload.grid_reading_id,character.gridReadingId);
   assert.deepEqual(row.payload.related_word_ids,character.relatedWordIds);
  }
 }
 const dry=spawnSync(process.execPath,["scripts/translation/enqueue-content.mjs",outPath,"--dry-run"],{cwd:root,encoding:"utf8"});
 assert.equal(dry.status,0,dry.stderr||dry.stdout);
 assert.match(dry.stdout,/"validated":11/);
 const fullPath=path.join(temp,"full.jsonl");
 const full=spawnSync(process.execPath,["scripts/translation/export-japanese-dictionary-sources.mjs","--all-ids","--out",fullPath],{cwd:root,encoding:"utf8",env:{...process.env,SWIFT_TRANSLATION_DIFF_MODE:"1"}});
 assert.equal(full.status,0,full.stderr||full.stdout);
 const fullRows=fs.readFileSync(fullPath,"utf8").trim().split(/\r?\n/).map(JSON.parse);
 assert.equal(fullRows.length,source.words.length+source.characters.length);
 assert.equal(fullRows.filter(row=>row.payload.record_kind==="lexical_word").length,source.words.length);
 assert.equal(fullRows.filter(row=>row.payload.record_kind==="kanji_character").length,source.characters.length);
 assert.equal(new Set(fullRows.map(row=>row.sourceId)).size,fullRows.length);
 const fullDry=spawnSync(process.execPath,["scripts/translation/enqueue-content.mjs",fullPath,"--dry-run"],{cwd:root,encoding:"utf8"});
 assert.equal(fullDry.status,0,fullDry.stderr||fullDry.stdout);
 assert.match(fullDry.stdout,new RegExp('"validated":'+fullRows.length));
 const missingPath=path.join(temp,"missing.txt");
 fs.writeFileSync(missingPath,"ja.word.not-present\n");
 const missing=spawnSync(process.execPath,["scripts/translation/export-japanese-dictionary-sources.mjs","--ids-file",missingPath,"--out",outPath],{cwd:root,encoding:"utf8"});
 assert.notEqual(missing.status,0,"unknown IDs must fail closed");
 const emptyPath=path.join(temp,"empty.txt");
 fs.writeFileSync(emptyPath,"");
 const empty=spawnSync(process.execPath,["scripts/translation/export-japanese-dictionary-sources.mjs","--ids-file",emptyPath,"--out",outPath],{cwd:root,encoding:"utf8"});
 assert.notEqual(empty.status,0,"empty ID lists must not trigger a full export");
 const unguarded=spawnSync(process.execPath,["scripts/translation/export-japanese-dictionary-sources.mjs","--all-ids","--out",outPath],{cwd:root,encoding:"utf8",env:{...process.env,SWIFT_TRANSLATION_DIFF_MODE:"0"}});
 assert.notEqual(unguarded.status,0,"full export must require the internal diff guard");
 process.stdout.write("U4.0 Japanese Dictionary exporter passed: selected word/character records, full 1,876-record export, JSONL dry-run, and fail-closed selection.\n");
}finally{fs.rmSync(temp,{recursive:true,force:true});}
