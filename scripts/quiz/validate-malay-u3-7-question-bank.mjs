import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const read=(file)=>fs.readFileSync(path.resolve(file),"utf8");
const json=(file)=>JSON.parse(read(file));
const fail=[];
const norm=s=>String(s||"").normalize("NFKC").toLocaleLowerCase("ms").replace(/[^\p{L}\p{N}]+/gu," ").trim();
const hasHan=s=>/\p{Script=Han}/u.test(String(s||""));
const map=json("content/quiz/curriculum-map.ms.json");
const context={window:{}};
vm.createContext(context);
for(const file of ["data/malay-lessons.js",...Array.from({length:7},(_,i)=>"data/malay-lessons-expansion-0"+(i+2)+".js")])vm.runInContext(read(file),context);
const c=context.window.SWIFT_MALAY_LESSONS;
const lessons=[...c.beginner.map(x=>({...x,difficulty:"beginner"})),...c.intermediate.map(x=>({...x,difficulty:"intermediate"})),...c.advanced.map(x=>({...x,difficulty:"advanced"}))];
const lessonIds=new Set(lessons.map(x=>x.id));
if(lessons.length!==72||Object.keys(map).length!==72)fail.push("Expected a complete 72-lesson Malay curriculum map.");
for(const l of lessons){
 const m=map[l.id];
 if(!m||m.topic_id!==l.topic_id||m.difficulty!==l.difficulty||(m.objectives||[]).length<2)fail.push(l.id+": curriculum map mismatch.");
}
const packs={en:json("content/quiz/questions.ms-en.u3-7.draft.json"),zh:json("content/quiz/questions.ms-zh.u3-7.draft.json")};
const old=json("content/quiz/questions.ms-en.draft.json");
for(const [lang,p] of Object.entries(packs)){
 const qs=p.questions||[],knowledge=qs.filter(q=>q.question_type==="knowledge"),fill=qs.filter(q=>q.question_type==="fill_blank");
 if(p.status!=="draft"||p.editorial_status!=="draft"||p.staging_release?.status!=="not_authorized"||p.staging_release?.production_release!==false)fail.push(lang+": release gate must remain closed.");
 if(p.learning_language_code!=="ms"||p.translation_language_code!==lang||qs.length!==114||knowledge.length!==72||fill.length!==42)fail[lang+": pack metadata or inventory count mismatch."];
 const counts=(items)=>["beginner","intermediate","advanced"].map(d=>items.filter(q=>q.difficulty===d).length).join("/");
 if(counts(knowledge)!=="24/24/24"||counts(fill)!=="18/12/12")fail[lang+": difficulty distribution mismatch."];
 const ids=new Set(),prompts=new Set(),answers=new Set();
 for(const q of qs){
  if(ids.has(q.question_id))fail.push(q.question_id+": duplicate ID.");ids.add(q.question_id);
  if(q.release_approved!==false||q.learning_language_code!=="ms"||q.translation_language_code!==lang||q.answer_language_code!=="ms")fail.push(q.question_id+": release or language metadata mismatch.");
  const m=map[q.source_lesson_id];
  if(!m||m.topic_id!==q.topic_id||m.difficulty!==q.difficulty||!(m.objectives||[]).some(o=>o.id===q.learning_objective_id))fail.push(q.question_id+": invalid lesson/topic/difficulty/objective mapping.");
  if(!q.prompt_learning?.trim()||!q.prompt_translation?.trim()||!q.explanation_learning?.trim()||!q.explanation_translation?.trim())fail.push(q.question_id+": missing prompt or explanation.");
  if(lang==="en"&&(hasHan(q.prompt_translation)||hasHan(q.explanation_translation)))fail.push(q.question_id+": English text contains Han characters.");
  if(lang==="zh"&&(!hasHan(q.prompt_translation)||!hasHan(q.explanation_translation)))fail.push(q.question_id+": Chinese translation is incomplete.");
  if(q.question_type==="knowledge"){
   if(!Array.isArray(q.options)||q.options.length!==4||!q.options.some(o=>o.id===q.correct_option_id)||q.prompt_learning.includes("{{blank}}"))fail.push(q.question_id+": invalid knowledge question structure.");
   else{
    const optionIds=q.options.map(o=>o.id),ms=q.options.map(o=>norm(o.learning_text)),tr=q.options.map(o=>norm(o.translation_text));
    if(new Set(optionIds).size!==4||new Set(ms).size!==4||new Set(tr).size!==4)fail.push(q.question_id+": answer choices are not unique.");
    for(const o of q.options){if(!o.learning_text?.trim()||!o.translation_text?.trim())fail.push(q.question_id+": missing option translation.");if(lang==="zh"&&!hasHan(o.translation_text))fail.push(q.question_id+": Chinese option translation missing.");if(lang==="en"&&hasHan(o.translation_text))fail.push(q.question_id+": English option translation contains Han.");}
   }
   const key=norm(q.prompt_learning);if(prompts.has(key))fail.push(q.question_id+": duplicate Malay prompt.");prompts.add(key);
  }else if(q.question_type==="fill_blank"){
   if(q.options!==null||q.correct_option_id!==null||!q.expected_answer?.trim()||!Array.isArray(q.accepted_alternatives)||q.accepted_alternatives.length>12||Array.from(q.expected_answer||"").length>128)fail.push(q.question_id+": invalid typed-answer structure.");
   if((q.prompt_learning.match(/\{\{blank\}\}/g)||[]).length!==1||(q.prompt_translation.match(/\{\{blank\}\}/g)||[]).length!==1)fail.push(q.question_id+": typed prompt must contain one blank.");
   if(q.difficulty==="beginner"&&!q.prompt_learning.startsWith("Tulis keseluruhan ayat bahasa Melayu:"))fail.push(q.question_id+": Beginner typed prompt must request a complete Malay sentence.");
   const key=norm(q.expected_answer);if(answers.has(key))fail.push(q.question_id+": duplicate typed expected answer.");answers.add(key);
  }else fail.push(q.question_id+": unsupported question type.");
 }
}
const zhById=new Map(packs.zh.questions.map(q=>[q.question_id,q]));
for(const q of packs.en.questions){
 const id=q.question_id.replace(/^quiz-ms-en-/,"quiz-ms-zh-").replace(/^u37-ms-en-/,"u37-ms-zh-");
 const z=zhById.get(id);
 if(!z){fail.push(q.question_id+": missing Chinese pair.");continue;}
 for(const key of ["source_lesson_id","topic_id","difficulty","question_type","prompt_learning","explanation_learning","learning_objective_id","answer_language_code","correct_option_id","expected_answer"])if(q[key]!==z[key])fail.push(q.question_id+": pair mismatch in "+key+".");
 if(JSON.stringify(q.accepted_alternatives||[])!==JSON.stringify(z.accepted_alternatives||[]))fail.push(q.question_id+": typed alternatives differ.");
 if(JSON.stringify(q.options?.map(o=>[o.id,o.learning_text])??null)!==JSON.stringify(z.options?.map(o=>[o.id,o.learning_text])??null))fail.push(q.question_id+": Malay options differ.");
}
const oldCovered=new Set(old.questions.map(q=>q.source_lesson_id));
const missing=[...lessonIds].filter(id=>!oldCovered.has(id));
const newKnowledge=new Set(packs.en.questions.filter(q=>q.question_type==="knowledge").map(q=>q.source_lesson_id));
if(missing.length!==36||newKnowledge.size!==36||missing.some(id=>!newKnowledge.has(id)))fail.push("New knowledge questions must cover the 36 lessons missing from the existing bank.");
for(const id of newKnowledge)if(packs.en.questions.filter(q=>q.question_type==="knowledge"&&q.source_lesson_id===id).length!==2)fail.push(id+": expected exactly two new knowledge questions.");
const extra=["ms-b-family-and-people","ms-b-food-and-drink","ms-b-hobbies-and-free-time","ms-b-home-and-household","ms-b-places-and-directions","ms-b-shopping-and-prices"];
const fillLessons=new Set(packs.en.questions.filter(q=>q.question_type==="fill_blank").map(q=>q.source_lesson_id));
if(fillLessons.size!==42||[...missing,...extra].some(id=>!fillLessons.has(id)))fail.push("Typed questions must cover the 36 new lessons and six additional Beginner lessons.");
const eligibleBeginner=packs.en.questions.filter(q=>q.question_type==="fill_blank"&&q.difficulty==="beginner"&&q.prompt_learning.startsWith("Tulis keseluruhan ayat bahasa Melayu:")).length;
if(eligibleBeginner!==18||eligibleBeginner+3<20)fail.push("Beginner full-sentence typed pool does not reach the 20-question runtime threshold.");
const oldIds=new Set([...old.questions,...json("content/quiz/questions.ms-zh.draft.json").questions].map(q=>q.question_id));
for(const q of [...packs.en.questions,...packs.zh.questions])if(oldIds.has(q.question_id))fail.push(q.question_id+": ID collides with the existing Malay knowledge pack.");
if(fail.length){console.error(fail.join("\n"));process.exit(1);}
const summary="U3.7 Malay Quiz validated: 72 lessons mapped; 114 draft questions per support pair (72 knowledge + 42 fill_blank); 228 question rows and 84 private typed-answer keys; 18 new Beginner full-sentence prompts bring the observed eligible pool to 21. No release approval is set.";
if(!process.argv.includes("--emit-sql")){console.log(summary);process.exit(0);}
const quote=v=>"'"+String(v).replace(/'/g,"''")+"'";
const questions=[...packs.en.questions,...packs.zh.questions];
const rows=questions.map(q=>{
 const options=q.options===null?"NULL::jsonb":quote(JSON.stringify(q.options))+"::jsonb";
 return "("+[quote(q.question_id),"1","'ms'",quote(q.translation_language_code),quote(q.source_lesson_id),quote(q.topic_id),quote(q.difficulty),quote(q.prompt_learning),quote(q.prompt_translation),"NULL",options,q.correct_option_id?quote(q.correct_option_id):"NULL",quote(q.explanation_learning),quote(q.explanation_translation),"NULL","'draft'",quote(q.question_type),"'ms'",quote(q.learning_objective_id),"NULL"].join(", ")+")";
});
const typed=questions.filter(q=>q.question_type==="fill_blank");
const keyRows=typed.map(q=>"("+[quote(q.question_id),"1","'ms'",quote(q.expected_answer),q.accepted_alternatives.length?"ARRAY["+q.accepted_alternatives.map(quote).join(", ")+"]::text[]":"ARRAY[]::text[]"].join(", ")+")");
const ids=questions.map(q=>quote(q.question_id)).join(", ");
const keyIds=typed.map(q=>quote(q.question_id)).join(", ");
const sql=[
 "-- U3.7 Malay Quiz expansion: draft-only question records and private typed-answer keys.",
 "-- This migration does not approve content. Do not apply to Staging or Production without explicit owner authorization.",
 "begin;",
 "insert into private.quiz_question_bank (question_id,revision,learning_language_code,translation_language_code,source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,prompt_pinyin,options,correct_option_id,explanation_learning,explanation_translation,explanation_pinyin,status,question_type,answer_language_code,learning_objective_id,approved_at)",
 "values",
 rows.join(",\n"),
 "on conflict (question_id,revision) do nothing;",
 "insert into private.quiz_typed_answer_keys (question_id,revision,answer_language_code,expected_answer,accepted_alternatives)",
 "values",
 keyRows.join(",\n"),
 "on conflict (question_id,revision) do nothing;",
 "do $$ declare v_questions integer; v_keys integer; v_non_draft integer; begin",
 "select count(*) into v_questions from private.quiz_question_bank where question_id in ("+ids+") and revision=1;",
 "if v_questions<>228 then raise exception 'Expected 228 U3.7 Malay draft questions, found %',v_questions; end if;",
 "select count(*) into v_non_draft from private.quiz_question_bank where question_id in ("+ids+") and revision=1 and (status<>'draft' or approved_at is not null);",
 "if v_non_draft<>0 then raise exception 'U3.7 Malay questions must remain draft-only'; end if;",
 "select count(*) into v_keys from private.quiz_typed_answer_keys where question_id in ("+keyIds+") and revision=1 and answer_language_code='ms';",
 "if v_keys<>84 then raise exception 'Expected 84 private typed-answer keys, found %',v_keys; end if;",
 "end; $$;",
 "commit;"
].join(String.fromCharCode(10));
console.log(sql);
