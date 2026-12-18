const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const sql=fs.readFileSync(path.resolve(__dirname,"../supabase/migrations/20261215300000_u310_japanese_quiz_translation_batch_05.sql"),"utf8");
const ids=[...sql.matchAll(/^\('([^']+)',\d+,'ja',1,/gm)].map(m=>m[1]);

test("Quiz Japanese batch 05 adds 57 distinct approved source questions",()=>{
  assert.equal(ids.length,57);
  assert.equal(new Set(ids).size,57);
  assert.equal(ids.filter(id=>/^quiz-(advanced|beginner|intermediate)-/.test(id)).length,21);
  assert.equal(ids.filter(id=>id.startsWith("zh-en-")).length,18);
  assert.equal(ids.filter(id=>id.startsWith("quiz-ms-en-")).length,18);
});

test("English knowledge coverage spans three source topics at each difficulty",()=>{
  for(const id of ["quiz-advanced-005","quiz-advanced-006","quiz-advanced-011","quiz-advanced-012","quiz-advanced-031","quiz-advanced-032",
    "quiz-beginner-021","quiz-beginner-022","quiz-beginner-023","quiz-beginner-024","quiz-beginner-009","quiz-beginner-010",
    "quiz-intermediate-005","quiz-intermediate-006","quiz-intermediate-011","quiz-intermediate-012","quiz-intermediate-016","quiz-intermediate-017"])
    assert.ok(ids.includes(id),id);
});

test("English Quiz has one Japanese overlay for each Chinese-answer support difficulty",()=>{
  for(const id of ["quiz-beginner-zh-001","quiz-intermediate-zh-001","quiz-advanced-zh-001"])
    assert.ok(ids.includes(id),id);
});

test("All 57 option arrays preserve four stable source option IDs",()=>{
  const arrays=[...sql.matchAll(/'(\[\{.*?\}\])'::jsonb/g)].map(m=>JSON.parse(m[1]));
  assert.equal(arrays.length,57);
  for(const options of arrays){
    assert.equal(options.length,4);
    const optionIds=options.map(o=>o.id).sort();
    assert.ok(["a,b,c,d","o1,o2,o3,o4"].includes(optionIds.join(",")));
    assert.ok(options.every(o=>typeof o.text==="string"&&o.text.trim().length>0));
  }
});

test("Batch 05 contains Japanese explanations and automated QA provenance without answer keys",()=>{
  assert.equal((sql.match(/'approved','passed','ai_generated','u3\.10-ja-1'/g)||[]).length,57);
  assert.match(sql,/lùn diǎn/);
  assert.match(sql,/membaca/);
  assert.match(sql,/研究結果/);
  assert.doesNotMatch(sql,/correct_option_id|expected_boolean|accepted_answers|answer_language_code/i);
});
