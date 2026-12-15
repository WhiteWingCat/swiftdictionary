const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const files=[
  "20261215170000_u310_japanese_quiz_translation_batch_01.sql",
  "20261215210000_u310_japanese_quiz_translation_batch_02.sql",
  "20261215240000_u310_japanese_quiz_translation_batch_03.sql",
  "20261215260000_u310_japanese_quiz_translation_batch_04.sql",
  "20261215300000_u310_japanese_quiz_translation_batch_05.sql",
  "20261215310000_u310_japanese_quiz_translation_batch_06.sql",
  "20261215320000_u310_japanese_quiz_translation_batch_07.sql",
  "20261215330000_u310_japanese_quiz_translation_batch_08.sql"
].map(file=>fs.readFileSync(path.resolve(__dirname,"../supabase/migrations/"+file),"utf8"));

test("All eight Quiz batches contain 315 unique canonical question overlays",()=>{
  const ids=files.flatMap(sql=>[...sql.matchAll(/^\('([^']+)',\d+,'ja',1,/gm)].map(m=>m[1]));
  assert.equal(ids.length,315);
  assert.equal(new Set(ids).size,315);
  assert.equal(ids.filter(id=>id.startsWith("u31-en-")||/^quiz-(advanced|beginner|intermediate)/.test(id)).length,111);
  assert.equal(ids.filter(id=>id.startsWith("zh-en-")||id.startsWith("u31-zh-")).length,108);
  assert.equal(ids.filter(id=>id.startsWith("u31-ms-")||id.startsWith("quiz-ms-en-")).length,96);
});

test("The four initial Quiz migrations have 24 rows; batches 05–08 have 57, 54, 54 and 54",()=>{
  for(const sql of files.slice(0,4))
    assert.equal((sql.match(/^\('([^']+)',\d+,'ja',1,/gm)||[]).length,24);
  assert.equal((files[4].match(/^\('([^']+)',\d+,'ja',1,/gm)||[]).length,57);
  for(const sql of files.slice(5))
    assert.equal((sql.match(/^\('([^']+)',\d+,'ja',1,/gm)||[]).length,54);
});
