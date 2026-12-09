import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../..");
const bank=JSON.parse(fs.readFileSync(path.join(root,"content/quiz/questions.zh-en.draft.json"),"utf8"));
const map=JSON.parse(fs.readFileSync(path.join(root,"content/quiz/curriculum-map.zh.json"),"utf8"));
const normalize=s=>String(s??"").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu,"");
const newLessons=Object.entries(map.lessons).filter(([,lesson])=>lesson.objectives?.some(o=>o.id==="pinyin-recognition"));

test("U3.5 Chinese Quiz covers the complete 72-lesson curriculum",()=>{
 assert.equal(bank.status,"draft");
 assert.equal(bank.questions.length,585);
 assert.equal(Object.keys(map.lessons).length,72);
 const levels={beginner:0,intermediate:0,advanced:0};
 for(const lesson of Object.values(map.lessons))levels[lesson.difficulty]++;
 assert.deepEqual(levels,{beginner:24,intermediate:24,advanced:24});
});

test("the 440 U3.5 questions cover all 55 newly added lessons",()=>{
 assert.equal(newLessons.length,55);
 for(const [lessonId] of newLessons){
  const rows=bank.questions.filter(q=>q.source_lesson_id===lessonId);
  assert.equal(rows.length,8,lessonId);
  assert.equal(rows.filter(q=>q.learning_objective_id==="pinyin-recognition"&&q.question_type==="knowledge").length,4,lessonId);
  assert.equal(rows.filter(q=>q.learning_objective_id==="vocabulary-translation"&&q.question_type==="chinese_translation").length,2,lessonId);
  assert.equal(rows.filter(q=>q.learning_objective_id==="sentence-translation"&&q.question_type==="chinese_translation").length,2,lessonId);
  for(const q of rows){
   assert.equal(q.contentStatus,"approved",q.question_id);
   assert.equal(q.reviewBasis,"ai_assisted_owner_approved_for_live_review",q.question_id);
   assert.ok(q.provenance?.trim(),q.question_id);
   assert.notEqual(q.release_approved,true,q.question_id);
  }
 }
});

test("question IDs, prompts, options and answer keys are unique and complete",()=>{
 const ids=new Set(),prompts=new Set();
 for(const q of bank.questions){
  assert.ok(q.question_id&&!ids.has(q.question_id),q.question_id);ids.add(q.question_id);
  const prompt=normalize(q.prompt_learning);
  assert.ok(prompt&&!prompts.has(prompt),q.question_id);prompts.add(prompt);
  assert.equal(q.options.length,4,q.question_id);
  const labels=q.options.map(o=>normalize(q.question_type==="chinese_translation"?o.translation_text:o.learning_text));
  assert.equal(new Set(labels).size,4,q.question_id);
  assert.ok(q.options.some(o=>o.id===q.correct_option_id),q.question_id);
  for(const option of q.options){
   assert.ok(option.learning_text?.trim(),q.question_id);
   assert.ok(option.translation_text?.trim(),q.question_id);
   assert.ok(option.pinyin===null||typeof option.pinyin==="string",q.question_id);
  }
 }
});

test("Chinese–Chinese Pinyin questions keep Chinese prompts and do not expose the target reading",()=>{
 const rows=bank.questions.filter(q=>q.learning_objective_id==="pinyin-recognition");
 assert.equal(rows.length,220);
 for(const q of rows){
  assert.match(q.prompt_learning,/^[\u3400-\u9fff“”？，。；：、\s]+$/u,q.question_id);
  assert.equal(q.prompt_pinyin,null,q.question_id);
  assert.ok(q.options.every(o=>/^[a-züǖǘǚǜāáǎàēéěèīíǐìōóǒòūúǔùńň]+(?:\s+[a-züǖǘǚǜāáǎàēéěèīíǐìōóǒòūúǔùńň]+)*$/iu.test(o.learning_text)),q.question_id);
 }
});

test("English-to-Chinese items use empty prompt Pinyin and provide Pinyin on all answers",()=>{
 const rows=bank.questions.filter(q=>q.question_type==="chinese_translation");
 assert.equal(rows.length,237);
 for(const q of rows){
  assert.equal(q.prompt_pinyin,"",q.question_id);
  assert.ok(q.options.every(o=>o.pinyin?.trim()),q.question_id);
 }
});

test("Chinese–Chinese and Chinese–English content modes remain distinguishable",()=>{
 const knowledge=bank.questions.filter(q=>q.question_type==="knowledge");
 const englishTranslation=bank.questions.filter(q=>q.question_type==="chinese_translation");
 assert.equal(knowledge.length,348);
 assert.equal(englishTranslation.length,237);
 assert.ok(knowledge.every(q=>q.answer_language_code==="zh"));
 assert.ok(englishTranslation.every(q=>q.answer_language_code==="zh"&&q.prompt_pinyin===""));
 assert.ok(knowledge.some(q=>q.learning_objective_id==="pinyin-recognition"));
 assert.ok(englishTranslation.some(q=>q.learning_objective_id==="vocabulary-translation"));
 assert.ok(englishTranslation.some(q=>q.learning_objective_id==="sentence-translation"));
});

test("legacy Chinese-to-Malay fill-blank source is traced without changing its release state",()=>{
 const migration=fs.readFileSync(path.join(root,"supabase/migrations/20261129111915_swiftdictionary_update_3_1_quiz_typing_alternate_translation_content.sql"),"utf8");
 const ids=[...migration.matchAll(/\('(u31-zh-(?:beg|int|adv)-ms-\d{3})',1,'zh','ms'/g)].map(m=>m[1]);
 assert.equal(ids.length,60);
 assert.equal(new Set(ids).size,60);
 const counts={beginner:0,intermediate:0,advanced:0};
 for(const id of ids){const level=id.includes("-beg-")?"beginner":id.includes("-int-")?"intermediate":"advanced";counts[level]++;}
 assert.deepEqual(counts,{beginner:20,intermediate:20,advanced:20});
 const approvedBlocks=[...migration.matchAll(/update private\.quiz_question_bank set status='approved'[\s\S]*?and revision=1 and question_type='fill_blank';/g)].map(m=>m[0]).join("\n");
 for(const id of ids){const level=id.includes("-beg-")?"beginner":id.includes("-int-")?"intermediate":"advanced";counts[level]++;}
 assert.deepEqual(counts,{beginner:20,intermediate:20,advanced:20});
 const approvedBlocks=[...migration.matchAll(/update private\\.quiz_question_bank set status='approved'[\\s\\S]*?and revision=1 and question_type='fill_blank';/g)].map(m=>m[0]).join("\\n");
 for(const id of ids)assert.ok(approvedBlocks.includes(id),id+" is not approved in the source migration");
});
