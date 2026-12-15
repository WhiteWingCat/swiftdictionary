const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const sql=fs.readFileSync(path.resolve(__dirname,"../supabase/migrations/20261215320000_u310_japanese_quiz_translation_batch_07.sql"),"utf8");
const ids=sql.split("\n").filter(line=>line.startsWith("('")).map(line=>line.slice(2,line.indexOf("',")));

test("Quiz Japanese batch 07 adds 54 distinct approved knowledge overlays",()=>{
  assert.equal(ids.length,54);
  assert.equal(new Set(ids).size,54);
  assert.equal(ids.filter(id=>/^quiz-(advanced|beginner|intermediate)-/.test(id)).length,18);
  assert.equal(ids.filter(id=>id.startsWith("zh-en-")).length,18);
  assert.equal(ids.filter(id=>id.startsWith("quiz-ms-en-")).length,18);
  for(const prefix of ["quiz-advanced-","quiz-beginner-","quiz-intermediate-","zh-en-a-","zh-en-b-","zh-en-i-"])
    assert.equal(ids.filter(id=>id.startsWith(prefix)).length,6);
});

test("Batch 07 preserves the source language in options and provides Japanese guidance",()=>{
  assert.equal((sql.split("'approved','passed','ai_generated','u3.10-ja-1'").length-1),54);
  assert.match(sql,/第三条件文/);
  assert.match(sql,/日常生活の習慣/);
  assert.match(sql,/mereka/);
  assert.doesNotMatch(sql,/correct_option_id|expected_boolean|accepted_answers|answer_language_code/i);
});

test("All batch 07 option arrays preserve four stable source option IDs",()=>{
  const arrays=sql.split("\n").filter(line=>line.includes("'::jsonb")).map(line=>{
    const start=line.indexOf("'[")+1;
    const end=line.lastIndexOf("'::jsonb");
    return JSON.parse(line.slice(start,end));
  });
  assert.equal(arrays.length,54);
  for(const options of arrays){
    assert.equal(options.length,4);
    const optionIds=options.map(o=>o.id).sort().join(",");
    assert.ok(optionIds==="a,b,c,d"||optionIds==="o1,o2,o3,o4");
  }
});
