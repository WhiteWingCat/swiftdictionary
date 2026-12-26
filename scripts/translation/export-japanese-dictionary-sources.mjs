#!/usr/bin/env node
/**
 * Export revision-pinned U4.0 Japanese Dictionary source records for the U3.11 Translation Bus.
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
const selected=[],seen=new Set();
const records=[
 ...source.words.map(record=>({kind:"word",record})),
 ...source.characters.map(record=>({kind:"character",record}))
];
for(const item of records){
 const word=item.record;

 if(!word||typeof word!=="object"||typeof word.id!=="string")continue;
 if(wanted&&!wanted.has(word.id))continue;
 if(seen.has(word.id))throw new Error("Duplicate Japanese source ID: "+word.id);
 seen.add(word.id);
 if(!Number.isInteger(word.revision)||word.revision<1)throw new Error("Invalid source revision: "+word.id);
 if(typeof word.writtenForm!=="string"||!word.writtenForm.trim())throw new Error("Missing Japanese written form: "+word.id);
 if(!Array.isArray(word.partOfSpeech)||!word.partOfSpeech.length||word.partOfSpeech.some(value=>typeof value!=="string"||!value.trim()))throw new Error("Missing part-of-speech metadata: "+word.id);
 if(!Array.isArray(word.senses)||!word.senses.length)throw new Error("Missing Japanese senses: "+word.id);
 let payload;
 if(item.kind==="word"){
  if(typeof word.writtenForm!=="string"||!word.writtenForm.trim())throw new Error("Missing Japanese written form: "+word.id);
  if(!Array.isArray(word.partOfSpeech)||!word.partOfSpeech.length||word.partOfSpeech.some(value=>typeof value!=="string"||!value.trim()))throw new Error("Missing part-of-speech metadata: "+word.id);
  if(!Array.isArray(word.senses)||!word.senses.length)throw new Error("Missing Japanese senses: "+word.id);
  const senses=word.senses.map(sense=>{
   if(!sense||typeof sense.id!=="string"||typeof sense.definitionJa!=="string"||!sense.definitionJa.trim())throw new Error("Invalid Japanese sense: "+word.id);
   if(!Array.isArray(sense.examples)||!sense.examples.length||sense.examples.some(example=>typeof example?.sentence!=="string"||!example.sentence.trim()))throw new Error("Missing contextual Japanese examples: "+word.id);
   return {id:sense.id,part:word.partOfSpeech.join(", "),definition:sense.definitionJa,examples:sense.examples.map(example=>example.sentence)};
  });
  payload={headword:word.writtenForm,part_of_speech:word.partOfSpeech.join(", "),definition:senses[0].definition,senses};
 }else{
  if(typeof word.character!=="string"||!word.character.trim())throw new Error("Missing Japanese character: "+word.id);
  if(!Array.isArray(word.meaningsJa)||!word.meaningsJa.length||word.meaningsJa.some(value=>typeof value!=="string"||!value.trim()))throw new Error("Missing Japanese character meanings: "+word.id);
  if(!Array.isArray(word.readings)||!word.readings.length)throw new Error("Missing Japanese character readings: "+word.id);
  const senses=word.meaningsJa.map((definition,index)=>({
   id:word.meaningsJa.length===1?word.id+".sense.1":word.id+".sense."+(index+1),
   part:"kanji-character",definition,examples:[]
  }));
  payload={
   headword:word.character,
   part_of_speech:"kanji-character",
   definition:senses[0].definition,
   senses,
   readings:word.readings.map(reading=>({
    id:reading.id,kana:reading.kana,romaji:reading.romaji||"",type:reading.type,
    context_word_id:reading.contextWordId||"",note:reading.noteJa||""
   }))
  };
 }
 if(Buffer.byteLength(JSON.stringify(payload),"utf8")>64000)throw new Error("Japanese source payload exceeds the 64 KB Translation Bus limit: "+word.id);
 selected.push({
  contentType:"dictionary_entry",
  sourceId:word.id,
  sourceRevision:String(word.revision),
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
process.stdout.write(JSON.stringify({sourceLanguage:"ja",sourceContentVersion:source.contentVersion,exportedEntries:selected.length,output})+"\n");
