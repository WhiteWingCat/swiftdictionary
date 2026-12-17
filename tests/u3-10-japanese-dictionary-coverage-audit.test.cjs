const test=require("node:test");
const assert=require("node:assert/strict");
const {execFileSync}=require("node:child_process");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const run=(script,args)=>execFileSync(process.execPath,[path.join(root,script),...args],{cwd:root,encoding:"utf8"});

test("Japanese Dictionary missing-entry report matches the complete runtime coverage audit",()=>{
  const audit=JSON.parse(run("scripts/japanese/audit-runtime-dictionary-coverage.cjs",["all","--limit=1"]));
  const listed=run("scripts/japanese/list-missing-dictionary-entries.cjs",["--limit=1"])
    .trim().split(/\r?\n/).map(line=>JSON.parse(line));
  assert.deepEqual(listed.map(row=>row.course),["en","zh","ms"]);
  for(const row of listed){
    const expected=audit.languages[row.course];
    assert.equal(row.total,expected.totalEntries,row.course+" total source entries");
    assert.equal(row.translated,expected.translatedEntries,row.course+" translated entries");
    assert.equal(row.missing,expected.missingEntries,row.course+" missing entries");
    assert.equal(row.translated+row.missing,row.total,row.course+" coverage arithmetic");
    assert.equal(expected.entriesWithAnyJapaneseSense,expected.translatedEntries,row.course+" any-sense count");
    assert.equal(
      expected.fullyTranslatedEntries+expected.partiallyTranslatedEntries+expected.entriesWithoutAnyJapaneseSense,
      expected.totalEntries,
      row.course+" full/partial/empty entry partition"
    );
    assert.equal(
      expected.fullyTranslatedEntries+expected.partiallyTranslatedEntries,
      expected.entriesWithAnyJapaneseSense,
      row.course+" translated-entry partition"
    );
    assert.equal(expected.translatedSenses+expected.missingSenses,expected.totalSenses,row.course+" sense coverage arithmetic");
    assert.ok(expected.entriesWithJapaneseHeadword<=expected.totalEntries,row.course+" headword coverage");
  }
});

test("U3.10 release copy matches exact full-runtime Japanese Dictionary coverage",()=>{
  const audit=JSON.parse(run("scripts/japanese/audit-runtime-dictionary-coverage.cjs",["all","--limit=1"]));
  const expected={
    en:{translatedEntries:1011,fullyTranslatedEntries:1011,partiallyTranslatedEntries:0,translatedSenses:1532,missingSenses:1497},
    zh:{translatedEntries:531,fullyTranslatedEntries:520,partiallyTranslatedEntries:11,translatedSenses:609,missingSenses:1240},
    ms:{translatedEntries:890,fullyTranslatedEntries:890,partiallyTranslatedEntries:0,translatedSenses:912,missingSenses:2958}
  };
  for(const [code,values] of Object.entries(expected)){
    for(const [field,value] of Object.entries(values)){
      assert.equal(audit.languages[code][field],value,code+" "+field+" release coverage");
    }
  }
});

test("Japanese Dictionary source-record dump includes U3.6/U3.7 expansion assets",()=>{
  const output=run("scripts/japanese/dump-dictionary-source-records.cjs",[
    "en=difference,discipline",
    "zh=一,两",
    "ms=baik,berani"
  ]).trim().split(/\r?\n/).map(line=>JSON.parse(line));
  assert.deepEqual(output.map(row=>row.found),[2,2,2]);
});
