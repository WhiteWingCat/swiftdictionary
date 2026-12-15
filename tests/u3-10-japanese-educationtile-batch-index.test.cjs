const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const files=[
  "20261215160000_u310_japanese_educationtile_translation_batch_01.sql",
  "20261215190000_u310_japanese_educationtile_translation_batch_02.sql",
  "20261215200000_u310_japanese_educationtile_translation_batch_03.sql",
  "20261215220000_u310_japanese_educationtile_translation_batch_04.sql",
  "20261215230000_u310_japanese_educationtile_translation_batch_05.sql",
  "20261215250000_u310_japanese_educationtile_translation_batch_06.sql",
  "20261215260000_u310_japanese_educationtile_translation_batch_07.sql",
  "20261215270000_u310_japanese_educationtile_translation_batch_08.sql",
  "20261215280000_u310_japanese_educationtile_translation_batch_09.sql",
  "20261215290000_u310_japanese_educationtile_translation_batch_10.sql"
].map(file=>fs.readFileSync(path.resolve(__dirname,"../supabase/migrations/"+file),"utf8"));

test("All ten EducationTile batches contain 360 unique canonical question overlays",()=>{
  const ids=files.flatMap(sql=>[...sql.matchAll(/^\('(et-[^']+)',1,'ja',1,/gm)].map(m=>m[1]));
  assert.equal(ids.length,360);
  assert.equal(new Set(ids).size,360);
  assert.equal(ids.filter(id=>id.startsWith("et-en-en-")).length,120);
  assert.equal(ids.filter(id=>id.startsWith("et-exp-zh-zh-")).length,108);
  assert.equal(ids.filter(id=>id.startsWith("et-zh-zh-native-en-")).length,12);
  assert.equal(ids.filter(id=>id.startsWith("et-exp-ms-ms-")).length,105);
  assert.equal(ids.filter(id=>id.startsWith("et-ms-ms-native-")).length,15);
});

test("Each content migration contributes exactly 36 rows",()=>{
  for(const sql of files)
    assert.equal((sql.match(/^\('(et-[^']+)',1,'ja',1,/gm)||[]).length,36);
});
