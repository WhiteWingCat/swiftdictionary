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
const selected=["嘛","呗","唉","哎","哦","噢","嗯","呃","嘿","哼","喔","嗨","咦","哟","哇","阿","罢","伴","扮","贝","辈","奔","彼","臂","伯","驳","掺","抄","陈","诚","赤","川","炊","搭","贷","戴","丹","党","荡","档","稻","笛","抵","帝","雕","吊","钓","丁","盯","兜","豆","逗","督","堵","赌","杜","渡","端","堆","盾","额","帆","繁","芳","仿","菲","匪","沸","纷","芬","愤","粪","枫","讽","凤","奉","佛","敷","拂","府","俯","辅","咐","赴","副","赋","腹","覆","澳","鞭","曹","仇","锄","瓷","祷","颠","鼎","舵","阀","闯"];
function load(){
  const window={};
  const sandbox={window};
  for(const file of sourceFiles)vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
  for(const file of ["data/languages/japanese-dictionary-translations.js","data/languages/japanese-chinese-dictionary-tranche-01.js","data/languages/japanese-chinese-dictionary-tranche-02.js","data/languages/japanese-chinese-dictionary-tranche-03.js","data/languages/japanese-chinese-dictionary-tranche-04.js","data/languages/japanese-chinese-dictionary-tranche-05.js","data/languages/japanese-chinese-dictionary-tranche-06.js","data/languages/japanese-chinese-dictionary-tranche-07.js","data/languages/japanese-chinese-dictionary-tranche-08.js","data/languages/japanese-chinese-dictionary-tranche-09.js","js/core/dictionary-translation-overlay.js"]){
    vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
  }
  const source=[...(window.SWIFT_CHINESE_BASE_DICTIONARY||[]),...(window.SWIFT_CHINESE_WORDS||[])];
  const entries=[...new Map(source.filter(item=>item?.word).map(item=>[String(item.word),item])).values()];
  return {window,entries};
}
test("Chinese Japanese Dictionary tranche 09 translates 100 source entries including conversational particles",()=>{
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
  assert.equal(coverage.translatedEntries,1601);
  assert.equal(coverage.missingEntries,109);
  assert.equal(coverage.totalSenses,1849);
  assert.equal(coverage.translatedSenses,1729);
  assert.equal(coverage.missingSenses,120);
  assert.equal(coverage.complete,false);
});
