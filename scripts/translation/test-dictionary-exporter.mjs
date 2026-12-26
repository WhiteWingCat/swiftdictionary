#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {spawnSync} from "node:child_process";

const cases=[
 {language:"en",id:"legacy.en.dictionary.ability.noun",word:"ability"},
 {language:"zh",id:"legacy.zh.dictionary.4e00.entry",word:"一"},
 {language:"ms",id:"ms.dict.ada",word:"ada"},
 {language:"ja",id:"ja.word.yama",word:"山",kind:"lexical_word"},
 {language:"ja",id:"ja.kanji.yama",word:"山",kind:"kanji_character"}
];
const temp=fs.mkdtempSync(path.join(os.tmpdir(),"swift-u311-export-"));
try{
 for(const item of cases){
  const ids=path.join(temp,item.language+".ids"),out=path.join(temp,item.language+".jsonl");
  fs.writeFileSync(ids,item.id+"\n");
  const run=spawnSync(process.execPath,["scripts/translation/export-dictionary-sources.mjs","--language",item.language,"--ids-file",ids,"--out",out],{encoding:"utf8"});
  assert.equal(run.status,0,item.language+" exporter failed: "+run.stderr);
  const lines=fs.readFileSync(out,"utf8").trim().split(/\r?\n/);
  assert.equal(lines.length,1,item.language+" should export exactly one selected entry");
  const dry=spawnSync(process.execPath,["scripts/translation/enqueue-content.mjs",out,"--dry-run"],{encoding:"utf8"});
  assert.equal(dry.status,0,item.language+" JSONL enqueue dry-run failed: "+dry.stderr);
  assert.match(dry.stdout,/"validated":1/);
  const envelope=JSON.parse(lines[0]);
  assert.equal(envelope.contentType,"dictionary_entry");
  assert.equal(envelope.sourceId,item.id);
  assert.equal(envelope.sourceLanguage,item.language);
  assert.equal(envelope.payload.headword,item.word);
  assert.ok(envelope.payload.definition,"canonical source definition is required");
  assert.ok(Array.isArray(envelope.payload.senses)&&envelope.payload.senses.length>0,"sense structure is required");
  assert.ok(envelope.payload.senses.every(s=>s.definition&&Array.isArray(s.examples)),"each sense must retain definition and example array");
  if(item.language==="ja"){
   assert.equal(envelope.payload.record_kind,item.kind,"Japanese source record kind must remain explicit");
   if(item.kind==="lexical_word"){
    assert.ok(envelope.payload.reading&&envelope.payload.romaji,"Japanese lexical readings must be exported");
    assert.ok(Array.isArray(envelope.payload.furigana)&&envelope.payload.furigana.length,"Japanese furigana alignment must be exported");
    assert.ok(Array.isArray(envelope.payload.forms),"Japanese conjugated forms must be exported");
    assert.ok(Array.isArray(envelope.payload.word_families),"Japanese word-family relationships must be exported");
    assert.ok("jlpt_rationale" in envelope.payload,"JLPT rationale detail must be exported");
    assert.ok(envelope.payload.senses.every(s=>!("usage_note" in s)||s.usage_note),"Japanese usage notes must be retained");
   }else{
    assert.ok(Array.isArray(envelope.payload.readings)&&envelope.payload.readings.length,"kanji contextual readings must be exported");
    assert.ok(envelope.payload.grid_reading_id,"the selected character-grid reading must be exported");
   }
  }
 }
 const ids=path.join(temp,"empty.ids"),out=path.join(temp,"empty.jsonl");
 fs.writeFileSync(ids,"");
 const empty=spawnSync(process.execPath,["scripts/translation/export-dictionary-sources.mjs","--language","en","--ids-file",ids,"--out",out],{encoding:"utf8"});
 assert.notEqual(empty.status,0,"unfiltered export must stay disabled");
 const unguarded=spawnSync(process.execPath,["scripts/translation/export-dictionary-sources.mjs","--language","en","--all-ids","--out",out],{encoding:"utf8",env:{...process.env,SWIFT_TRANSLATION_DIFF_MODE:"0"}});
 assert.notEqual(unguarded.status,0,"all-entry export must require the internal diff guard");
 const japaneseOut=path.join(temp,"japanese-all.jsonl");
 const japanese=spawnSync(process.execPath,["scripts/translation/export-dictionary-sources.mjs","--language","ja","--all-ids","--out",japaneseOut],{
  encoding:"utf8",env:{...process.env,SWIFT_TRANSLATION_DIFF_MODE:"1"}
 });
 assert.equal(japanese.status,0,"Japanese full source diff export failed: "+japanese.stderr);
 const japaneseRows=fs.readFileSync(japaneseOut,"utf8").trim().split(/\r?\n/).map(line=>JSON.parse(line));
 const japaneseSource=JSON.parse(fs.readFileSync("content/languages/ja/dictionary/source-content.json","utf8"));
 assert.equal(japaneseRows.length,japaneseSource.words.length+japaneseSource.characters.length);
 assert.equal(japaneseRows.filter(row=>row.payload.record_kind==="lexical_word").length,japaneseSource.words.length);
 assert.equal(japaneseRows.filter(row=>row.payload.record_kind==="kanji_character").length,japaneseSource.characters.length);
 const japaneseRevisions=new Map([...japaneseSource.words,...japaneseSource.characters].map(record=>[record.id,String(record.revision)]));
 assert.ok(japaneseRows.every(row=>row.sourceLanguage==="ja"&&row.sourceRevision===japaneseRevisions.get(row.sourceId)));
assert.ok(japaneseRows.some(row=>Array.isArray(row.payload.forms)&&row.payload.forms.length),"full Japanese inventory must include conjugated form details");
assert.ok(japaneseRows.some(row=>Array.isArray(row.payload.word_families)&&row.payload.word_families.length),"full Japanese inventory must include word-family details");
assert.ok(japaneseRows.some(row=>row.payload.jlpt_rationale),"full Japanese inventory must include JLPT rationale details");
assert.ok(japaneseRows.some(row=>row.payload.forms.some(form=>form.usage_note)),"full Japanese inventory must include conjugated-form usage notes");
assert.ok(japaneseRows.filter(row=>row.payload.record_kind==="kanji_character").some(row=>row.payload.readings.some(reading=>reading.note)),"full Japanese inventory must include contextual kanji reading notes");
 assert.ok(japaneseRows.some(row=>row.sourceId==="ja.word.kau"&&row.sourceRevision==="2"),"changed Japanese source records must export their incremented revision");
 process.stdout.write("Dictionary exporter fixtures passed for en/zh/ms/ja; unfiltered export is blocked.\n");
}finally{fs.rmSync(temp,{recursive:true,force:true});}
