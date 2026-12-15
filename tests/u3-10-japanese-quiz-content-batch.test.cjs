const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const sql=fs.readFileSync(path.resolve(__dirname,"../supabase/migrations/20261215170000_u310_japanese_quiz_translation_batch_01.sql"),"utf8");

test("Quiz Japanese batch 01 translates only existing source questions for all three courses",()=>{
  const ids=[...sql.matchAll(/^\('([^']+)',\d+,'ja',1,/gm)].map(m=>m[1]);
  assert.equal(ids.length,24);
  assert.equal(new Set(ids).size,24);
  assert.equal(ids.filter(id=>id.startsWith("u31-en-")||/^quiz-(advanced|beginner|intermediate)/.test(id)).length,9);
  assert.equal(ids.filter(id=>id.startsWith("zh-en-")||id.startsWith("u31-zh-")).length,9);
  assert.equal(ids.filter(id=>id.startsWith("u31-ms-")||id.startsWith("quiz-ms-en-")).length,6);
  assert.ok(ids.includes("zh-en-extra-01"));
});

test("Every translated multiple-choice question preserves the original four option IDs",()=>{
  const arrays=[...sql.matchAll(/'(\[\{.*?\}\])'::jsonb/g)].map(m=>JSON.parse(m[1]));
  assert.equal(arrays.length,15);
  for(const options of arrays){
    assert.equal(options.length,4);
    const ids=options.map(o=>o.id).sort();
    assert.ok(
      JSON.stringify(ids)===JSON.stringify(["a","b","c","d"]) ||
      JSON.stringify(ids)===JSON.stringify(["o1","o2","o3","o4"])
    );
    assert.ok(options.every(o=>typeof o.text==="string"&&o.text.length>0));
  }
});

test("All Quiz overlays are AI-generated and structurally QA-passed without storing answer keys",()=>{
  assert.equal((sql.match(/'approved','passed','ai_generated','u3\.10-ja-1'/g)||[]).length,24);
  for(const forbidden of ["correct_option_id","typed_expected_answer","accepted_answers","answer_language_code"])
    assert.doesNotMatch(sql,new RegExp("\\b"+forbidden+"\\b","i"));
});

test("Quiz answer language remains source-course language and fill-blank prompts retain their gaps",()=>{
  assert.ok(sql.includes("{{blank}}"));
  assert.doesNotMatch(sql,/learning_language_code\s*=\s*'ja'/i);
});
