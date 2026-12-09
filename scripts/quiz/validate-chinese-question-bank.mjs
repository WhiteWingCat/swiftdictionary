import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normaliseComparableText, validateLanguagePair, validateQuestionEnvelope } from "../content/validation-core.mjs";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../..");
const pack=JSON.parse(fs.readFileSync(path.join(root,"content/quiz/questions.zh-en.draft.json"),"utf8"));
const map=JSON.parse(fs.readFileSync(path.join(root,"content/quiz/curriculum-map.zh.json"),"utf8"));
const errors=[];
const emitSql=process.argv.includes("--emit-sql");
const approve=process.argv.includes("--approve-for-release");
if(approve&&!emitSql){console.error("--approve-for-release requires --emit-sql");process.exit(1);}
const ids=new Set(),prompts=new Set(),sourceLessonIds=new Set();
const counts={beginner:0,intermediate:0,advanced:0};
const translationCounts={beginner:0,intermediate:0,advanced:0};
const topics={beginner:new Set(),intermediate:new Set(),advanced:new Set()};
const translationTopics={beginner:new Set(),intermediate:new Set(),advanced:new Set()};
const norm=s=>normaliseComparableText(s,"zh");
const isPinyinText=s=>/^[a-züǖǘǚǜāáǎàēéěèīíǐìōóǒòūúǔùńň]+(?:\s+[a-züǖǘǚǜāáǎàēéěèīíǐìōóǒòūúǔùńň]+)*$/iu.test(String(s||"").trim());
let pinyinGuides=0,pinyinGuidesOmitted=0;
if(pack.schema_version!==1||pack.status!=="draft")errors.push("Pack metadata must remain a schema v1 draft.");
errors.push(...validateLanguagePair(pack,"zh","en"));
if(!Array.isArray(pack.questions))errors.push("questions must be an array.");
for(const [i,q] of (pack.questions||[]).entries()){
 const at="questions["+i+"]";
 if(!q.question_id||ids.has(q.question_id))errors.push(at+" has a missing or duplicate question_id");ids.add(q.question_id);
 errors.push(...validateQuestionEnvelope(q,{path:at}));
 const lesson=map.lessons?.[q.source_lesson_id];
 if(lesson)sourceLessonIds.add(q.source_lesson_id);
 if(!lesson)errors.push(at+" has no approved Chinese lesson mapping");
 else{
  if(q.question_type==="chinese_translation"){translationCounts[lesson.difficulty]++;translationTopics[lesson.difficulty].add(lesson.topic_id);}
  else{counts[lesson.difficulty]++;topics[lesson.difficulty].add(lesson.topic_id);}
  if(!lesson.objectives?.some(o=>o.id===q.learning_objective_id))errors.push(at+" has an invalid learning objective");
 }
 for(const key of ["prompt_learning","prompt_translation","explanation_learning","explanation_pinyin","explanation_translation"]){
  if(typeof q[key]!=="string"||!q[key].trim())errors.push(at+" is missing "+key);
 }
 const questionType=q.question_type||"knowledge";
 if(!Object.prototype.hasOwnProperty.call(q,"prompt_pinyin"))errors.push(at+" must explicitly declare prompt_pinyin (null for non-pinyin prompts)");
 if(!["knowledge","chinese_translation"].includes(questionType)||q.answer_language_code!=="zh")errors.push(at+" must be a Chinese-answer knowledge or English-to-Chinese translation question");
 if(questionType==="knowledge"){
  if(q.prompt_pinyin==null)pinyinGuidesOmitted++;
  else if(typeof q.prompt_pinyin!=="string"||!q.prompt_pinyin.trim())errors.push(at+" Pinyin guide must be a non-empty string or null");
  else pinyinGuides++;
 }
 if(questionType==="chinese_translation"&&(typeof q.prompt_pinyin!=="string"||q.prompt_pinyin.trim()))errors.push(at+" English translation prompt must use an empty prompt_pinyin field");
 if(!Array.isArray(q.options)||q.options.length!==4)errors.push(at+" must have exactly four options");
 else{
  const optionIds=new Set(),labels=new Set(),englishLabels=new Set();
  for(const [j,o] of q.options.entries()){
   if(!o.id||optionIds.has(o.id))errors.push(at+" has duplicate option IDs");optionIds.add(o.id);
   for(const k of ["learning_text","translation_text"])if(typeof o[k]!=="string"||!o[k].trim())errors.push(at+" option "+j+" is missing "+k);
   const pinyinIsTheOption=/^[a-züǖǘǚǜāáǎàēéěèīíǐìōóǒòūúǔùńň]+(?:\s+[a-züǖǘǚǜāáǎàēéěèīíǐìōóǒòūúǔùńň]+)*$/iu.test(o.learning_text||"");
   if((typeof o.pinyin!=="string"||!o.pinyin.trim())&&!pinyinIsTheOption)errors.push(at+" option "+j+" is missing pinyin or a Pinyin-form answer");
   const n=norm(o.translation_text);if(labels.has(n))errors.push(at+" has duplicate Chinese option text");labels.add(n);
   const en=norm(o.learning_text);if(englishLabels.has(en))errors.push(at+" has duplicate English option text");englishLabels.add(en);
  }
  if(optionIds.size!==4||!optionIds.has(q.correct_option_id))errors.push(at+" correct_option_id must match one of four unique options");
  const correct=q.options.find(o=>o.id===q.correct_option_id);
  if(questionType==="knowledge"&&correct){
   const promptZh=norm(q.prompt_learning),promptEn=norm(q.prompt_translation),promptPy=norm(q.prompt_pinyin);
   const answerZh=norm(correct.learning_text),answerEn=norm(correct.translation_text),answerPy=norm(correct.pinyin);
   if(!isPinyinText(correct.learning_text)&&answerZh.length>=2&&promptZh.includes(answerZh))errors.push(at+" exposes the complete Chinese answer in its prompt");
   if(answerEn.length>=4&&promptEn.includes(answerEn))errors.push(at+" exposes the complete English answer in its prompt translation");
   if(promptPy&&answerPy.length>=4&&promptPy.includes(answerPy))errors.push(at+" exposes the correct option Pinyin in its prompt Pinyin guide");
   if(promptPy&&isPinyinText(correct.learning_text)&&answerZh.length>=4&&promptPy.includes(answerZh))errors.push(at+" exposes a Pinyin-form answer in its prompt Pinyin guide");
  }else if(questionType==="chinese_translation"&&correct){
   const answerZh=norm(correct.translation_text);
   for(const [field,prompt] of [["prompt_learning",q.prompt_learning],["prompt_translation",q.prompt_translation],["prompt_pinyin",q.prompt_pinyin]]){
    if(answerZh.length>=2&&norm(prompt).includes(answerZh))errors.push(at+" exposes the correct Chinese translation in "+field);
   }
  }
 }
 const p=norm(q.prompt_learning);if(prompts.has(p))errors.push(at+" duplicates a Chinese prompt");prompts.add(p);
}
const mappedLessonIds=Object.keys(map.lessons||{});
if(mappedLessonIds.length!==72)errors.push("Chinese Quiz curriculum map must cover all 72 permanent lessons; found "+mappedLessonIds.length);
const mappedDifficultyCounts={beginner:0,intermediate:0,advanced:0};
for(const lesson of Object.values(map.lessons||{}))if(mappedDifficultyCounts[lesson.difficulty]!==undefined)mappedDifficultyCounts[lesson.difficulty]++;
for(const [d,min] of Object.entries({beginner:24,intermediate:24,advanced:24})){
 if(mappedDifficultyCounts[d]!==min)errors.push("curriculum map must contain 24 "+d+" lessons; found "+mappedDifficultyCounts[d]);
}
for(const [lessonId,lesson] of Object.entries(map.lessons||{})){
 if(lesson.objectives?.some(o=>o.id==="pinyin-recognition"||o.id==="vocabulary-translation"||o.id==="sentence-translation")){
  const lessonQuestions=(pack.questions||[]).filter(q=>q.source_lesson_id===lessonId);
  for(const q of lessonQuestions){
   if(q.contentStatus!=="approved"||q.reviewBasis!=="ai_assisted_owner_approved_for_live_review"||typeof q.provenance!=="string"||!q.provenance.trim())errors.push(q.question_id+" is missing U3.5 owner-approved live-review metadata");
  }
  const pinyin=lessonQuestions.filter(q=>q.question_type==="knowledge"&&q.learning_objective_id==="pinyin-recognition").length;
  const wordTranslations=lessonQuestions.filter(q=>q.question_type==="chinese_translation"&&q.learning_objective_id==="vocabulary-translation").length;
  const sentenceTranslations=lessonQuestions.filter(q=>q.question_type==="chinese_translation"&&q.learning_objective_id==="sentence-translation").length;
  if(pinyin<4||wordTranslations<2||sentenceTranslations<2)errors.push(lessonId+" requires four Pinyin-recognition, two vocabulary-translation and two sentence-translation questions; found "+pinyin+", "+wordTranslations+" and "+sentenceTranslations);
 }
}
if((pack.questions||[]).some(q=>q.release_approved===true))errors.push("U3.5 Phase 4 draft content must not carry automatic release approval");
for(const [d,min] of Object.entries({beginner:30,intermediate:36,advanced:48})){
 if(counts[d]<min)errors.push(d+" has "+counts[d]+" questions; at least "+min+" required");
 if(topics[d].size<3)errors.push(d+" needs at least three mapped knowledge topics");
 if(translationCounts[d]<3)errors.push(d+" has "+translationCounts[d]+" English-to-Chinese translation items; at least three are required to support the Premium three-completion daily allowance without same-day repeats");
 if(translationTopics[d].size<3)errors.push(d+" needs translation coverage across at least three topics");
}
if(errors.length){console.error("Chinese Quiz draft validation failed:");for(const e of errors)console.error(" - "+e);process.exit(1);}
console.log("Chinese Quiz draft validation passed: "+pack.questions.length+" total questions.");
for(const d of Object.keys(counts))console.log(d+": "+counts[d]+" knowledge + "+translationCounts[d]+" English-to-Chinese translation questions; "+topics[d].size+" knowledge topics and "+translationTopics[d].size+" translation topics.");
console.log("Source coverage: "+sourceLessonIds.size+" permanent lesson origins; every question is mapped to a lesson and the validator requires English prompt and explanation translations.");
console.log("U3.5 content is owner-approved for live community review; this structural check does not certify linguistic accuracy. The import pack remains draft-only until the separate release gate is authorised.");
console.log("Pinyin prompt guides: "+pinyinGuides+" present, "+pinyinGuidesOmitted+" omitted or unavailable.");
if(emitSql){
 if(approve){console.error("Refusing to approve Chinese Quiz content automatically. Human owner approval and independent QA must be recorded separately.");process.exit(1);}
 const lit=v=>"'"+String(v).replace(/'/g,"''")+"'";
 const json=v=>lit(JSON.stringify(v))+"::jsonb";
 const rows=pack.questions.map(q=>{
  const lesson=map.lessons[q.source_lesson_id];
  return "("+[
   lit(q.question_id),"1",lit("zh"),lit("en"),lit(q.source_lesson_id),lit(lesson.topic_id),
   lit(lesson.difficulty),lit(q.question_type),lit(q.answer_language_code),lit(q.learning_objective_id),
   lit(q.prompt_learning),lit(q.prompt_translation),lit(q.prompt_pinyin),json(q.options),lit(q.correct_option_id),
   lit(q.explanation_learning),lit(q.explanation_translation),lit(q.explanation_pinyin),lit("draft"),"null"
  ].join(", ")+")";
 });
 const sql=["-- U2.8.0 Chinese Quiz draft import. Never changes status to approved.",
 "begin;","insert into private.quiz_question_bank (",
 "question_id,revision,learning_language_code,translation_language_code,source_lesson_id,topic_id,difficulty,question_type,answer_language_code,learning_objective_id,prompt_learning,prompt_translation,prompt_pinyin,options,correct_option_id,explanation_learning,explanation_translation,explanation_pinyin,status,approved_at",
 ") values",rows.join(",\n"),";","commit;"].join("\n");
 process.stdout.write(sql+"\n");
}
