const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const sql=fs.readFileSync(path.resolve(__dirname,"../supabase/migrations/20261215270000_u310_japanese_educationtile_translation_batch_08.sql"),"utf8");
const ids=[...sql.matchAll(/^\('(et-[^']+)',1,'ja',1,/gm)].map(m=>m[1]);

test("EducationTile Japanese batch 08 adds 36 distinct source-backed translations",()=>{
  assert.equal(ids.length,36);
  assert.equal(new Set(ids).size,36);
  assert.equal(ids.filter(id=>id.startsWith("et-en-en-")).length,12);
  assert.equal(ids.filter(id=>id.startsWith("et-exp-zh-zh-")).length,12);
  assert.equal(ids.filter(id=>id.startsWith("et-exp-ms-ms-")).length,12);
});

test("Batch 08 preserves Japanese prompts, source markers and approved QA provenance",()=>{
  assert.equal((sql.match(/'approved','passed','ai_generated','u3\.10-ja-1'/g)||[]).length,36);
  assert.match(sql,/There \{\{blank\}\} two messages in your inbox/);
  assert.match(sql,/mampan/);
  assert.match(sql,/安静/);
  assert.doesNotMatch(sql,/correct_option_id|expected_boolean|accepted_answers|answer_language_code/i);
});

test("All nine multiple-choice overlays retain the canonical four option IDs",()=>{
  const arrays=[...sql.matchAll(/'(\[\{.*?\}\])'::jsonb/g)].map(m=>JSON.parse(m[1]));
  assert.equal(arrays.length,9);
  for(const options of arrays){
    assert.equal(options.length,4);
    assert.deepEqual(options.map(o=>o.id).sort(),["a","b","c","d"]);
  }
});
