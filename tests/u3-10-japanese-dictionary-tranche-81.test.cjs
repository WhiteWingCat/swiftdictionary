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
const selected=["哺","怖","簿","猜","裁","踩","睬","残","惭","惨","灿","苍","沧","藏","侧","测","蹭","岔","拆","柴","搀","缠","阐","颤","昌","偿","敞","畅","倡","巢","嘲","潮","彻","撤","辰","臣","趁","撑","呈","惩","橙","秤","痴","斥","崇","宠","绸","筹","酬","丑","臭","储","触","串","垂","纯","醇","蠢","戳","辞","慈","磁","雌","刺","赐","聪","丛","凑","粗","促","窜","催","翠","寸","搓","挫","迟","朵","派","矮","碍","岸","昂","奥","拔","坝","摆","拜","棒","宝","抱","倍","笨","崩","逼","毕","避","编","沉","承"];
function load(){
  const window={};
  const sandbox={window};
  for(const file of sourceFiles)vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
  for(const file of ["data/languages/japanese-dictionary-translations.js","data/languages/japanese-chinese-dictionary-tranche-01.js","data/languages/japanese-chinese-dictionary-tranche-02.js","data/languages/japanese-chinese-dictionary-tranche-03.js","data/languages/japanese-chinese-dictionary-tranche-04.js","data/languages/japanese-chinese-dictionary-tranche-05.js","data/languages/japanese-chinese-dictionary-tranche-06.js","data/languages/japanese-chinese-dictionary-tranche-07.js","js/core/dictionary-translation-overlay.js"]){
    vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
  }
  const source=[...(window.SWIFT_CHINESE_BASE_DICTIONARY||[]),...(window.SWIFT_CHINESE_WORDS||[])];
  const entries=[...new Map(source.filter(item=>item?.word).map(item=>[String(item.word),item])).values()];
  return {window,entries};
}
test("Chinese Japanese Dictionary tranche 07 translates 100 source entries and preserves inherited multi-sense examples",()=>{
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
  assert.equal(senses,101);
  assert.equal(examples,101);
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"zh");
  assert.equal(coverage.totalEntries,1710);
  assert.equal(coverage.translatedEntries,1401);
  assert.equal(coverage.missingEntries,309);
  assert.equal(coverage.totalSenses,1849);
  assert.equal(coverage.translatedSenses,1529);
  assert.equal(coverage.missingSenses,320);
  assert.equal(coverage.complete,false);
});
