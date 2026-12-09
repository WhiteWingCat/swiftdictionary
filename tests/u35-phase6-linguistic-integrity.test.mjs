import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const zhEn=JSON.parse(fs.readFileSync("content/quiz/questions.zh-en.draft.json","utf8"));
const zhMs=JSON.parse(fs.readFileSync("content/quiz/questions.zh-ms.draft.json","utf8"));
const lessonSource=fs.readFileSync("data/chinese-lessons.js","utf8");
const msLessonSource=fs.readFileSync("data/languages/malay-lesson-translations.js","utf8");
const norm=value=>String(value??"").normalize("NFKC").replace(/[\\s\\p{P}\\p{S}]+/gu,"").toLocaleLowerCase();

test("Chinese Quiz English and Malay banks both retain complete 585-question draft inventories",()=>{
  assert.equal(zhEn.status,"draft");
  assert.equal(zhMs.status,"draft");
  assert.equal(zhEn.learning_language_code,"zh");
  assert.equal(zhMs.learning_language_code,"zh");
  assert.equal(zhEn.questions.length,585);
  assert.equal(zhMs.questions.length,585);
  assert.equal(zhMs.translation_language_code,"ms");
});

test("Malay Chinese-course Quiz prompts, explanations and answer language are populated",()=>{
  for(const q of zhMs.questions){
    assert.ok(q.question_id && q.source_lesson_id);
    assert.equal(q.answer_language_code,"zh");
    assert.ok(String(q.prompt_learning||"").trim(),q.question_id+" missing Chinese prompt");
    assert.ok(String(q.prompt_translation||"").trim(),q.question_id+" missing Malay prompt");
    assert.ok(String(q.explanation_learning||"").trim(),q.question_id+" missing Chinese explanation");
    assert.ok(String(q.explanation_translation||"").trim(),q.question_id+" missing Malay explanation");
    if(q.question_type==="fill_blank"){
      assert.ok(Array.isArray(q.accepted_answers)&&q.accepted_answers.length>0,q.question_id+" missing accepted answer");
    } else {
      assert.ok(Array.isArray(q.options)&&q.options.length===4,q.question_id+" must have four options");
    }
  }
});

test("Chinese Quiz banks have no duplicate IDs or repeated Chinese prompts within each language pack",()=>{
  for(const [label,pack] of [["zh-en",zhEn],["zh-ms",zhMs]]){
    const ids=new Set(),prompts=new Map();
    for(const q of pack.questions){
      assert.ok(!ids.has(q.question_id),label+" duplicate ID: "+q.question_id);
      ids.add(q.question_id);
      const prompt=norm(q.prompt_learning);
      assert.ok(prompt.length>0,label+" empty prompt: "+q.question_id);
      const previous=prompts.get(prompt);
      assert.ok(!previous,label+" repeated prompt: "+previous+" / "+q.question_id);
      prompts.set(prompt,q.question_id);
    }
  }
});

test("Malay lesson translation map includes the full 72-lesson Chinese curriculum",()=>{
  const lessonIds=[...lessonSource.matchAll(/"id"\\s*:\\s*"(zh-[^"]+)"/g)].map(m=>m[1]);
  const uniqueIds=[...new Set(lessonIds)];
  assert.equal(uniqueIds.length,72,"Chinese lesson source should contain 72 unique IDs");
  for(const id of uniqueIds){
    assert.match(msLessonSource,new RegExp('"' + id + '"\\s*:'),"Missing Malay lesson translation: "+id);
  }
});
