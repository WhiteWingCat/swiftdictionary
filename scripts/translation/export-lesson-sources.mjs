#!/usr/bin/env node
/**
 * Export approved/available legacy Lessons as translation-bus source envelopes.
 * The source payload contains only the selected course-language text. Pinyin,
 * learning targets, answer values and record identity remain unchanged.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const args=process.argv.slice(2),arg=name=>{const i=args.indexOf(name);return i<0?null:args[i+1];};
const language=arg("--language"),output=arg("--out"),idsFile=arg("--ids-file");
const allIds=args.includes("--all-ids")&&process.env.SWIFT_TRANSLATION_DIFF_MODE==="1";
if(!["en","zh","ms","ja"].includes(language||"")||!output||(!idsFile&&!allIds)||(args.includes("--all-ids")&&!allIds))throw new Error("Usage: node scripts/translation/export-lesson-sources.mjs --language <en|zh|ms|ja> (--ids-file <ids.txt> | --all-ids in internal diff mode) --out <lessons.jsonl>");
const wanted=allIds?null:new Set(fs.readFileSync(idsFile,"utf8").split(/\r?\n/).map(x=>x.trim()).filter(Boolean));
if(!allIds&&!wanted.size)throw new Error("An explicit non-empty Lesson ID filter is required.");
const root=process.cwd(),loader=fs.readFileSync(path.join(root,"js/core/content-loader.js"),"utf8");
const start=loader.indexOf("lessons: Object.freeze({"),end=loader.indexOf("dailyLearning: Object.freeze({",start);
if(start<0||end<0)throw new Error("Could not locate runtime Lessons asset allow-list.");
const block=loader.slice(start,end),match=block.match(new RegExp(language+": Object\\.freeze\\(\\[([\\s\\S]*?)\\]\\)"));
if(!match&&language!=="ja")throw new Error("No Lessons assets are registered for "+language+".");
const assets=match?[...match[1].matchAll(/"([^"]+\.js)(?:\?[^"]*)?"/g)].map(m=>m[1]):[];
const window={};
const sandbox={window,console:Object.freeze({log(){},warn(){},error(){},info(){},debug(){}})};
vm.createContext(sandbox,{codeGeneration:{strings:false,wasm:false}});
for(const asset of assets){
 const full=path.join(root,asset);if(!fs.existsSync(full))throw new Error("Runtime-listed Lessons asset is missing: "+asset);
 new vm.Script(fs.readFileSync(full,"utf8"),{filename:asset}).runInContext(sandbox,{timeout:5000});
}
let source=language==="en"?window.SWIFT_ENGLISH_LESSONS:language==="zh"?window.SWIFT_CHINESE_LESSONS:language==="ms"?window.SWIFT_MALAY_LESSONS:window.SWIFT_JAPANESE_LESSONS;
if(!source&&language==="ja"&&assets.length===0)source={beginner:[],intermediate:[],advanced:[]};
if(!source||typeof source!=="object")throw new Error("Lessons source catalogue was not initialized for "+language+".");
const levels=["beginner","intermediate","advanced"];
const records=levels.flatMap(level=>(Array.isArray(source[level])?source[level]:[]).map(item=>({...item,difficulty:item?.difficulty||level})));
const immutable=new Set(["id","topic_id","difficulty","level","order","revision","schemaVersion","contentVersion","sourceMetadata","status","editorialStatus","translationStatus","reviewStatus","question_type","correct_option_id","answer","answer_index","answerIndex","accepted_answers","expected_boolean","source_lesson_id","word","headword","term","targetWord","phrase","pinyin","reading","furigana","pronunciation","phonetic","audio","image","url"]);
const localeKeys=["en","zh","ms","ja","pinyin","romanization","kana"];
function project(value,key=""){
 if(value===null||value===undefined||typeof value==="number"||typeof value==="boolean")return value;
 if(typeof value==="string")return value.trim()?value:null;
 if(Array.isArray(value))return value.map(item=>project(item)).filter(item=>item!==null&&item!==undefined);
 if(typeof value!=="object")return null;
 if(localeKeys.some(locale=>Object.prototype.hasOwnProperty.call(value,locale))){
  return Object.prototype.hasOwnProperty.call(value,language)?project(value[language]):null;
 }
 const result={};
 for(const [childKey,childValue] of Object.entries(value)){
  if(immutable.has(childKey))result[childKey]=childValue;
  else {const projected=project(childValue,childKey);if(projected!==null&&projected!==undefined)result[childKey]=projected;}
 }
 return result;
}
const selected=[],seen=new Map();
for(const record of records){
 if(!record||typeof record!=="object"||typeof record.id!=="string")continue;
 const id=record.id.trim();if(!allIds&&!wanted.has(id))continue;
 if(seen.has(id)){
  if(JSON.stringify(seen.get(id))!==JSON.stringify(record))throw new Error("Conflicting duplicate Lesson source ID: "+id);
  continue;
 }
 seen.set(id,record);
 const payload={id,difficulty:record.difficulty||"beginner"};
 const practiceSource=Array.isArray(record.practices)?record.practices:(record.practice?[record.practice]:[]);
 const projectedPractices=project(practiceSource);
 if(projectedPractices.length)payload.practices=projectedPractices;
 for(const [key,value] of Object.entries(record)){
  if(immutable.has(key)||key==="topicDisplay"||key==="practice"||key==="practices")continue;
  if(key==="topic"&&record.topicDisplay){const topic=project(record.topicDisplay);if(topic)payload.topic=topic;continue;}
  const projected=project(value,key);
  if(projected!==null&&projected!==undefined)payload[key]=projected;
 }
 if(!payload.title||!payload.summary&&!payload.explanation)throw new Error("Lesson source lacks required title and learning text: "+id);
 selected.push({
  contentType:"lesson",sourceId:id,
  sourceRevision:String(record.sourceMetadata?.revision??record.revision??1),
  sourceLanguage:language,schemaVersion:"lesson-v1",promptVersion:"u3.11-lesson-1",payload
 });
}
const missing=allIds?[]:[...wanted].filter(id=>!seen.has(id));
if(missing.length)throw new Error("Requested Lesson IDs were not found: "+missing.slice(0,20).join(", "));
fs.writeFileSync(output,selected.map(row=>JSON.stringify(row)).join("\n")+(selected.length?"\n":""),"utf8");
process.stdout.write(JSON.stringify({language,assets:assets.length,loadedLessons:records.length,exportedLessons:selected.length,output})+"\n");
