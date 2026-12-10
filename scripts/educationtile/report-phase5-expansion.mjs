#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const dir=path.resolve("content/educationtile/phase5");
const pairs=["zh-en","zh-ms","zh-zh"];
const packs=new Map();
for(const pair of pairs){
 const file=path.join(dir,pair+".draft.json");
 const pack=JSON.parse(fs.readFileSync(file,"utf8"));
 packs.set(pair,pack);
}
const baseDir=path.resolve("content/educationtile");
const summary=[];
for(const pair of pairs){
 const pack=packs.get(pair),types=Object.fromEntries(["Q","T","L","B"].map(t=>[t,pack.questions.filter(q=>q.question_type===t).length]));
 const original=pack.questions.filter(q=>q.source_kind==="educationtile_original").length;
 const reused=pack.questions.filter(q=>q.source_kind==="quiz_reuse").length;
 summary.push({pair,total:pack.questions.length,...types,original,reused,planned_total_after_additive_import:240+pack.questions.length});
}
const enIds=new Set(packs.get("zh-en").questions.filter(q=>q.source_kind==="educationtile_original").map(q=>q.question_id));
const baseEn=JSON.parse(fs.readFileSync(path.join(baseDir,"zh-en.draft.json"),"utf8"));
const baseMs=JSON.parse(fs.readFileSync(path.join(baseDir,"zh-ms.draft.json"),"utf8"));
const baseReused={
 "zh-en":new Set(baseEn.questions.filter(q=>q.source_kind!=="educationtile_original").map(q=>q.source_question_id)),
 "zh-ms":new Set(baseMs.questions.filter(q=>q.source_kind!=="educationtile_original").map(q=>q.source_question_id))
};
const reusedInBase={
 "zh-en":packs.get("zh-en").questions.filter(q=>q.source_kind==="quiz_reuse"&&baseReused["zh-en"].has(q.source_question_id)).map(q=>q.source_question_id),
 "zh-ms":packs.get("zh-ms").questions.filter(q=>q.source_kind==="quiz_reuse"&&baseReused["zh-ms"].has(q.source_question_id)).map(q=>q.source_question_id)
};
const normalizePrompt=value=>String(value||"").normalize("NFKC").replace(/[\\s\\p{P}\\p{S}]+/gu,"").toLocaleLowerCase();
const basePacks=Object.fromEntries(pairs.map(pair=>[pair,JSON.parse(fs.readFileSync(path.join(baseDir,pair+".draft.json"),"utf8"))]));
const basePrompts=Object.fromEntries(pairs.map(pair=>[pair,new Set(basePacks[pair].questions.map(q=>normalizePrompt(q.prompt_learning)))]));
const baseQuestionIds=Object.fromEntries(pairs.map(pair=>[pair,new Set(basePacks[pair].questions.map(q=>q.question_id))]));
const questionIdOverlap=Object.fromEntries(pairs.map(pair=>[pair,packs.get(pair).questions.filter(q=>baseQuestionIds[pair].has(q.question_id)).map(q=>q.question_id)]));
const promptOverlap=Object.fromEntries(pairs.map(pair=>[pair,packs.get(pair).questions.filter(q=>basePrompts[pair].has(normalizePrompt(q.prompt_learning))).map(q=>({question_id:q.question_id,prompt:q.prompt_learning}))]));
const sharedReuse=packs.get("zh-en").questions.filter(q=>q.source_kind==="quiz_reuse").map(q=>q.source_question_id).filter(id=>packs.get("zh-ms").questions.some(q=>q.source_kind==="quiz_reuse"&&q.source_question_id===id));
const invalidAdaptations=packs.get("zh-zh").questions.filter(q=>!enIds.has(q.adapted_from?.question_id));
if(sharedReuse.length)throw new Error("Quiz source IDs are shared between zh-en and zh-ms: "+sharedReuse.join(", "));
if(reusedInBase["zh-en"].length||reusedInBase["zh-ms"].length)throw new Error("Phase 5 reuses a Quiz source already used by the base pack: "+JSON.stringify(reusedInBase));
if(pairs.some(pair=>promptOverlap[pair].length))throw new Error("Phase 5 repeats a base-pack learning prompt: "+JSON.stringify(promptOverlap));
if(pairs.some(pair=>questionIdOverlap[pair].length))throw new Error("Phase 5 question IDs overlap the base pack: "+JSON.stringify(questionIdOverlap));
if(invalidAdaptations.length)throw new Error("zh-zh adaptations reference missing zh-en original questions: "+invalidAdaptations.map(q=>q.question_id).join(", "));
if(summary.some(row=>row.total!==60||row.planned_total_after_additive_import!==300))throw new Error("Phase 5 planned inventory does not equal 300 questions per Chinese pair.");
console.log(JSON.stringify({phase:"U3.5 Phase 5",baseline_staging_questions_per_pair:240,planned_questions_per_pair_after_additive_import:300,supplement:summary,shared_reused_source_ids:sharedReuse,base_pack_reused_source_overlap:reusedInBase,base_pack_prompt_overlap:promptOverlap,base_pack_question_id_overlap:questionIdOverlap,same_language_adaptations_linked_to_originals:60},null,2));
