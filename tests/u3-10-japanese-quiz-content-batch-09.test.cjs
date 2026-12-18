const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const sql=fs.readFileSync(path.resolve(__dirname,"../supabase/migrations/20261215340000_u310_japanese_quiz_translation_batch_09.sql"),"utf8");
const ids=sql.split("\n").filter(line=>line.startsWith("('")).map(line=>line.slice(2,line.indexOf("',")));

test("Quiz Japanese batch 09 adds 30 distinct approved knowledge overlays",()=>{
  assert.equal(ids.length,30);
  assert.equal(new Set(ids).size,30);
  assert.equal(ids.filter(id=>id.startsWith("quiz-advanced-")).length,6);
  assert.equal(ids.filter(id=>id.startsWith("zh-en-")).length,12);
  assert.equal(ids.filter(id=>id.startsWith("quiz-ms-en-")).length,12);
  assert.equal(ids.filter(id=>id.startsWith("zh-en-b-")).length,6);
});

test("Batch 09 preserves Japanese explanations, Chinese pinyin and Malay source wording",()=>{
  assert.equal((sql.split("'approved','passed','ai_generated','u3.10-ja-1'").length-1),30);
  assert.match(sql,/倒置/);
  assert.match(sql,/qí yì/);
  assert.match(sql,/Perpustakaan/);
  assert.doesNotMatch(sql,/correct_option_id|expected_boolean|accepted_answers|answer_language_code/i);
});

test("All batch 09 option arrays preserve four stable source option IDs",()=>{
  const arrays=sql.split("\n").filter(line=>line.includes("'::jsonb")).map(line=>{
    const start=line.indexOf("'[")+1;
    const end=line.lastIndexOf("'::jsonb");
    return JSON.parse(line.slice(start,end));
  });
  assert.equal(arrays.length,30);
  for(const options of arrays){
    assert.equal(options.length,4);
    const optionIds=options.map(o=>o.id).sort().join(",");
    assert.ok(optionIds==="a,b,c,d"||optionIds==="o1,o2,o3,o4");
  }
});
