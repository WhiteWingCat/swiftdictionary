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
const selected=["肠","脾","肾","液","汗","泪","唇","齿","舌","喉","嗓","嗽","痒","痛","疤","疹","痘","胖","壮","弱","症","疾","愈","疗","诊","治","剂","针","灸","眠","醒","躺","卧","趴","蹲","跪","滑","摔","跌","撞","摸","抓","握","捏","敲","扯","抬","扔","投","捡","拖","擦","刷","浸","洒","滴","漏","淌","涌","喷","吸","喘","叹","吼","咬","吞","嗅","舔","啃","暗","财","尝","冲","丢","翻","隔","构","官","含","航","核","呼","货","获","价","江","解","金","居","巨","宽","良","料","列","林","灵","律","梦","模","纳"];
function load(){
  const window={};
  const sandbox={window};
  for(const file of sourceFiles)vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
  for(const file of ["data/languages/japanese-dictionary-translations.js","data/languages/japanese-chinese-dictionary-tranche-01.js","data/languages/japanese-chinese-dictionary-tranche-02.js","data/languages/japanese-chinese-dictionary-tranche-03.js","js/core/dictionary-translation-overlay.js"]){
    vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
  }
  const source=[...(window.SWIFT_CHINESE_BASE_DICTIONARY||[]),...(window.SWIFT_CHINESE_WORDS||[])];
  const entries=[...new Map(source.filter(item=>item?.word).map(item=>[String(item.word),item])).values()];
  return {window,entries};
}
test("Chinese Japanese Dictionary tranche 03 translates 100 source entries and preserves every sense/example",()=>{
  const {window,entries}=load();
  const records=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.zh;
  let senses=0,examples=0;
  for(const word of selected){
    const source=entries.find(item=>item.word===word);
    const record=records[word];
    assert.ok(source,"Chinese runtime source exists: "+word);
    assert.ok(record?.headword,"Japanese headword exists: "+word);
    assert.ok(record.breakdown,"Japanese character/word guidance exists: "+word);
    assert.ok(record.related,"Japanese related-word guidance exists: "+word);
    const sourceSenses=Array.isArray(source.senses)&&source.senses.length?source.senses:[source];
    assert.equal(record.senses.length,sourceSenses.length,word+" source sense count");
    sourceSenses.forEach((sense,index)=>{
      const target=record.senses[index];
      const sourceExamples=sense.examples||source.examples||[];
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
  assert.equal(selected.length,100);
  assert.equal(senses,100);
  assert.equal(examples,100);
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"zh");
  assert.equal(coverage.totalEntries,1710);
  assert.equal(coverage.translatedEntries,1001);
  assert.equal(coverage.missingEntries,709);
  assert.equal(coverage.totalSenses,1849);
  assert.equal(coverage.translatedSenses,1109);
  assert.equal(coverage.missingSenses,740);
  assert.equal(coverage.complete,false);
});
