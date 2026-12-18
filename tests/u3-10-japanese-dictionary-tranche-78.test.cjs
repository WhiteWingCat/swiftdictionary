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
const selected=["偶","伞","盘","判","陪","配","厅","帘","枕","毯","镜","柜","箱","桶","盆","壶","叉","钥","匙","锁","梯","瓦","顶","屋","厕","浴","巾","梳","妆","裙","袜","帽","围","袋","扣","线","棉","丝","革","墨","砚","册","邮","轮","胎","屏","键","筒","频","紫","灰","粉","棕","铜","钢","竹","土","泥","砖","玻","璃","塑","胶","绳","钩","钉","锤","锯","斧","铲","扫","帚","抹","尘","垃","圾","罐","盒","盖","抽","屉","橱","灶","炉","煤","插","扇","烘","微","波","池","槽","缸","淋","膏","皂","沐","露","洁","消"];
function load(){
  const window={};
  const sandbox={window};
  for(const file of sourceFiles)vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
  for(const file of ["data/languages/japanese-dictionary-translations.js","data/languages/japanese-chinese-dictionary-tranche-01.js","data/languages/japanese-chinese-dictionary-tranche-02.js","data/languages/japanese-chinese-dictionary-tranche-03.js","data/languages/japanese-chinese-dictionary-tranche-04.js","js/core/dictionary-translation-overlay.js"]){
    vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
  }
  const source=[...(window.SWIFT_CHINESE_BASE_DICTIONARY||[]),...(window.SWIFT_CHINESE_WORDS||[])];
  const entries=[...new Map(source.filter(item=>item?.word).map(item=>[String(item.word),item])).values()];
  return {window,entries};
}
test("Chinese Japanese Dictionary tranche 04 translates 100 source entries and preserves empty/multiple sense example lists",()=>{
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
  assert.equal(senses,108);
  assert.equal(examples,108);
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"zh");
  assert.equal(coverage.totalEntries,1710);
  assert.equal(coverage.translatedEntries,1101);
  assert.equal(coverage.missingEntries,609);
  assert.equal(coverage.totalSenses,1849);
  assert.equal(coverage.translatedSenses,1217);
  assert.equal(coverage.missingSenses,632);
  assert.equal(coverage.complete,false);
});
