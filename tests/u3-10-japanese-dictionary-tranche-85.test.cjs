const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const sourceFiles=[
  "data/languages/chinese-dictionary.js",
  "data/chinese-characters.js",
  "data/chinese-dictionary-u3-5.js",
  ...Array.from({length:8},(_,index)=>`data/chinese-dictionary-u3-5-tranche${index+6}.js`),
  "data/chinese-dictionary-u3-5-reading-overrides.js"
];
const selected=["当","没","答","场","打","大","地","都","儿","分","干"];
function load(){
  const window={};
  const sandbox={window};
  for(const file of sourceFiles)vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
  for(const file of [
    "data/languages/japanese-dictionary-translations.js",
    ...Array.from({length:11},(_,index)=>`data/languages/japanese-chinese-dictionary-tranche-${String(index+1).padStart(2,"0")}.js`),
    "js/core/dictionary-translation-overlay.js"
  ])vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
  const source=[...(window.SWIFT_CHINESE_BASE_DICTIONARY||[]),...(window.SWIFT_CHINESE_WORDS||[])];
  const entries=[...new Map(source.filter(item=>item?.word).map(item=>[String(item.word),item])).values()];
  return {window,entries};
}
test("Chinese Japanese Dictionary tranche 11 completes all 11 previously partial entries and all 1,849 senses",()=>{
  const {window,entries}=load();
  const records=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.zh;
  let senses=0,examples=0,topLevelExamples=0;
  for(const word of selected){
    const source=entries.find(item=>item.word===word);
    const record=records[word];
    assert.ok(source,"Chinese runtime source exists: "+word);
    assert.ok(record?.headword,"Japanese headword exists: "+word);
    assert.ok(record.breakdown,"Japanese reading guidance exists: "+word);
    assert.ok(record.related,"Japanese related-word guidance exists: "+word);
    assert.equal(record.examples.length,(source.examples||[]).length,word+" top-level example count");
    for(const example of record.examples){assert.ok(/[ぁ-ゖァ-ヺ一-龯]/u.test(example),word+" Japanese top-level example");topLevelExamples++;}
    const sourceSenses=Array.isArray(source.senses)&&source.senses.length?source.senses:[source];
    assert.equal(sourceSenses.length,2,word+" has two source readings/senses");
    assert.equal(record.senses.length,sourceSenses.length,word+" source sense count");
    sourceSenses.forEach((sense,index)=>{
      const target=record.senses[index];
      assert.ok(target.part,word+" source reading label "+index);
      const sourceExamples=Array.isArray(sense.examples)?sense.examples:[];
      assert.ok(/[ぁ-ゖァ-ヺ一-龯]/u.test(target.definition||""),word+" Japanese sense definition "+index);
      assert.equal(target.examples.length,sourceExamples.length,word+" example count "+index);
      for(const example of target.examples){
        assert.ok(/[ぁ-ゖァ-ヺ一-龯]/u.test(example),word+" Japanese example "+index);
        assert.ok(!/[A-Za-z]{3,}/.test(example),word+" no untranslated English fragment "+index);
      }
      senses++;
      examples+=sourceExamples.length;
    });
  }
  assert.equal(selected.length,11);
  assert.equal(senses,22);
  assert.equal(examples,16);
  assert.equal(topLevelExamples,11);
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"zh");
  assert.equal(coverage.totalEntries,1710);
  assert.equal(coverage.translatedEntries,1710);
  assert.equal(coverage.missingEntries,0);
  assert.equal(coverage.totalSenses,1849);
  assert.equal(coverage.translatedSenses,1849);
  assert.equal(coverage.missingSenses,0);
  assert.equal(coverage.complete,true);
});
