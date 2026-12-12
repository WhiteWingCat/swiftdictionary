#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root=process.cwd();
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const parseAssignedArray=(source,marker)=>{
  const markerAt=source.indexOf(marker);
  if(markerAt<0)throw new Error("Missing source assignment: "+marker);
  const start=source.indexOf("[",markerAt+marker.length);
  const end=source.indexOf("];",start);
  if(start<0||end<0)throw new Error("Cannot locate array for "+marker);
  return JSON.parse(source.slice(start,end+1));
};
const base=parseAssignedArray(read("data/languages/english-dictionary.js"),"window.SWIFT_ENGLISH_BASE_DICTIONARY = ");
const legacyExpansion=parseAssignedArray(read("data/english-expansion.js"),"window.SWIFT_ENGLISH_EXPANSION = ");
const dictionary=[...base,...legacyExpansion];
const optionalTranches=fs.readdirSync(path.join(root,"data")).filter(name=>/^english-expansion-u3-6-batch-\d{2}\.js$/.test(name)).sort();
for(const file of optionalTranches){
  const source=read("data/"+file);
  const batchNo=file.match(/batch-(\d{2})/)[1];
  dictionary.push(...parseAssignedArray(source,"window.SWIFT_ENGLISH_U36_BATCH_"+batchNo+" = "));
}
const normalise=value=>String(value??"").normalize("NFKC").trim().replace(/\s+/g," ").toLocaleLowerCase("en");
const dictionaryWords=new Set(dictionary.map(item=>normalise(item.word)));
const runtimeSource=read("flashcards.js");
const curatedStart=runtimeSource.indexOf("const curatedEnglishPhrases = [");
const curatedEnd=runtimeSource.indexOf("\\n  ];",curatedStart);
const curatedWords=new Set([...runtimeSource.slice(curatedStart,curatedEnd).matchAll(/word:\\s*"([^"]+)"/g)].map(match=>normalise(match[1])));
const pack=JSON.parse(read("content/flashcards/english-phrases-u3-6.draft.json"));
const errors=[];
if(pack.schema_version!==1||pack.status!=="draft")errors.push("Pack must remain schema v1 / draft.");
if(pack.content_version!=="u3.6-flashcards-en-phrases-01")errors.push("Unexpected content version.");
if(pack.learning_language_code!=="en"||!pack.translation_languages?.includes("zh")||!pack.translation_languages?.includes("ms"))errors.push("Expected en source with zh/ms support.");
if(pack.review_status!=="pending"||pack.reviewer_id!==null||pack.reviewed_at!==null)errors.push("Pack must remain pending review.");
if(pack.dictionary_cross_branch_audit?.source_commit!=="16339bb7025f559b2e393a475e4fb15673ba4eb5"||pack.dictionary_cross_branch_audit?.unique_headwords!==954||pack.dictionary_cross_branch_audit?.phrase_collisions!==0)errors.push("Cross-branch U3.6 dictionary duplicate audit metadata is missing or inconsistent.");
const phrases=Array.isArray(pack.phrases)?pack.phrases:[];
if(phrases.length!==36)errors.push("Expected 36 additive phrase drafts; found "+phrases.length+".");
const ids=new Set(),words=new Set();
for(const [index,item] of phrases.entries()){
  const at="phrases["+index+"]";
  for(const field of ["id","word","definition_en","definition_zh","definition_ms","example_en","example_zh","example_ms"])if(typeof item[field]!=="string"||!item[field].trim())errors.push(at+"."+field+" is required.");
  if(/[\u3400-\u9fff\uf900-\ufaff]/u.test(item.definition_ms||"")||/[\u3400-\u9fff\uf900-\ufaff]/u.test(item.example_ms||""))errors.push(at+" Malay fields contain CJK characters instead of Malaysian Standard Malay.");
  if(!/[\u3400-\u9fff]/u.test(item.definition_zh||"")||!/[\u3400-\u9fff]/u.test(item.example_zh||""))errors.push(at+" Chinese fields must contain Simplified Chinese text.");
  const id=normalise(item.id),word=normalise(item.word);
  if(ids.has(id))errors.push(at+" duplicates id "+id);ids.add(id);
  if(words.has(word))errors.push(at+" duplicates phrase "+word);words.add(word);
  if(dictionaryWords.has(word))errors.push(at+" duplicates an English dictionary headword: "+item.word);
  if(curatedWords.has(word))errors.push(at+" duplicates an existing curated English phrase: "+item.word);
  if(item.source_kind!=="swift_dictionary_original"||item.authoring_method!=="ai_assisted")errors.push(at+" must retain original/AI-assisted provenance.");
  if(item.review?.status!=="pending"||item.review?.reviewer_id!==null||item.review?.reviewed_at!==null)errors.push(at+" must remain pending human review.");
  if(item.malay_sentence_recall?.eligible!==false||item.malay_sentence_recall?.example_status!=="pending_human_review")errors.push(at+" must remain excluded from Malay Sentence Recall.");
  if(item.exampleMsReviewed===true)errors.push(at+" must not be marked human-reviewed.");
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log(JSON.stringify({status:"passed",dictionaryHeadwords:dictionaryWords.size,optionalU36DictionaryTranches:optionalTranches.length,phraseDrafts:phrases.length,translationTargets:["zh","ms"],malaySentenceRecallEligibleFromThisPack:0,duplicateHeadwords:0},null,2));
