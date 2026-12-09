import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../..");
const pack=JSON.parse(fs.readFileSync(path.join(root,"content/quiz/questions.zh-ms.draft.json"),"utf8"));
const map=JSON.parse(fs.readFileSync(path.join(root,"content/quiz/curriculum-map.zh.json"),"utf8"));

test("Chinese Quiz Malay pack is a separate zh-ms draft with unique IDs",()=>{
  assert.equal(pack.learning_language_code,"zh");
  assert.equal(pack.translation_language_code,"ms");
  assert.equal(pack.status,"draft");
  assert.equal(pack.questions.length,585);
  assert.equal(new Set(pack.questions.map(q=>q.question_id)).size,585);
  assert.ok(pack.questions.every(q=>q.question_id.startsWith("zh-ms-")));
});

test("Malay Quiz pack meets the existing standard-session source minima",()=>{
  const counts={beginner:0,intermediate:0,advanced:0};
  const translation={beginner:0,intermediate:0,advanced:0};
  for(const q of pack.questions){
    const d=map.lessons[q.source_lesson_id].difficulty;
    if(q.question_type==="chinese_translation")translation[d]++;
    else counts[d]++;
  }
  assert.ok(counts.beginner>=30);
  assert.ok(counts.intermediate>=24);
  assert.ok(counts.advanced>=32);
  for(const d of Object.keys(translation))assert.ok(translation[d]>=3);
});

test("all questions retain four keyed options and Malay support fields",()=>{
  for(const q of pack.questions){
    assert.equal(q.options.length,4);
    assert.equal(new Set(q.options.map(o=>o.id)).size,4);
    assert.ok(q.options.some(o=>o.id===q.correct_option_id));
    assert.ok(q.prompt_learning.trim());
    assert.ok(q.prompt_translation.trim());
    assert.ok(q.explanation_translation.trim());
    assert.equal(q.contentStatus,"approved");
    assert.equal(q.reviewBasis,"ai_assisted_owner_approved_for_live_review");
  }
});

test("the pack explicitly covers all 72 Chinese lessons including the 55 Phase 4 expansion lessons",()=>{
  const ids=new Set(pack.questions.map(q=>q.source_lesson_id));
  assert.equal(ids.size,72);
  assert.match(pack.description,/440 Phase 4 additions across all 55 new lessons/);
});

test("all 55 expanded lessons have the expected Malay Quiz question coverage",()=>{
  const counts=new Map();
  for(const q of pack.questions){
    if(!q.source_lesson_id.startsWith("zh-"))continue;
    const v=counts.get(q.source_lesson_id)||{pinyin:0,vocabulary:0,sentence:0};
    if(q.learning_objective_id==="pinyin-recognition")v.pinyin++;
    if(q.learning_objective_id==="vocabulary-translation")v.vocabulary++;
    if(q.learning_objective_id==="sentence-translation")v.sentence++;
    counts.set(q.source_lesson_id,v);
  }
  const expanded=[...counts.values()].filter(v=>v.pinyin||v.vocabulary||v.sentence);
  assert.equal(expanded.length,55);
  for(const v of expanded){assert.ok(v.pinyin>=4);assert.ok(v.vocabulary>=2);assert.ok(v.sentence>=2);}
});

test("Malay draft SQL export matches the canonical quiz table column order and remains draft-only",()=>{
  const result=spawnSync(process.execPath,[path.join(root,"scripts/quiz/validate-chinese-malay-question-bank.mjs"),"--emit-sql"],{encoding:"utf8"});
  assert.equal(result.status,0,result.stderr);
  assert.match(result.stdout,/insert into private\.quiz_question_bank \(\s*question_id,revision,learning_language_code,translation_language_code,\s*source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,\s*options,correct_option_id,explanation_learning,explanation_translation,\s*status,question_type,answer_language_code,learning_objective_id,\s*prompt_pinyin,explanation_pinyin,approved_at\s*\) values/s);
  assert.match(result.stdout,/on conflict\(question_id,revision\) do update set/);
  assert.match(result.stdout,/status='draft'/);
  assert.match(result.stdout,/approved_at=null/);
  assert.doesNotMatch(result.stdout,/'null'/);
});
