#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root=process.cwd();
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const errors=[];
const parsePayload=file=>{
  const source=read(file),match=source.match(/\$u33_payload\$([\s\S]*?)\$u33_payload\$/);
  if(!match)throw new Error("Missing $u33_payload$ JSON in "+file);
  return JSON.parse(match[1]);
};
const migration=parsePayload("supabase/migrations/20261204053154_u33_educationtile_approved_content_en.sql");
const pairs=["en->en","en->ms","en->zh"];
const types=["Q","T","L","B"],levels=["beginner","intermediate","advanced"];
const normalise=value=>String(value??"").normalize("NFKC").toLocaleLowerCase("en").replace(/\{\{\s*blank\s*\}\}/gi," ").replace(/[＿_]/g," ").replace(/[^\p{L}\p{N}]+/gu," ").trim().replace(/\s+/g," ");
const summary={};
for(const pair of pairs){
 const rows=migration.filter(q=>q.learning_language_code+"->"+q.translation_language_code===pair);
 const ids=new Set(),prompts=new Set(),typesCount={},levelsCount={},sources={};
 for(const q of rows){
  typesCount[q.question_type]=(typesCount[q.question_type]||0)+1;
  levelsCount[q.difficulty]=(levelsCount[q.difficulty]||0)+1;
  sources[q.source_kind]=(sources[q.source_kind]||0)+1;
  if(ids.has(q.question_id))errors.push(pair+" duplicate question_id "+q.question_id);ids.add(q.question_id);
  const key=normalise(q.prompt_learning);
  if(key&&prompts.has(key))errors.push(pair+" duplicate learning prompt "+q.question_id);prompts.add(key);
 }
 if(rows.length!==240)errors.push(pair+" expected 240 approved questions; found "+rows.length);
 for(const type of types)if(typesCount[type]!==60)errors.push(pair+" expected 60 "+type+" questions; found "+(typesCount[type]||0));
 for(const level of levels)if(levelsCount[level]!==80)errors.push(pair+" expected 80 "+level+" questions; found "+(levelsCount[level]||0));
 summary[pair]={total:rows.length,types:typesCount,difficulty:levelsCount,sources,duplicateIds:rows.length-ids.size,duplicatePrompts:rows.length-prompts.size};
}
const variantPairs=[
 ["colour","color"],["favourite","favorite"],["centre","center"],["travelling","traveling"],["cheque","check"],["defence","defense"],["jewellery","jewelry"],["tyre","tire"],["programme","program"],["organisation","organization"],["organise","organize"],["analyse","analyze"],["sceptical","skeptical"],["cancelled","canceled"],["labelled","labeled"],["mould","mold"],["grey","gray"],["aeroplane","airplane"]
];
const spellingFindings=[];
for(const q of migration.filter(q=>q.learning_language_code==="en"&&["L","B"].includes(q.question_type))){
 const answers=(q.accepted_answers||[]).map(normalise);
 for(const [uk,us] of variantPairs){
  const hasUk=answers.includes(uk),hasUs=answers.includes(us);
  if((hasUk||hasUs)&&!(hasUk&&hasUs)){
   const prompt=String(q.prompt_learning||"").toLowerCase();
   if(!/british english|american english|british spelling|american spelling/.test(prompt))spellingFindings.push({question_id:q.question_id,variant:hasUk?uk:us,issue:"single regional answer without explicit variety label"});
  }
 }
}
if(spellingFindings.length)errors.push("Unlabelled single-variant accepted answers: "+JSON.stringify(spellingFindings));
const supplementSummary={};
const allIds=new Set(migration.map(q=>q.question_id));
for(const pair of ["en-en","en-ms"]){
 const file="content/educationtile/phase6/"+pair+"-uk-us-variants.draft.json";
 const pack=JSON.parse(read(file)),questions=pack.questions||[];
 const expectedTranslation=pair==="en-ms"?"ms":"en";
 if(pack.status!=="draft"||pack.learning_language_code!=="en"||pack.translation_language_code!==expectedTranslation)errors.push(pair+" supplement metadata mismatch.");
 if(questions.length!==24)errors.push(pair+" expected 24 variant supplement questions; found "+questions.length);
 const typeCounts={},levelCounts={},variantQuestionIds=new Set(),variantPrompts=new Set();
 for(const q of questions){
  if(variantQuestionIds.has(q.question_id))errors.push(pair+" duplicate supplement question ID: "+q.question_id);variantQuestionIds.add(q.question_id);
  const promptKey=normalise(q.prompt_learning);
  if(!promptKey||variantPrompts.has(promptKey))errors.push(pair+" duplicate/empty supplement prompt: "+q.question_id);variantPrompts.add(promptKey);
  typeCounts[q.question_type]=(typeCounts[q.question_type]||0)+1;
  levelCounts[q.difficulty]=(levelCounts[q.difficulty]||0)+1;
  if(allIds.has(q.question_id))errors.push(pair+" supplement ID collides with approved bank: "+q.question_id);
  allIds.add(q.question_id);
  if(q.source_kind!=="educationtile_original"||q.review?.status!=="pending")errors.push(pair+" content must remain original/pending: "+q.question_id);
  if(!q.variant_focus?.british_form||!q.variant_focus?.american_form)errors.push(pair+" missing variant metadata: "+q.question_id);
  if(normalise(q.variant_focus?.british_form)===normalise(q.variant_focus?.american_form))errors.push(pair+" British and American forms must differ: "+q.question_id);
  const target=q.variant_focus?.target_variety;
  if(!["British","American","Both"].includes(target))errors.push(pair+" invalid target variety: "+q.question_id);
  if(target!=="Both"&&!new RegExp(target+" English","i").test(q.prompt_learning))errors.push(pair+" prompt does not name "+target+" English: "+q.question_id);
  if(q.question_type==="Q"){
   if(q.options?.length!==4||new Set(q.options.map(o=>normalise(o.learning_text))).size!==4)errors.push(pair+" Q must have four distinct options: "+q.question_id);
   if(!q.options.some(o=>o.id===q.correct_option_id))errors.push(pair+" Q correct option missing: "+q.question_id);
   const correctOption=q.options.find(o=>o.id===q.correct_option_id);
   const targetForm=target==="British"?q.variant_focus.british_form:target==="American"?q.variant_focus.american_form:null;
   if(targetForm&&normalise(correctOption?.learning_text)!==normalise(targetForm))errors.push(pair+" Q answer does not match the requested variety: "+q.question_id);
   if(pair==="en-ms"&&q.options.some(o=>!o.translation_text?.trim()))errors.push(pair+" Q option translation missing: "+q.question_id);
   if(pair==="en-en"&&q.options.some(o=>o.translation_text))errors.push(pair+" same-language Q must not contain support translations: "+q.question_id);
  }
  if(q.question_type==="T"&&typeof q.expected_boolean!=="boolean")errors.push(pair+" T must have a boolean key: "+q.question_id);
  if(["L","B"].includes(q.question_type)){
   if(!Array.isArray(q.accepted_answers)||!q.accepted_answers.length||new Set(q.accepted_answers.map(normalise)).size!==q.accepted_answers.length)errors.push(pair+" accepted answers invalid: "+q.question_id);
   if(target!=="Both"&&Array.isArray(q.accepted_answers)){
    const requiredForm=target==="British"?q.variant_focus.british_form:q.variant_focus.american_form;
    if(!q.accepted_answers.map(normalise).includes(normalise(requiredForm)))errors.push(pair+" accepted answer does not match the requested variety: "+q.question_id);
   }
   if(q.question_type==="B"&&(q.prompt_learning.match(/\{\{blank\}\}/g)||[]).length!==1)errors.push(pair+" B must have exactly one blank: "+q.question_id);
   if(q.question_type==="L"&&!/[＿_]/.test(q.prompt_learning))errors.push(pair+" L must visibly mask missing letters: "+q.question_id);
   if(target==="Both"&&q.question_type==="B"){
    const answers=q.accepted_answers.map(normalise);
    if(!answers.includes(normalise(q.variant_focus.british_form))||!answers.includes(normalise(q.variant_focus.american_form)))errors.push(pair+" Both-variety B must accept both forms: "+q.question_id);
   }
  }
  if(pair==="en-ms"&&(!q.prompt_translation?.trim()||!q.explanation_translation?.trim()))errors.push(pair+" translation missing: "+q.question_id);
  if(pair==="en-ms"){
   const malayText=[q.prompt_translation,q.explanation_translation,...(q.options||[]).map(option=>option.translation_text)].join(" ");
   if(/[\u3400-\u9fff\uf900-\ufaff]/u.test(malayText))errors.push(pair+" Malay support contains CJK characters: "+q.question_id);
  }
  if(pair==="en-en"&&(q.prompt_translation!==null||q.explanation_translation!==null))errors.push(pair+" same-language support fields must be null: "+q.question_id);
 }
 for(const type of types)if(typeCounts[type]!==6)errors.push(pair+" expected 6 "+type+" supplement questions.");
 for(const level of levels)if(levelCounts[level]!==8)errors.push(pair+" expected 8 "+level+" supplement questions.");
 supplementSummary[pair]={total:questions.length,types:typeCounts,difficulty:levelCounts,status:pack.status};
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log(JSON.stringify({status:"passed",approvedEnglishBanks:summary,unlabelledVariantAnswerFindings:spellingFindings.length,variantSupplements:supplementSummary,note:"Read-only migration-payload audit; no Supabase access or writes."},null,2));
