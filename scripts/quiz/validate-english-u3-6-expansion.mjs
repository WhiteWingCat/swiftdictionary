import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { normaliseComparableText } from "../content/validation-core.mjs";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../..");
const map=JSON.parse(fs.readFileSync(path.join(root,"content/quiz/curriculum-map.en.json"),"utf8"));
const packs=[
  {file:"content/quiz/questions.en-en.u3-6.draft.json",translation:"en",types:["knowledge","word_definition"]},
  {file:"content/quiz/questions.en-ms.u3-6.draft.json",translation:"ms",types:["knowledge","word_definition","malay_translation"]}
];
const errors=[];
const summaries=[];
for(const spec of packs){
  const pack=JSON.parse(fs.readFileSync(path.join(root,spec.file),"utf8"));
  if(pack.schema_version!==1||pack.status!=="draft")errors.push(spec.file+": pack must remain schema v1 draft");
  if(pack.learning_language_code!=="en"||pack.translation_language_code!==spec.translation)errors.push(spec.file+": invalid language pair");
  if(!Array.isArray(pack.questions)||!pack.questions.length)errors.push(spec.file+": questions must be a non-empty array");
  const ids=new Set(),prompts=new Set(),counts={beginner:0,intermediate:0,advanced:0},types={};
  for(const [index,q] of (pack.questions||[]).entries()){
    const at=spec.file+" questions["+index+"]";
    if(typeof q.question_id!=="string"||!q.question_id.trim())errors.push(at+": missing question_id");
    if(ids.has(q.question_id))errors.push(at+": duplicate question_id "+q.question_id);
    ids.add(q.question_id);
    const lesson=map[q.source_lesson_id];
    if(!lesson)errors.push(at+": source lesson is not in the 72-lesson English curriculum");
    else{
      if(q.difficulty!==lesson.difficulty)errors.push(at+": difficulty does not match source lesson");
      if(q.topic_id&&q.topic_id!==lesson.topic_id)errors.push(at+": topic_id does not match source lesson");
      if(!lesson.objectives?.some(o=>o.id===q.learning_objective_id))errors.push(at+": invalid learning_objective_id");
      counts[lesson.difficulty]++;
    }
    const type=q.question_type;
    if(!spec.types.includes(type))errors.push(at+": unsupported question_type "+type);
    types[type]=(types[type]||0)+1;
    for(const key of ["prompt_learning","prompt_translation","explanation_learning","explanation_translation"]){
      if(typeof q[key]!=="string"||!q[key].trim())errors.push(at+": "+key+" must be non-empty");
    }
    const prompt=normaliseComparableText(q.prompt_learning||"","en");
    if(prompt&&prompts.has(prompt))errors.push(at+": duplicate normalized learning prompt");
    prompts.add(prompt);
    if(type==="malay_translation"){
      if(spec.translation!=="ms"||q.answer_language_code!=="ms")errors.push(at+": Malay translation items must answer in Malay");
    }else if(q.answer_language_code&&q.answer_language_code!=="en")errors.push(at+": English-answer items must set answer_language_code=en");
    if(!Array.isArray(q.options)||q.options.length!==4)errors.push(at+": exactly four options are required");
    else{
      const optionIds=new Set(),learning=new Set(),translation=new Set();
      for(const [oi,o] of q.options.entries()){
        if(typeof o.id!=="string"||!o.id.trim()||optionIds.has(o.id))errors.push(at+": invalid or duplicate option id at "+oi);
        optionIds.add(o.id);
        if(typeof o.learning_text!=="string"||!o.learning_text.trim())errors.push(at+": option "+oi+" needs learning_text");
        if(typeof o.translation_text!=="string"||!o.translation_text.trim())errors.push(at+": option "+oi+" needs translation_text");
        learning.add(normaliseComparableText(o.learning_text||"","en"));
        translation.add(normaliseComparableText(o.translation_text||"",spec.translation));
      }
      if(learning.size!==4)errors.push(at+": learning_text options must be distinct");
      if(translation.size!==4)errors.push(at+": translation_text options must be distinct");
      if(!optionIds.has(q.correct_option_id))errors.push(at+": correct_option_id must identify one option");
      if(type==="malay_translation"&&q.options.some(o=>o.learning_text===o.translation_text))errors.push(at+": translation-answer choices must show Malay answer text distinct from the English gloss");
    }
    if(q.release_approved===true)errors.push(at+": U3.6 expansion drafts must not be release-approved");
  }
  if(!counts.beginner||!counts.intermediate||!counts.advanced)errors.push(spec.file+": all three difficulty levels need initial coverage");
  for(const type of spec.types)if(!types[type])errors.push(spec.file+": missing required question type "+type);
  summaries.push({file:spec.file,questions:pack.questions.length,difficulty:counts,types});
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log("U3.6 English Quiz draft validation passed:",JSON.stringify(summaries));
