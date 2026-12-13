import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../..");
const files=[
  ["content/quiz/questions.ms-en.u3-7.draft.json","en"],
  ["content/quiz/questions.ms-zh.u3-7.draft.json","zh"]
];
const curriculum=JSON.parse(fs.readFileSync(path.join(root,"content/quiz/curriculum-map.ms.json"),"utf8"));
const errors=[];
const packs=[];
const hasHan=value=>/[\u4e00-\u9fff]/u.test(String(value||""));
const normalize=value=>String(value||"").normalize("NFKC").toLocaleLowerCase("ms").replace(/[^\p{L}\p{N}]+/gu," ").trim();

for(const [relative,target] of files){
  const pack=JSON.parse(fs.readFileSync(path.join(root,relative),"utf8"));
  packs.push(pack);
  if(pack.schema_version!==1||!String(pack.content_pack||"").startsWith("swift-quiz-ms-"+target+"-")||pack.status!=="draft"||pack.editorial_status!=="draft")errors.push(relative+": pack must remain a schema-v1 editorial draft");
  if(pack.learning_language_code!=="ms"||pack.translation_language_code!==target)errors.push(relative+": incorrect language pair");
  if(pack.translation_status!=="machine_assisted_draft")errors.push(relative+": translations must remain draft pending review");
  if(pack.staging_release?.status!=="not_authorized"||pack.staging_release?.production_release!==false)errors.push(relative+": staging and production release must remain unauthorized");
  if(!Array.isArray(pack.questions)||pack.questions.length!==144)errors.push(relative+": expected exactly 144 questions in the completed 72-lesson draft batch");
  const ids=new Set(),prompts=new Set(),lessons=new Set();
  for(const [i,q] of (pack.questions||[]).entries()){
    const at=relative+" questions["+i+"]";
    for(const key of ["question_id","source_lesson_id","topic_id","difficulty","question_type","answer_language_code","prompt_learning","prompt_translation","explanation_learning","explanation_translation","learning_objective_id"])if(typeof q[key]!=="string"||!q[key].trim())errors.push(at+": missing "+key);
    if(ids.has(q.question_id))errors.push(at+": duplicate question ID "+q.question_id);
    ids.add(q.question_id);
    lessons.add(q.source_lesson_id);
    if(q.learning_language_code!=="ms"||q.translation_language_code!==target||q.answer_language_code!=="ms")errors.push(at+": inconsistent language metadata");
    if(!["beginner","intermediate","advanced"].includes(q.difficulty))errors.push(at+": invalid difficulty");
    if(!["knowledge","fill_blank"].includes(q.question_type))errors.push(at+": unsupported question type");
    if(q.release_approved!==false)errors.push(at+": draft question must not be release approved");
    if(hasHan(q.prompt_learning)||hasHan(q.explanation_learning))errors.push(at+": Malay learning text contains Han characters");
    if(target==="en"&&(hasHan(q.prompt_translation)||hasHan(q.explanation_translation)))errors.push(at+": English translation contains Han characters");
    if(target==="zh"&&(!hasHan(q.prompt_translation)||!hasHan(q.explanation_translation)))errors.push(at+": Chinese translation is missing Han characters");
    const lesson=curriculum[q.source_lesson_id];
    if(!lesson)errors.push(at+": unmapped source lesson "+q.source_lesson_id);
    else{
      if(lesson.topic_id!==q.topic_id||lesson.difficulty!==q.difficulty)errors.push(at+": lesson topic/difficulty mismatch");
      if(!lesson.objectives?.some(o=>o.id===q.learning_objective_id))errors.push(at+": objective not mapped to source lesson");
    }
    const prompt=normalize(q.prompt_learning+" "+q.prompt_translation);
    if(prompts.has(prompt))errors.push(at+": duplicate Malay learning prompt");
    prompts.add(prompt);
    if(q.question_type==="knowledge"){
      if(!Array.isArray(q.options)||q.options.length!==4)errors.push(at+": knowledge item requires four options");
      else{
        const ids=q.options.map(o=>o.id),ms=q.options.map(o=>normalize(o.learning_text)),tr=q.options.map(o=>normalize(o.translation_text));
        if(new Set(ids).size!==4||!ids.includes(q.correct_option_id))errors.push(at+": invalid option IDs or correct option");
        if(new Set(ms).size!==4||ms.some(x=>!x))errors.push(at+": Malay options must be distinct and complete");
        if(new Set(tr).size!==4||tr.some(x=>!x))errors.push(at+": translated options must be distinct and complete");
        for(const [oi,o] of q.options.entries()){
          if(hasHan(o.learning_text))errors.push(at+" option "+oi+": learning option is not Malay");
          if(target==="zh"&&!hasHan(o.translation_text))errors.push(at+" option "+oi+": Chinese option lacks Han characters");
          if(target==="en"&&hasHan(o.translation_text))errors.push(at+" option "+oi+": English option contains Han characters");
        }
      }
      if(q.expected_answer!=null||q.accepted_alternatives!=null)errors.push(at+": knowledge item contains fill-blank answer fields");
    }else{
      if(typeof q.expected_answer!=="string"||!q.expected_answer.trim())errors.push(at+": fill_blank requires expected_answer");
      if(!Array.isArray(q.accepted_alternatives)||!q.accepted_alternatives.length)errors.push(at+": fill_blank requires accepted_alternatives");
      if(q.options!=null||q.correct_option_id!=null)errors.push(at+": fill_blank contains multiple-choice fields");
      if(q.expected_answer&&hasHan(q.expected_answer))errors.push(at+": expected answer must be Malay");
      if(q.prompt_learning.includes(q.expected_answer))errors.push(at+": expected answer is exposed in Malay prompt");
    }
  }
  if(lessons.size!==72||Object.keys(curriculum).some(id=>!lessons.has(id)))errors.push(relative+": all 72 mapped lessons must have Quiz coverage");
  console.log(relative+": "+pack.questions.length+" draft questions across "+lessons.size+" lessons; "+JSON.stringify(pack.questions.reduce((a,q)=>(a[q.difficulty+"/"+q.question_type]=(a[q.difficulty+"/"+q.question_type]||0)+1,a),{})));
}
if(packs.length===2){
  const suffix=q=>q.question_id.replace("quiz-ms-en-","").replace("quiz-ms-zh-","").replace("u37-ms-en-","").replace("u37-ms-zh-","");
  const byId=new Map(packs[0].questions.map(q=>[suffix(q),q]));
  for(const q of packs[1].questions){
    const source=byId.get(suffix(q));
    if(!source){errors.push(q.question_id+": matching English-support question is missing");continue;}
    for(const key of ["source_lesson_id","topic_id","difficulty","question_type","prompt_learning","explanation_learning","learning_objective_id","correct_option_id","expected_answer"])if(q[key]!==source[key])errors.push(q.question_id+": Malay content differs across language pairs for "+key);
    if(JSON.stringify(q.options?.map(o=>o.learning_text))!==JSON.stringify(source.options?.map(o=>o.learning_text)))errors.push(q.question_id+": Malay options differ across support-language packs");
    if(JSON.stringify(q.accepted_alternatives)!==JSON.stringify(source.accepted_alternatives))errors.push(q.question_id+": accepted answers differ across support-language packs");
  }
}
if(errors.length){console.error(errors.join(String.fromCharCode(10)));process.exit(1);}
console.log("Malay U3.7 Quiz draft validation passed. Human language/answer review and explicit release approval remain required.");
