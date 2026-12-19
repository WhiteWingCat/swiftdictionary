#!/usr/bin/env node
/* Export built-in Flashcards source text; never exports user-created cards. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
const args=process.argv.slice(2),arg=name=>{const i=args.indexOf(name);return i<0?null:args[i+1];};
const language=arg("--language"),output=arg("--out"),idsFile=arg("--ids-file");
const allIds=args.includes("--all-ids")&&process.env.SWIFT_TRANSLATION_DIFF_MODE==="1";
if(!["en","zh"].includes(language||"")||!output||(!idsFile&&!allIds)||(args.includes("--all-ids")&&!allIds))
 throw new Error("Usage: node scripts/translation/export-flashcard-sources.mjs --language <en|zh> (--ids-file <ids.txt> | --all-ids in internal diff mode) --out <flashcards.jsonl>");
const wanted=allIds?null:new Set(fs.readFileSync(idsFile,"utf8").split(/\r?\n/).map(x=>x.trim()).filter(Boolean));
if(!allIds&&!wanted.size)throw new Error("An explicit non-empty Flashcards ID filter is required.");
const root=process.cwd(),loader=fs.readFileSync(path.join(root,"js/core/content-loader.js"),"utf8");
const start=loader.indexOf("flashcards: Object.freeze({"),end=loader.indexOf("    })",start);
if(start<0||end<0)throw new Error("Could not locate the runtime Flashcards asset allow-list.");
const block=loader.slice(start,end),match=block.match(new RegExp(language+": Object\\.freeze\\(\\[([\\s\\S]*?)\\]\\)"));
if(!match)throw new Error("No built-in Flashcards assets registered for "+language+".");
const assets=[...match[1].matchAll(/"([^"]+\.js)(?:\?[^"]*)?"/g)].map(m=>m[1]);
const window={},sandbox={window,console:Object.freeze({log(){},warn(){},error(){},info(){},debug(){}})};
vm.createContext(sandbox,{codeGeneration:{strings:false,wasm:false}});
if(language==="en"){
 const runtime=fs.readFileSync(path.join(root,"flashcards.js"),"utf8");
 const begin=runtime.indexOf("  const curatedEnglishPhrases = ["),finish=runtime.indexOf("  const state = {",begin);
 if(begin<0||finish<0)throw new Error("Could not isolate built-in English phrase cards.");
 new vm.Script(runtime.slice(begin,finish)+"\nglobalThis.__phrases=curatedEnglishPhrases;",{filename:"flashcards-english-phrases.js"}).runInContext(sandbox,{timeout:10000});
}else{
 for(const asset of assets){
  const full=path.join(root,asset);if(!fs.existsSync(full))throw new Error("Runtime-listed Flashcards asset is missing: "+asset);
  new vm.Script(fs.readFileSync(full,"utf8"),{filename:asset}).runInContext(sandbox,{timeout:10000});
 }
}
const records=[];
function localizedField(item,key){
 const value=item[key+"Zh"]??item[key];
 return typeof value==="string"&&value.trim()?value:undefined;
}
if(language==="en"){
 for(const item of sandbox.__phrases||[]){
  const slug=String(item.word||"").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  if(!slug)throw new Error("English phrase is missing a stable word identifier.");
  const payload={id:"phrase-"+slug,word:item.word,part:item.part||"phrase",cardKind:item.cardKind||"phrases",
   text:{definition:item.definition,examples:Array.isArray(item.examples)?item.examples:[]}};
  for(const key of ["description","details"])if(typeof item[key]==="string"&&item[key].trim())payload.text[key]=item[key];
  records.push({contentType:"flashcard_item",sourceId:"flashcards.en.phrase."+slug,
   sourceRevision:String(item.sourceMetadata?.revision??item.revision??1),sourceLanguage:"en",
   schemaVersion:"flashcard-v1",promptVersion:"u3.11-flashcards-1",payload});
 }
}else{
 const bank=window.SWIFT_CHINESE_FLASHCARDS;
 if(!bank||typeof bank!=="object")throw new Error("Chinese Flashcards bank did not initialize.");
 for(const category of ["characters","vocabulary","phrases"]){
  for(const item of Array.isArray(bank[category])?bank[category]:[]){
   if(!item||typeof item.id!=="string"||typeof item.word!=="string")throw new Error("Invalid Chinese Flashcard record.");
   const definition=item.definitionZh||item.definitionCueZh||item.translationZh||"",example=item.exampleZh||"";
   if(!definition&&!example)continue;
   const payload={id:item.id,word:item.word,pinyin:item.pinyin||"",part:item.part||"",
    hskLevel:item.hskLevel??null,difficulty:item.difficulty||"beginner",
    availableModes:Array.isArray(item.availableModes)?item.availableModes:[],
    text:{definition,example}};
   for(const key of ["description","details"]){const value=localizedField(item,key);if(value)payload.text[key]=value;}
   records.push({contentType:"flashcard_item",sourceId:"flashcards.zh.card."+item.id,
    sourceRevision:String(item.sourceMetadata?.revision??item.revision??1),sourceLanguage:"zh",
    schemaVersion:"flashcard-v1",promptVersion:"u3.11-flashcards-1",payload});
  }
 }
}
const seen=new Set(),selected=[];
for(const row of records){
 if(seen.has(row.sourceId))throw new Error("Duplicate Flashcards source ID: "+row.sourceId);
 seen.add(row.sourceId);
 if(allIds||wanted.has(row.sourceId))selected.push(row);
}
const missing=allIds?[]:[...wanted].filter(id=>!seen.has(id));
if(missing.length)throw new Error("Requested Flashcards IDs were not found: "+missing.slice(0,20).join(", "));
fs.writeFileSync(output,selected.map(row=>JSON.stringify(row)).join("\n")+(selected.length?"\n":""),"utf8");
process.stdout.write(JSON.stringify({language,assets:assets.length,sourceRecords:records.length,exportedRecords:selected.length,output})+"\n");
