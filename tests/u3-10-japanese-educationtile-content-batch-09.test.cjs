const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const sql=fs.readFileSync(path.resolve(__dirname,"../supabase/migrations/20261215280000_u310_japanese_educationtile_translation_batch_09.sql"),"utf8");
const ids=[...sql.matchAll(/^\('(et-[^']+)',1,'ja',1,/gm)].map(m=>m[1]);

test("EducationTile Japanese batch 09 adds 36 unique source-backed translations",()=>{
  assert.equal(ids.length,36);
  assert.equal(new Set(ids).size,36);
  assert.ok(ids.includes("et-ms-ms-native-en-b-08"));
  assert.ok(!ids.includes("et-exp-ms-ms-b-intermediate-10"));
  assert.equal(ids.filter(id=>id.startsWith("et-en-en-")).length,12);
  assert.equal(ids.filter(id=>id.startsWith("et-exp-zh-zh-")).length,12);
  assert.equal(ids.filter(id=>id.startsWith("et-exp-ms-ms-")).length,11);
  assert.equal(ids.filter(id=>id.startsWith("et-ms-ms-native-en-")).length,1);
});

test("Batch 09 includes Japanese translations and AI QA metadata without answer keys",()=>{
  assert.equal((sql.match(/'approved','passed','ai_generated','u3\.10-ja-1'/g)||[]).length,36);
  assert.match(sql,/The committee postponed the vote/);
  assert.match(sql,/事実と意見を/);
  assert.match(sql,/membezakan/);
  assert.doesNotMatch(sql,/correct_option_id|expected_boolean|accepted_answers|answer_language_code/i);
});

test("Nine MCQ overlays preserve the stable source option IDs",()=>{
  const arrays=[...sql.matchAll(/'(\[\{.*?\}\])'::jsonb/g)].map(m=>JSON.parse(m[1]));
  assert.equal(arrays.length,9);
  for(const options of arrays){
    assert.equal(options.length,4);
    assert.deepEqual(options.map(o=>o.id).sort(),["a","b","c","d"]);
  }
});
