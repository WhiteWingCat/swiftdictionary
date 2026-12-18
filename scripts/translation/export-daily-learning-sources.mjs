#!/usr/bin/env node
/**
 * Export Daily Learning source records from the exact runtime asset allow-list.
 * Answer options, answer indexes, vocabulary headwords, pronunciation and
 * scheduling metadata are never included in provider-facing text payloads.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const args=process.argv.slice(2),arg=name=>{const i=args.indexOf(name);return i<0?null:args[i+1];};
const language=arg("--language"),output=arg("--out"),idsFile=arg("--ids-file");
const allIds=args.includes("--all-ids")&&process.env.SWIFT_TRANSLATION_DIFF_MODE==="1";
if(!["en","zh","ms"].includes(language||"")||!output||(!idsFile&&!allIds)||(args.includes("--all-ids")&&!allIds))
 throw new Error("Usage: node scripts/translation/export-daily-learning-sources.mjs --language <en|zh|ms> (--ids-file <ids.txt> | --all-ids in internal diff mode) --out <daily-learning.jsonl>");
const wanted=allIds?null:new Set(fs.readFileSync(idsFile,"utf8").split(/\r?\n/).map(x=>x.trim()).filter(Boolean));
if(!allIds&&!wanted.size)throw new Error("An explicit non-empty Daily Learning ID filter is required.");
const root=process.cwd(),loader=fs.readFileSync(path.join(root,"js/core/content-loader.js"),"utf8");
const start=loader.indexOf("dailyLearning: Object.freeze({"),end=loader.indexOf("flashcards: Object.freeze({",start);
if(start<0||end<0)throw new Error("Could not locate runtime Daily Learning asset allow-list.");
const block=loader.slice(start,end),match=block.match(new RegExp(language+": Object\\.freeze\\(\\[([\\s\\S]*?)\\]\\)"));
if(!match)throw new Error("No Daily Learning assets are registered for "+language+".");
const assets=[...match[1].matchAll(/"([^"]+\.js)(?:\?[^"]*)?"/g)].map(m=>m[1]);
const window={},sandbox={window,console:Object.freeze({log(){},warn(){},error(){},info(){},debug(){}})};
vm.createContext(sandbox,{codeGeneration:{strings:false,wasm:false}});
function loadAsset(asset){
 const full=path.join(root,asset);if(!fs.existsSync(full))throw new Error("Runtime-listed Daily Learning asset is missing: "+asset);
 new vm.Script(fs.readFileSync(full,"utf8"),{filename:asset}).runInContext(sandbox,{timeout:5000});
}
if(language==="en"){
 const runtime=fs.readFileSync(path.join(root,"daily-learning.js"),"utf8");
 const begin=runtime.indexOf("  const dailyTopics = ["),finish=runtime.indexOf("  function applyEnglishDailyLearningMalayTranslations()",begin);
 if(begin<0||finish<0)throw new Error("Could not isolate the English Daily Learning source declarations.");
 const declarations=runtime.slice(begin,finish);
 new vm.Script(declarations+"\nglobalThis.__dailyLearningSource={topics:dailyTopics,applications:dailyApplications,applicationExamples:dailyApplicationExamples,revision:dailyRevisionMaterials,discovery:dailyDiscoveryVocabulary};",{filename:"daily-learning-source-extract.js"}).runInContext(sandbox,{timeout:10000});
 window.SWIFT_DAILY_LEARNING_CONTENT={en:sandbox.__dailyLearningSource};
}
for(const asset of assets)loadAsset(asset);
const content=language==="en"?window.SWIFT_DAILY_LEARNING_CONTENT?.en:
 language==="zh"?window.SWIFT_CHINESE_DAILY_LEARNING:window.SWIFT_MALAY_DAILY_LEARNING;
if(!content||typeof content!=="object")throw new Error("Daily Learning source catalogue was not initialized for "+language+".");
const immutable=new Set(["id","topicId","topic_id","difficulty","level","order","revision","schemaVersion","contentVersion","sourceMetadata","status","editorialStatus","translationStatus","reviewStatus","word","headword","term","targetWord","phrase","part","partOfSpeech","phonetic","pinyin","reading","furigana","pronunciation","audio","image","url","answer","answer_index","answerIndex","correct_option_id","expected_boolean","options","qPinyin","examplePinyin"]);
const translatable=new Set(["title","body","example","definition","tip","category","examples","questions","explanation","q","instruction","summary","prompt"]);
function projectText(value,key=""){
 if(value===null||value===undefined)return undefined;
 if(typeof value==="string")return value.trim()?value:undefined;
 if(Array.isArray(value)){
  const result=value.map(item=>projectText(item)).filter(item=>item!==undefined);
  return result.length?result:undefined;
 }
 if(typeof value!=="object")return undefined;
 if(Object.prototype.hasOwnProperty.call(value,language))return projectText(value[language],key);
 const result={};
 for(const [childKey,childValue] of Object.entries(value)){
  if(immutable.has(childKey)||/^(title|body|example|definition|tip|q|explanation)(En|Zh|Ms|Ja)$/.test(childKey))continue;
  if(!translatable.has(childKey))continue;
  const projected=projectText(childValue,childKey);
  if(projected!==undefined)result[childKey]=projected;
 }
 return Object.keys(result).length?result:undefined;
}
const records=[];
for(const category of ["topics","applications","discovery"]){
 const items=Array.isArray(content[category])?content[category]:[];
 for(const item of items){
  if(!item||typeof item.id!=="string")throw new Error("Invalid "+category+" record in "+language+" Daily Learning source.");
  const textPayload=projectText(item);
  if(!textPayload||!Object.keys(textPayload).length)throw new Error("No translatable fields found for "+item.id);
  if(category==="applications"&&content.applicationExamples?.[item.id]){
   textPayload.applicationExamples=projectText(content.applicationExamples[item.id]);
  }
  const payload={id:item.id,category,topicId:item.topicId||null,difficulty:item.difficulty||"beginner"};
  for(const key of ["word","part","phonetic"])if(typeof item[key]==="string")payload[key]=item[key];
  payload.text=textPayload;
  records.push({contentType:"daily_learning_item",sourceId:"daily-learning."+category+"."+item.id,
   sourceRevision:String(item.sourceMetadata?.revision??item.revision??content.contentVersion??1),
   sourceLanguage:language,schemaVersion:"daily-learning-v1",promptVersion:"u3.11-daily-learning-1",payload});
 }
}
const revision=content.revision&&typeof content.revision==="object"?content.revision:{};
for(const [topicId,item] of Object.entries(revision)){
 if(!item||typeof item!=="object")continue;
 const id="revision-"+topicId,textPayload=projectText(item);
 if(!textPayload)continue;
 const payload={id,category:"revision",topicId,difficulty:"revision",text:textPayload};
 records.push({contentType:"daily_learning_item",sourceId:"daily-learning.revision."+id,
  sourceRevision:String(item.sourceMetadata?.revision??item.revision??content.contentVersion??1),
  sourceLanguage:language,schemaVersion:"daily-learning-v1",promptVersion:"u3.11-daily-learning-1",payload});
}
const seen=new Set(),selected=[];
for(const row of records){
 if(seen.has(row.sourceId))throw new Error("Duplicate Daily Learning source ID: "+row.sourceId);
 seen.add(row.sourceId);
 if(allIds||wanted.has(row.sourceId))selected.push(row);
}
const missing=allIds?[]:[...wanted].filter(id=>!seen.has(id));
if(missing.length)throw new Error("Requested Daily Learning IDs were not found: "+missing.slice(0,20).join(", "));
fs.writeFileSync(output,selected.map(row=>JSON.stringify(row)).join("\n")+(selected.length?"\n":""),"utf8");
process.stdout.write(JSON.stringify({language,assets:assets.length,sourceRecords:records.length,exportedRecords:selected.length,output})+"\n");
