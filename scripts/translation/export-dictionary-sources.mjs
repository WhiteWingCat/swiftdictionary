#!/usr/bin/env node
/**
 * Export source-language Dictionary records as translation-bus envelopes.
 *
 * Reads the same allow-listed source assets as the runtime content loader.
 * It executes only Dictionary data assets in an isolated VM; no browser APIs,
 * application UI, or account data are available to source scripts.
 *
 * Use --ids-file with stable entry IDs to enqueue a targeted set. The exporter
 * intentionally refuses an implicit full-catalogue backfill.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const args = process.argv.slice(2);
const arg = name => { const i=args.indexOf(name); return i<0 ? null : args[i+1]; };
const language = arg("--language");
const output = arg("--out");
const idsFile = arg("--ids-file");
const allIds = args.includes("--all-ids") && process.env.SWIFT_TRANSLATION_DIFF_MODE === "1";
const repoRoot = process.cwd();
if (!["en","zh","ms","ja"].includes(language || "") || !output || (!idsFile && !allIds) || (args.includes("--all-ids") && !allIds)) {
  throw new Error("Usage: node scripts/translation/export-dictionary-sources.mjs --language <en|zh|ms|ja> (--ids-file <ids.txt> | --all-ids in internal diff mode) --out <sources.jsonl>");
}
const wantedIds = allIds ? null : new Set(fs.readFileSync(idsFile,"utf8").split(/\r?\n/).map(x=>x.trim()).filter(Boolean));
if (!allIds && !wantedIds.size) throw new Error("The ID filter is empty; full-catalogue export is intentionally disabled.");

let assets = [];
let arrays = [];
let japaneseFamilyById = new Map();
if (language === "ja") {
 const sourcePath = "content/languages/ja/dictionary/source-content.json";
 const fullPath = path.join(repoRoot,sourcePath);
 if (!fs.existsSync(fullPath)) throw new Error("Japanese source Dictionary package is missing: "+sourcePath);
 const sourcePackage = JSON.parse(fs.readFileSync(fullPath,"utf8"));
 if (sourcePackage.languageCode !== "ja" || !Array.isArray(sourcePackage.words) || !Array.isArray(sourcePackage.characters)) {
  throw new Error("Japanese source Dictionary package has an invalid top-level schema.");
 }
 assets = [sourcePath];
 japaneseFamilyById = new Map((sourcePackage.wordFamilies || []).map(family => [family.id, family]));
 arrays = [
  ...sourcePackage.words.map(entry=>({...entry,_sourceRecordKind:"word"})),
  ...sourcePackage.characters.map(entry=>({...entry,_sourceRecordKind:"character"}))
 ];
} else {
 const loader = fs.readFileSync(path.join(repoRoot,"js/core/content-loader.js"),"utf8");
 const start = loader.indexOf("dictionary: Object.freeze({");
 const end = loader.indexOf("    lessons: Object.freeze({",start);
 if(start<0||end<0) throw new Error("Could not locate the runtime Dictionary asset allow-list.");
 const dictionaryBlock=loader.slice(start,end);
 const languageMatch=dictionaryBlock.match(new RegExp(language+": Object\\.freeze\\(\\[([\\s\\S]*?)\\]\\)"));
 if(!languageMatch) throw new Error("No Dictionary assets are registered for "+language+".");
 assets=[...languageMatch[1].matchAll(/"([^"]+\.js)(?:\?[^"]*)?"/g)]
  .map(m=>m[1]).filter(p=>!p.endsWith("-detail.js"));
 if(!assets.length) throw new Error("No source Dictionary data assets found for "+language+".");
 const window={};
 const sandbox={window,console:Object.freeze({log(){},warn(){},error(){},info(){},debug(){}})};
 vm.createContext(sandbox,{codeGeneration:{strings:false,wasm:false}});
 for(const asset of assets){
  const full=path.join(repoRoot,asset);
  if(!fs.existsSync(full)) throw new Error("Runtime-listed Dictionary asset is missing: "+asset);
  const source=fs.readFileSync(full,"utf8");
  new vm.Script(source,{filename:asset}).runInContext(sandbox,{timeout:5000});
 }
 arrays = language==="en"
  ? Object.entries(window).filter(([k,v])=>/^SWIFT_ENGLISH_(?:BASE_DICTIONARY|EXPANSION|U36_BATCH_\d+)$/.test(k)&&Array.isArray(v)).flatMap(([,v])=>v)
  : language==="zh" ? [...new Map(["SWIFT_CHINESE_BASE_DICTIONARY","SWIFT_CHINESE_WORDS"].flatMap(key=>Array.isArray(window[key])?window[key]:[]).filter(item=>item?.word).map(item=>[String(item.word),item])).values()]
  : (Array.isArray(window.SWIFT_MALAY_DICTIONARY)?window.SWIFT_MALAY_DICTIONARY:[]);
}
if(!arrays.length) throw new Error("No Dictionary source records were loaded for "+language+".");
function legacySlug(value,code){
 const valueText=String(value||"").trim();
 if(code==="zh"||code==="ja")return [...valueText].map(character=>character.codePointAt(0).toString(16)).join("-");
 return valueText.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"entry";
}
const text=(value)=>typeof value==="string"&&value.trim()?value.trim():null;
function localizedText(value){
 if(typeof value==="string")return text(value);
 if(value&&typeof value==="object"&&!Array.isArray(value))
  return text(value[language])||text(value[language+"Text"])||text(value.text);
 return null;
}
const sourceExamples=value=>Array.isArray(value)?value.map(localizedText).filter(Boolean):[];
function canonicalDefinition(entry,sense=null){
 if(language==="zh") return text(sense?.definitionZh)||text(sense?.definition)||text(entry.definitionZh)||text(entry.definition);
 return text(sense?.definition)||text(entry.definition);
}
function japaneseFamilyPayload(family){
 return {
  id:text(family.id),
  relation_type:text(family.relationType),
  character_id:text(family.characterId),
  representative_word_id:text(family.representativeWordId),
  label:text(family.labelJa),
  note:text(family.noteJa),
  member_word_ids:Array.isArray(family.memberWordIds)?family.memberWordIds.slice():[],
  relationships:(Array.isArray(family.relationships)?family.relationships:[]).map(relation=>({
   from_word_id:text(relation.fromWordId),
   to_word_id:text(relation.toWordId),
   relation_type:text(relation.relationType),
   note:text(relation.noteJa)
  }))
 };
}
function japaneseFamiliesFor(entry,isCharacter=false){
 const families=[...japaneseFamilyById.values()].filter(family=>isCharacter
  ? family.characterId===entry.id
  : (entry.wordFamilyIds||[]).includes(family.id));
 return families.map(japaneseFamilyPayload);
}
function makePayload(entry){
 if(language==="ja"){
  const isCharacter=entry._sourceRecordKind==="character";
  if(isCharacter){
   const definition=(entry.meaningsJa||[]).map(text).filter(Boolean).join(" / ");
   const readings=(entry.readings||[]).map(reading=>({
    id:text(reading.id),kana:text(reading.kana),romaji:text(reading.romaji),
    type:text(reading.type),note:text(reading.noteJa),context_word_id:text(reading.contextWordId)
   }));
   const senses=[{id:entry.id+".sense.1",part:"kanji-character",definition,examples:[]}];
   if(!text(entry.character)||!definition||!readings.length)return null;
   return {
    record_kind:"kanji_character",headword:text(entry.character),part_of_speech:"",
    definition,examples:[],readings,senses,
    jlpt_rationale:text(entry.jlpt?.rationale)||"",
    word_families:japaneseFamiliesFor(entry,true),
    grid_reading_id:text(entry.gridReadingId)||"",
    standalone_word_id:text(entry.standaloneWordId)||"",
    related_word_ids:Array.isArray(entry.relatedWordIds)?entry.relatedWordIds.slice():[],
    jlpt_band:text(entry.jlpt?.band)||""
   };
  }
  const senses=(Array.isArray(entry.senses)?entry.senses:[]).map((sense,index)=>({
   id:text(sense.id)||String(index+1),
   part:Array.isArray(entry.partOfSpeech)?entry.partOfSpeech.join(", "):"",
   definition:text(sense.definitionJa),
   examples:(Array.isArray(sense.examples)?sense.examples:[]).map(example=>text(example?.sentence)).filter(Boolean),
   ...(text(sense.usageNotesJa)?{usage_note:text(sense.usageNotesJa)}:{})
  }));
  const payload={
   record_kind:"lexical_word",headword:text(entry.writtenForm),
   reading:text(entry.reading),romaji:text(entry.romaji),
   part_of_speech:Array.isArray(entry.partOfSpeech)?entry.partOfSpeech.join(", "):"",
   definition:senses[0]?.definition||"",
   examples:senses.flatMap(sense=>sense.examples),
   senses,
   furigana:Array.isArray(entry.furigana)?entry.furigana.map(segment=>({surface:text(segment.surface),reading:text(segment.reading)})):[],
   forms:(Array.isArray(entry.forms)?entry.forms:[]).map(form=>({
    surface:text(form.surface),reading:text(form.reading),romaji:text(form.romaji),
    form_type:text(form.formType),usage_note:text(form.usageNoteJa)
   })),
   jlpt_rationale:text(entry.jlpt?.rationale)||"",
   word_families:japaneseFamiliesFor(entry,false),
   character_components:Array.isArray(entry.characterComponents)?entry.characterComponents.slice():[],
   related_word_ids:Array.isArray(entry.relatedWordIds)?entry.relatedWordIds.slice():[],
   jlpt_band:text(entry.jlpt?.band)||"",
   ...(text(entry.conjugationClass)?{conjugation_class:text(entry.conjugationClass)}:{})
  };
  if(!payload.headword||!payload.reading||!payload.definition||!payload.senses.length||payload.senses.some(s=>!s.definition))return null;
  return payload;
 }
 const senses=Array.isArray(entry.senses)&&entry.senses.length?entry.senses:[entry];
 const payload={
  headword:text(entry.word),
  part_of_speech:text(entry.part),
  definition:canonicalDefinition(entry),
  examples:sourceExamples(entry.examples),
  senses:senses.map((sense,index)=>({
   id:text(sense.id)||String(index+1),
   part:text(sense.part)||text(entry.part)||"",
   definition:canonicalDefinition(entry,sense),
   examples:sourceExamples(sense.examples),
   ...(localizedText(sense.description)?{description:localizedText(sense.description)}:{}),
   ...(localizedText(sense.details)?{details:localizedText(sense.details)}:{})
  }))
 };
 for(const key of ["tip","breakdown","description","details"]){
  const value=localizedText(entry[key]);
  if(value) payload[key]=value;
 }
 if(!payload.headword||!payload.definition) return null;
 if(payload.senses.some(s=>!s.definition)) return null;
 return payload;
}
const selected=[];
const seen=new Map();
for(const entry of arrays){
 if(!entry||typeof entry!=="object") continue;
 const sourceHeadword=language==="ja"?(entry.writtenForm||entry.character):entry.word;
 if(!text(sourceHeadword)) continue;
 const pos=language==="ja"
  ? (entry._sourceRecordKind==="character"?"kanji-character":(Array.isArray(entry.partOfSpeech)?entry.partOfSpeech.join("-"):"word"))
  : String(entry.part||"entry");
 const normalizedPos=String(pos||"entry").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"entry";
 const stableId=text(entry.id)||"legacy."+language+".dictionary."+legacySlug(sourceHeadword,language)+"."+normalizedPos;
 if(!allIds&&!wantedIds.has(stableId)) continue;
 if(seen.has(stableId)) {
  const prior=JSON.stringify(seen.get(stableId));
  if(prior!==JSON.stringify(entry)) throw new Error("Conflicting duplicate Dictionary source ID: "+stableId);
  continue;
 }
 seen.set(stableId,entry);
 const payload=makePayload(entry);
 if(!payload) throw new Error("Source entry is missing canonical headword/definition/sense data: "+stableId);
 const sourceRevision=String(entry.sourceMetadata?.revision??entry.revision??1);
 selected.push({
  contentType:"dictionary_entry",sourceId:stableId,sourceRevision,sourceLanguage:language,
  schemaVersion:"dictionary-v1",promptVersion:language==="ja"?"u4.0-japanese-dictionary-1":"u3.11-dictionary-1",payload
 });
}
const missing=allIds?[]:[...wantedIds].filter(id=>!seen.has(id));
if(missing.length) throw new Error("Requested source IDs were not found: "+missing.slice(0,20).join(", "));
const lines=selected.map(x=>JSON.stringify(x));
fs.writeFileSync(output,lines.length?lines.join("\n")+"\n":"",{encoding:"utf8",flag:"w"});
process.stdout.write(JSON.stringify({language,sourceAssets:assets.length,loadedEntries:arrays.length,exportedEntries:selected.length,output})+"\\n");
