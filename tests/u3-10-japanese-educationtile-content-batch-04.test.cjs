const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const sql=fs.readFileSync(path.resolve(__dirname,"../supabase/migrations/20261215220000_u310_japanese_educationtile_translation_batch_04.sql"),"utf8");

test("EducationTile Japanese batch 04 adds 36 distinct existing source questions",()=>{
  const ids=[...sql.matchAll(/^\('(et-[^']+)',1,'ja',1,/gm)].map(m=>m[1]);
  assert.equal(ids.length,36);
  assert.equal(new Set(ids).size,36);
  assert.equal(ids.filter(id=>id.startsWith("et-en-en-")).length,12);
  assert.equal(ids.filter(id=>id.startsWith("et-exp-zh-zh-")).length,12);
  assert.equal(ids.filter(id=>id.startsWith("et-exp-ms-ms-")).length,12);
  assert.ok(ids.includes("et-exp-zh-zh-b-advanced-05"));
  assert.ok(ids.includes("et-exp-ms-ms-b-intermediate-07"));
  assert.ok(ids.includes("et-exp-ms-ms-b-beginner-06"));
  assert.ok(!ids.includes("et-exp-ms-ms-b-beginner-04"));
  assert.ok(!ids.includes("et-exp-ms-ms-b-intermediate-04"));
});

test("Each course batch covers Q, T, L and B question types",()=>{
  const ids=[...sql.matchAll(/^\('(et-[^']+)',1,'ja',1,/gm)].map(m=>m[1]);
  for(const prefix of ["et-en-en-","et-exp-zh-zh-","et-exp-ms-ms-"]){
    const group=ids.filter(id=>id.startsWith(prefix));
    const markers=prefix==="et-en-en-"
      ? ["-native-ms-b-","-zh-l-","-q-","-t-"]
      : ["-b-","-l-","-q-","-t-"];
    for(const marker of markers) assert.equal(group.filter(id=>id.includes(marker)).length,3);
  }
});

test("Multiple-choice translations retain four original option IDs",()=>{
  const arrays=[...sql.matchAll(/'(\[\{.*?\}\])'::jsonb/g)].map(m=>JSON.parse(m[1]));
  assert.equal(arrays.length,9);
  for(const options of arrays){
    assert.equal(options.length,4);
    assert.deepEqual(options.map(o=>o.id).sort(),["a","b","c","d"]);
    assert.ok(options.every(o=>typeof o.text==="string"&&o.text.length>0));
  }
});

test("Batch 04 has AI provenance, structural QA and no answer-key fields",()=>{
  assert.equal((sql.match(/'approved','passed','ai_generated','u3\.10-ja-1'/g)||[]).length,36);
  assert.doesNotMatch(sql,/correct_option_id|expected_boolean|accepted_answers|answer_language_code/i);
});
