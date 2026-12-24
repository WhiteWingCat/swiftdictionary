#!/usr/bin/env node
/**
 * Export revision-pinned U4.0 Japanese Dictionary word and character records for the U3.11 Translation Bus.
 * This is a local JSONL exporter only; it never enqueues or publishes records.
 */
import fs from "node:fs";
import path from "node:path";

const args=process.argv.slice(2);
const arg=name=>{const index=args.indexOf(name);return index<0?null:args[index+1];};
const idsFile=arg("--ids-file");
const output=arg("--out");
const allIds=args.includes("--all-ids")&&process.env.SWIFT_TRANSLATION_DIFF_MODE==="1";
if(!output||(!idsFile&&!allIds)||(args.includes("--all-ids")&&!allIds)){
 throw new Error("Usage: node scripts/translation/export-japanese-dictionary-sources.mjs (--ids-file <ids.txt> | --all-ids in internal diff mode) --out <sources.jsonl>");
}
const sourcePath=path.join(process.cwd(),"content/languages/ja/dictionary/source-content.json");
const source=JSON.parse(fs.readFileSync(sourcePath,"utf8"));
if(source.languageCode!=="ja"||!Array.isArray(source.words)||!Array.isArray(source.characters))throw new Error("Japanese Dictionary source catalogue is invalid.");
if(source.releaseStatus!=="in-progress")throw new Error("Japanese source catalogue is not in an exportable development state.");
const requested=allIds?null:fs.readFileSync(idsFile,"utf8").split(/\r?\n/).map(value=>value.trim()).filter(Boolean);
if(requested&&(!requested.length||new Set(requested).size!==requested.length))throw new Error("The requested ID list must be non-empty and contain no duplicates.");
const wanted=requested?new Set(requested):null;
const records=[
 ...source.words.map(record=>({kind:"word",record})),
 ...source.characters.map(record=>({kind:"character",record}))
];
const selected=[],seen=new Set();
for(const item of records){
 const record=item.record;
 if(!record||typeof record!=="object"||typeof record.id!=="string")continue;
 if(wanted&&!wanted.has(record.id))continue;
 if(seen.has(record.id))throw new Error("Duplicate Japanese source ID: "+record.id);
 seen.add(record.id);
 if(!Number.isInteger(record.revision)||record.revision<1)throw new Error("Invalid source revision: "+record.id);
 let payload;
 if(item.kind==="word"){
  if(typeof record.writtenForm!=="string"||!record.writtenForm.trim())throw new Error("Missing Japanese written form: "+record.id);
  if(!Array.isArray(record.partOfSpeech)||!record.partOfSpeech.length||record.partOfSpeech.some(value=>typeof value!=="string"||!value.trim()))throw new Error("Missing part-of-speech metadata: "+record.id);
  if(!Array.isArray(record.senses)||!record.senses.length)throw new Error("Missing Japanese senses: "+record.id);
  const senses=record.senses.map(sense=>{
   if(!sense||typeof sense.id!=="string"||typeof sense.definitionJa!=="string"||!sense.definitionJa.trim())throw new Error("Invalid Japanese sense: "+record.id);
   if(!Array.isArray(sense.examples)||!sense.examples.length||sense.examples.some(example=>typeof example?.sentence!=="string"||!example.sentence.trim()))throw new Error("Missing contextual Japanese examples: "+record.id);
   return {id:sense.id,part:record.partOfSpeech.join(", "),definition:sense.definitionJa,examples:sense.examples.map(example=>example.sentence)};
  });
  payload={
   forms:[],
   reading:record.reading||"",
   romaji:record.romaji||"",
   senses,
   examples:senses.flatMap(sense=>sense.examples),
   furigana:(record.furigana||[]).map(item=>({reading:item.reading,surface:item.surface})),
   headword:record.writtenForm,
   jlpt_band:record.jlpt?.band||"",
   definition:senses[0].definition,
   record_kind:"lexical_word",
   jlpt_rationale:record.jlpt?.rationale||"",
   part_of_speech:record.partOfSpeech.join(", "),
   related_word_ids:record.relatedWordIds||[],
   character_components:record.characterComponents||[]
  };
 }else{
  if(typeof record.character!=="string"||!record.character.trim())throw new Error("Missing Japanese character: "+record.id);
  if(!Array.isArray(record.meaningsJa)||!record.meaningsJa.length||record.meaningsJa.some(value=>typeof value!=="string"||!value.trim()))throw new Error("Missing Japanese character meanings: "+record.id);
  if(!Array.isArray(record.readings)||!record.readings.length)throw new Error("Missing Japanese character readings: "+record.id);
  const senses=record.meaningsJa.map((definition,index)=>({
   id:record.meaningsJa.length===1?record.id+".sense.1":record.id+".sense."+(index+1),
   part:"kanji-character",
   definition,
   examples:[]
  }));
  payload={
   forms:[],
   readings:record.readings.map(reading=>({
    id:reading.id,kana:reading.kana,romaji:reading.romaji||"",type:reading.type,
    context_word_id:reading.contextWordId||"",note:reading.noteJa||""
   })),
   senses,
   examples:[],
   headword:record.character,
   jlpt_band:record.jlpt?.band||"",
   definition:senses[0].definition,
   record_kind:"kanji_character",
   jlpt_rationale:record.jlpt?.rationale||"",
   part_of_speech:"",
   related_word_ids:record.relatedWordIds||[],
   grid_reading_id:record.gridReadingId||"",
   standalone_word_id:record.standaloneWordId||""
  };
 }
 if(Buffer.byteLength(JSON.stringify(payload),"utf8")>64000)throw new Error("Japanese source payload exceeds the 64 KB Translation Bus limit: "+record.id);
 selected.push({
  contentType:"dictionary_entry",
  sourceId:record.id,
  sourceRevision:String(record.revision),
  sourceLanguage:"ja",
  schemaVersion:"dictionary-v1",
  promptVersion:"u4.0-ja-dictionary-1",
  payload
 });
}
const missing=wanted?[...wanted].filter(id=>!seen.has(id)):[];
if(missing.length)throw new Error("Requested Japanese source IDs were not found: "+missing.slice(0,20).join(", "));
if(wanted)selected.sort((left,right)=>requested.indexOf(left.sourceId)-requested.indexOf(right.sourceId));
if(!selected.length)throw new Error("No Japanese Dictionary source records were selected.");
fs.writeFileSync(output,selected.map(value=>JSON.stringify(value)).join("\n")+"\n","utf8");
process.stdout.write(JSON.stringify({sourceLanguage:"ja",sourceContentVersion:source.contentVersion,exportedEntries:selected.length,lexicalWords:selected.filter(value=>value.payload.record_kind==="lexical_word").length,characterRecords:selected.filter(value=>value.payload.record_kind==="kanji_character").length,output})+"\n");
