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
const selected=["尺","呆","担","胆","挡","岛","盗","德","敌","叠","斗","独","锻","夺","躲","恶","恩","凡","返","犯","废","奋","疯","锋","逢","缝","扶","浮","符","幅","妇","附","搞","估","孤","鼓","固","刮","乖","拐","逛","归","滚","寒","耗","横","胡","缓","惑","击","激","即","挤","寄","既","嫁","监","剑","浆","津","惊","竞","敬","聚","军","均","君","抗","壳","肯","矿","扩","括","啦","览","懒","聊","临","令","略","率","罗","矛","眉","秒","敏","磨","闹","尿","未","无","需","与","却","若","之","尚","竟","余","乎"];
function load(){
  const window={};
  const sandbox={window};
  for(const file of sourceFiles)vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
  for(const file of ["data/languages/japanese-dictionary-translations.js","data/languages/japanese-chinese-dictionary-tranche-01.js","data/languages/japanese-chinese-dictionary-tranche-02.js","data/languages/japanese-chinese-dictionary-tranche-03.js","data/languages/japanese-chinese-dictionary-tranche-04.js","data/languages/japanese-chinese-dictionary-tranche-05.js","data/languages/japanese-chinese-dictionary-tranche-06.js","data/languages/japanese-chinese-dictionary-tranche-07.js","data/languages/japanese-chinese-dictionary-tranche-08.js","js/core/dictionary-translation-overlay.js"]){
    vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
  }
  const source=[...(window.SWIFT_CHINESE_BASE_DICTIONARY||[]),...(window.SWIFT_CHINESE_WORDS||[])];
  const entries=[...new Map(source.filter(item=>item?.word).map(item=>[String(item.word),item])).values()];
  return {window,entries};
}
test("Chinese Japanese Dictionary tranche 08 translates 100 source entries and retains source examples",()=>{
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
  assert.equal(coverage.translatedEntries,1501);
  assert.equal(coverage.missingEntries,209);
  assert.equal(coverage.totalSenses,1849);
  assert.equal(coverage.translatedSenses,1629);
  assert.equal(coverage.missingSenses,220);
  assert.equal(coverage.complete,false);
});
