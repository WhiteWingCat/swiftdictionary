import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normaliseComparableText, validateLanguagePair, validateQuestionEnvelope } from "../content/validation-core.mjs";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../..");
const pack=JSON.parse(fs.readFileSync(path.join(root,"content/quiz/questions.zh-ms.draft.json"),"utf8"));
const map=JSON.parse(fs.readFileSync(path.join(root,"content/quiz/curriculum-map.zh.json"),"utf8"));
const errors=[];
const emitSql=process.argv.includes("--emit-sql");
const approve=process.argv.includes("--approve-for-release");
if(approve&&!emitSql){console.error("--approve-for-release requires --emit-sql");process.exit(1);}
if(approve){console.error("Refusing to approve Chinese–Malay Quiz content automatically.");process.exit(1);}
if(pack.schema_version!==1||pack.status!=="draft")errors.push("Pack metadata must remain a schema v1 draft.");
errors.push(...validateLanguagePair(pack,"zh","ms"));
if(!Array.isArray(pack.questions))errors.push("questions must be an array.");
const ids=new Set(),prompts=new Set(),counts={beginner:0,intermediate:0,advanced:0};
const translationCounts={beginner:0,intermediate:0,advanced:0};
const topics={beginner:new Set(),intermediate:new Set(),advanced:new Set()};
const translationTopics={beginner:new Set(),intermediate:new Set(),advanced:new Set()};
const sourceLessons=new Set();
const norm=s=>normaliseComparableText(s,"zh");
const isPinyinText=s=>/^[a-züǖǘǚǜāáǎàēéěèīíǐìōóǒòūúǔùńň]+(?:\s+[a-züǖǘǚǜāáǎàēéěèīíǐìōóǒòūúǔùńň]+)*$/iu.test(String(s||"").trim());
for(const [i,q] of (pack.questions||[]).entries()){
 const at="questions["+i+"]";
 if(!q.question_id||ids.has(q.question_id))errors.push(at+" has a missing or duplicate question_id");
 ids.add(q.question_id);
 if(!q.question_id.startsWith("zh-ms-"))errors.push(at+" question_id must be namespaced zh-ms-");
 errors.push(...validateQuestionEnvelope(q,{path:at}));
 const lesson=map.lessons?.[q.source_lesson_id];
 if(!lesson)errors.push(at+" has no Chinese curriculum lesson mapping");
 else{
  sourceLessons.add(q.source_lesson_id);
  if(q.question_type==="chinese_translation"){translationCounts[lesson.difficulty]++;translationTopics[lesson.difficulty].add(lesson.topic_id);}
  else{counts[lesson.difficulty]++;topics[lesson.difficulty].add(lesson.topic_id);}
  if(!lesson.objectives?.some(o=>o.id===q.learning_objective_id))errors.push(at+" has an invalid learning objective");
 }
 for(const key of ["prompt_learning","prompt_translation","explanation_learning","explanation_pinyin","explanation_translation"]){
  if(typeof q[key]!=="string"||!q[key].trim())errors.push(at+" is missing "+key);
 }
 if(!Object.prototype.hasOwnProperty.call(q,"prompt_pinyin"))errors.push(at+" must explicitly declare prompt_pinyin");
 if(!["knowledge","chinese_translation"].includes(q.question_type)||q.answer_language_code!=="zh")errors.push(at+" must be a Chinese-answer knowledge or Malay-to-Chinese translation question");
 if(q.contentStatus!=="approved"||q.reviewBasis!=="ai_assisted_owner_approved_for_live_review"||!q.provenance)errors.push(at+" is missing owner-approved live-review provenance");
 if(!Array.isArray(q.options)||q.options.length!==4)errors.push(at+" must have exactly four options");
 else{
  const optionIds=new Set(),learningLabels=new Set(),translationLabels=new Set();
  for(const [j,o] of q.options.entries()){
   if(!o.id||optionIds.has(o.id))errors.push(at+" has duplicate option IDs");
   optionIds.add(o.id);
   for(const key of ["learning_text","translation_text"])if(typeof o[key]!=="string"||!o[key].trim())errors.push(at+" option "+j+" is missing "+key);
   if((typeof o.pinyin!=="string"||!o.pinyin.trim())&&!isPinyinText(o.learning_text))errors.push(at+" option "+j+" is missing Pinyin");
   const l=norm(o.learning_text),t=norm(o.translation_text);
   if(learningLabels.has(l))errors.push(at+" has duplicate learning-language option text");learningLabels.add(l);
   if(q.question_type==="chinese_translation"&&translationLabels.has(t))errors.push(at+" has duplicate Chinese answer text");
   if(q.question_type==="chinese_translation")translationLabels.add(t);
  }
  if(optionIds.size!==4||!optionIds.has(q.correct_option_id))errors.push(at+" correct_option_id must match one of four options");
 }
 const prompt=norm(q.prompt_learning);if(prompts.has(prompt))errors.push(at+" duplicates a prompt");prompts.add(prompt);
}
for(const [d,min] of Object.entries({beginner:30,intermediate:24,advanced:32})){
 if(counts[d]<min)errors.push(d+" has "+counts[d]+" knowledge questions; minimum "+min+" required");
 if(topics[d].size<3)errors.push(d+" needs at least three knowledge topics");
 if(translationCounts[d]<3)errors.push(d+" has "+translationCounts[d]+" Malay-to-Chinese translation questions; at least three required for the three-completion allowance");
 if(translationTopics[d].size<3)errors.push(d+" needs Malay-to-Chinese translation coverage across at least three topics");
}
if(sourceLessons.size!==72)errors.push("Complete Malay pack must cover all 72 Chinese lesson IDs; found "+sourceLessons.size);
for(const [lessonId,lesson] of Object.entries(map.lessons||{})){
 if(lesson.objectives?.some(o=>o.id==="pinyin-recognition"||o.id==="vocabulary-translation"||o.id==="sentence-translation")){
  const lessonQuestions=(pack.questions||[]).filter(q=>q.source_lesson_id===lessonId);
  const pinyin=lessonQuestions.filter(q=>q.question_type==="knowledge"&&q.learning_objective_id==="pinyin-recognition").length;
  const words=lessonQuestions.filter(q=>q.question_type==="chinese_translation"&&q.learning_objective_id==="vocabulary-translation").length;
  const sentences=lessonQuestions.filter(q=>q.question_type==="chinese_translation"&&q.learning_objective_id==="sentence-translation").length;
  if(pinyin<4||words<2||sentences<2)errors.push(lessonId+" requires four Pinyin, two vocabulary and two sentence questions; found "+pinyin+", "+words+" and "+sentences);
 }
}
if((pack.questions||[]).some(q=>q.release_approved===true))errors.push("Draft Malay pack must not carry automatic release approval");
if(errors.length){console.error("Chinese–Malay Quiz draft validation failed:");for(const e of errors)console.error(" - "+e);process.exit(1);}
console.log("Chinese–Malay Quiz draft validation passed: "+pack.questions.length+" questions across "+sourceLessons.size+" original Chinese lessons.");
for(const d of Object.keys(counts))console.log(d+": "+counts[d]+" knowledge + "+translationCounts[d]+" Malay-to-Chinese translation questions; "+topics[d].size+" knowledge topics and "+translationTopics[d].size+" translation topics.");
console.log("The pack covers all 72 Chinese lesson IDs, including the 55 Phase 3 expansion lessons.");
console.log("Malay support is AI-assisted and owner-approved for live community review; this structural validation does not certify linguistic accuracy.");
if(emitSql){
 const lit=v=>v===null||v===undefined?"null":"'"+String(v).replace(/'/g,"''")+"'";
 const json=v=>"'"+JSON.stringify(v).replace(/'/g,"''")+"'::jsonb";
 const rows=pack.questions.map(q=>{
  const lesson=map.lessons[q.source_lesson_id];
  return "("+[
   lit(q.question_id),"1",lit("zh"),lit("ms"),lit(q.source_lesson_id),lit(lesson.topic_id),
   lit(lesson.difficulty),lit(q.prompt_learning),lit(q.prompt_translation),json(q.options),
   lit(q.correct_option_id),lit(q.explanation_learning),lit(q.explanation_translation),
   lit("draft"),lit(q.question_type),lit(q.answer_language_code),lit(q.learning_objective_id),
   lit(q.prompt_pinyin),lit(q.explanation_pinyin),"null"
  ].join(", ")+")";
 });
 const sql=[
  "-- U3.5 Phase 4 Chinese Quiz / Malaysian Malay draft import. Never changes status to approved.",
  "begin;",
  "insert into private.quiz_question_bank (",
  "question_id,revision,learning_language_code,translation_language_code,",
  "source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,",
  "options,correct_option_id,explanation_learning,explanation_translation,",
  "status,question_type,answer_language_code,learning_objective_id,",
  "prompt_pinyin,explanation_pinyin,approved_at",
  ") values",
  rows.join(",\n"),
  "on conflict(question_id,revision) do update set",
  "learning_language_code=excluded.learning_language_code,",
  "translation_language_code=excluded.translation_language_code,",
  "source_lesson_id=excluded.source_lesson_id,",
  "topic_id=excluded.topic_id,",
  "difficulty=excluded.difficulty,",
  "prompt_learning=excluded.prompt_learning,",
  "prompt_translation=excluded.prompt_translation,",
  "options=excluded.options,",
  "correct_option_id=excluded.correct_option_id,",
  "explanation_learning=excluded.explanation_learning,",
  "explanation_translation=excluded.explanation_translation,",
  "status='draft',",
  "question_type=excluded.question_type,",
  "answer_language_code=excluded.answer_language_code,",
  "learning_objective_id=excluded.learning_objective_id,",
  "prompt_pinyin=excluded.prompt_pinyin,",
  "explanation_pinyin=excluded.explanation_pinyin,",
  "approved_at=null;",
  "commit;"
 ].join("\n");
 process.stdout.write(sql+"\n");
}
