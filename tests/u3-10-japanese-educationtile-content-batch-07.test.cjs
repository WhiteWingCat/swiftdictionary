const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const sql=fs.readFileSync(path.resolve(__dirname,"../supabase/migrations/20261215260000_u310_japanese_educationtile_translation_batch_07.sql"),"utf8");
const ids=[...sql.matchAll(/^\('(et-[^']+)',1,'ja',1,/gm)].map(m=>m[1]);

test("EducationTile Japanese batch 07 adds 36 distinct approved source-question overlays",()=>{
  const expected=[
    "et-en-en-native-zh-b-15","et-en-en-native-zh-b-03","et-en-en-native-zh-b-09",
    "et-en-en-native-zh-l-27","et-en-en-native-zh-l-07","et-en-en-native-zh-l-17",
    "et-en-en-native-zh-q-15","et-en-en-native-zh-q-03","et-en-en-native-zh-q-09",
    "et-en-en-native-zh-t-27","et-en-en-native-zh-t-07","et-en-en-native-zh-t-17",
    "et-exp-zh-zh-b-advanced-08","et-exp-zh-zh-b-beginner-07","et-exp-zh-zh-b-intermediate-07",
    "et-exp-zh-zh-l-advanced-07","et-exp-zh-zh-l-beginner-07","et-exp-zh-zh-l-intermediate-07",
    "et-exp-zh-zh-q-advanced-07","et-exp-zh-zh-q-beginner-07","et-exp-zh-zh-q-intermediate-07",
    "et-exp-zh-zh-t-advanced-07","et-exp-zh-zh-t-beginner-07","et-exp-zh-zh-t-intermediate-07",
    "et-exp-ms-ms-b-advanced-07","et-ms-ms-native-zh-b-b-001","et-ms-ms-native-en-b-07",
    "et-exp-ms-ms-l-advanced-07","et-exp-ms-ms-l-beginner-07","et-exp-ms-ms-l-intermediate-07",
    "et-exp-ms-ms-q-advanced-07","et-exp-ms-ms-q-beginner-07","et-exp-ms-ms-q-intermediate-07",
    "et-exp-ms-ms-t-advanced-07","et-exp-ms-ms-t-beginner-07","et-exp-ms-ms-t-intermediate-07"
  ];
  assert.equal(ids.length,36);
  assert.equal(new Set(ids).size,36);
  assert.deepEqual([...ids].sort(),expected.sort());
  assert.equal(ids.filter(id=>id.startsWith("et-en-en-")).length,12);
  assert.equal(ids.filter(id=>id.startsWith("et-exp-zh-zh-")).length,12);
  assert.equal(ids.filter(id=>id.startsWith("et-exp-ms-ms-")).length,10);
  assert.equal(ids.filter(id=>id.startsWith("et-ms-ms-native-")).length,2);
});

test("Multiple-choice translations preserve all stable source option IDs",()=>{
  const arrays=[...sql.matchAll(/'(\[\{.*?\}\])'::jsonb/g)].map(m=>JSON.parse(m[1]));
  assert.equal(arrays.length,9);
  for(const options of arrays){
    assert.equal(options.length,4);
    assert.deepEqual(options.map(o=>o.id).sort(),["a","b","c","d"]);
    assert.ok(options.every(o=>typeof o.text==="string"&&o.text.trim().length>0));
  }
});

test("Batch 07 retains source blanks, Japanese translation and AI provenance without answer keys",()=>{
  assert.equal((sql.match(/'approved','passed','ai_generated','u3\.10-ja-1'/g)||[]).length,36);
  assert.match(sql,/No sooner had the discussion begun \{\{blank\}\} the fire alarm sounded/);
  assert.match(sql,/persp＿ktif/);
  assert.match(sql,/金曜日\{\{blank\}\}に提出/);
  assert.doesNotMatch(sql,/correct_option_id|expected_boolean|accepted_answers|answer_language_code/i);
});
