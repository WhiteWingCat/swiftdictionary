import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../..");
const read=relative=>JSON.parse(fs.readFileSync(path.join(root,relative),"utf8"));
const curriculum=read("content/quiz/curriculum-map.en.json");
const enEn=read("content/quiz/questions.en-en.u3-6.draft.json");
const enMs=read("content/quiz/questions.en-ms.u3-6.draft.json");

test("U3.6 Quiz curriculum maps all 72 permanent English lessons",()=>{
 assert.equal(Object.keys(curriculum).length,72);
 for(const [id,lesson] of Object.entries(curriculum)){
  assert.ok(["beginner","intermediate","advanced"].includes(lesson.difficulty),id);
  assert.ok(lesson.topic_id,id);
  assert.ok(lesson.objectives?.length,id);
  assert.ok(lesson.objectives.every(x=>x.id&&x.outcome),id);
 }
});

test("English-English expanded draft adds a substantial balanced MCQ bank",()=>{
 assert.equal(enEn.status,"draft");
 assert.equal(enEn.learning_language_code,"en");
 assert.equal(enEn.translation_language_code,"en");
 assert.equal(enEn.questions.length,128);
 assert.deepEqual(enEn.questions.reduce((a,q)=>(a[q.question_type]=(a[q.question_type]||0)+1,a),{}),{knowledge:68,word_definition:60});
 assert.ok(enEn.questions.every(q=>q.options.length===4&&q.answer_language_code!=="ms"));
});

test("English-Malay expanded draft adds lesson-aligned English-answer and Malay translation records",()=>{
 assert.equal(enMs.status,"draft");
 assert.equal(enMs.learning_language_code,"en");
 assert.equal(enMs.translation_language_code,"ms");
 assert.equal(enMs.questions.length,134);
 assert.deepEqual(enMs.questions.reduce((a,q)=>(a[q.question_type]=(a[q.question_type]||0)+1,a),{}),{knowledge:78,word_definition:56});
 assert.ok(enMs.questions.every(q=>q.answer_language_code!=="ms"));
 const finalSix=enMs.questions.filter(q=>q.question_id.startsWith("u36-en-ms-t-"));
 assert.equal(finalSix.length,6);
 assert.ok(finalSix.every(q=>q.question_type==="knowledge"&&q.answer_language_code==="en"));
 assert.ok(finalSix.every(q=>q.options.length===4&&new Set(q.options.map(o=>o.learning_text)).size===4));
});

test("All expanded draft questions are aligned to a mapped lesson and objective",()=>{
 for(const pack of [enEn,enMs])for(const q of pack.questions){
  const lesson=curriculum[q.source_lesson_id];
  assert.ok(lesson,q.question_id);
  assert.equal(q.difficulty,lesson.difficulty,q.question_id);
  assert.ok(lesson.objectives.some(o=>o.id===q.learning_objective_id),q.question_id);
 }
});
