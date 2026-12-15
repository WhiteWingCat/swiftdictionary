const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const sql=fs.readFileSync(path.resolve(__dirname,"../supabase/migrations/20261215260000_u310_japanese_educationtile_translation_batch_07.sql"),"utf8");

test("EducationTile Japanese batch 07 adds 36 distinct approved source-question overlays",()=>{
  const ids=[...sql.matchAll(/^\\('(et-[^']+)',1,'ja',1,/gm)].map(m=>m[1]);
  assert.equal(ids.length,36);
  assert.equal(new Set(ids).size,36);
  assert.equal(ids.filter(id=>id.startsWith("et-en-en-")).length,12);
  assert.equal(ids.filter(id=>id.startsWith("et-exp-zh-zh-")).length,12);
  assert.equal(ids.filter(id=>id.startsWith("et-exp-ms-ms-")).length,12);
});

test("Batch 07 has one Q, T, L and B translation for every course and difficulty",()=>{
  const ids=[...sql.matchAll(/^\\('(et-[^']+)',1,'ja',1,/gm)].map(m=>m[1]);
  const groups=[
    ["et-en-en-","native-zh-"],
    ["et-exp-zh-",""],
    ["et-exp-ms-",""]
  ];
  for(const [prefix,unused] of groups){
    const group=ids.filter(id=>id.startsWith(prefix));
    for(const type of ["b","l","q","t"]){
      for(const difficulty of ["beginner","intermediate","advanced"]){
        const expectedSuffix=difficulty==="beginner"?"03":difficulty==="intermediate"?"04":"07";
        const marker=prefix==="et-en-en-"?"-native-zh-"+type+"-":"-"+type+"-";
        assert.equal(group.filter(id=>id.includes(marker)&&id.endsWith("-"+expectedSuffix)).length,1,prefix+" "+type+" "+difficulty);
      }
    }
  }
});

test("Multiple-choice translations preserve stable source option IDs",()=>{
  const arrays=[...sql.matchAll(/'(\\[\\{.*?\\}\\])'::jsonb/g)].map(m=>JSON.parse(m[1]));
  assert.equal(arrays.length,9);
  for(const options of arrays){
    assert.equal(options.length,4);
    assert.deepEqual(options.map(o=>o.id).sort(),["a","b","c","d"]);
    assert.ok(options.every(o=>typeof o.text==="string"&&o.text.trim().length>0));
  }
});

test("Batch 07 retains AI provenance and does not expose private answer keys",()=>{
  assert.equal((sql.match(/'approved','passed','ai_generated','u3\\.10-ja-1'/g)||[]).length,36);
  assert.match(sql,/No sooner had the discussion begun \\{\\{blank\\}\\} the fire alarm sounded/);
  assert.match(sql,/persp＿ktif/);
  assert.doesNotMatch(sql,/correct_option_id|expected_boolean|accepted_answers|answer_language_code/i);
});
