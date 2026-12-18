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
const selected=["措","踏","坛","探","趟","腾","替","添","填","挑","偷","透","徒","涂","娃","歪","弯","丸","挽","汪","亡","旺","威","唯","伪","谓","纹","稳","翁","窝","蜗","乌","吴","勿","悟","夕","悉","惜","稀","席","袭","虾","瞎","峡","霞","仙","弦","嫌","宪","陷","详","祥","享","橡","销","萧","晓","歇","猩","型","凶","雄","羞","朽","秀","绣","袖","虚","宣","悬","巡","讯","迅","押","崖","淹","延","沿","炎","厌","宴","秧","扬","杨","洋","仰","氧","邀","妖","冶","仪","姨","乙","亦","异","毅","隐","婴","鹰","营","映","拥","勇","尤","幼","寓","欲","缘","匀"];
function load(){
  const window={};
  const sandbox={window};
  for(const file of sourceFiles)vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
  for(const file of [
    "data/languages/japanese-dictionary-translations.js",
    ...Array.from({length:10},(_,index)=>`data/languages/japanese-chinese-dictionary-tranche-${String(index+1).padStart(2,"0")}.js`),
    "js/core/dictionary-translation-overlay.js"
  ])vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
  const source=[...(window.SWIFT_CHINESE_BASE_DICTIONARY||[]),...(window.SWIFT_CHINESE_WORDS||[])];
  const entries=[...new Map(source.filter(item=>item?.word).map(item=>[String(item.word),item])).values()];
  return {window,entries};
}
test("Chinese Japanese Dictionary tranche 10 translates the remaining 109 source entries and preserves every sense/example",()=>{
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
  assert.equal(selected.length,109);
  assert.equal(senses,109);
  assert.equal(examples,109);
  const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"zh");
  assert.equal(coverage.totalEntries,1710);
  assert.equal(coverage.translatedEntries,1710);
  assert.equal(coverage.missingEntries,0);
  assert.equal(coverage.totalSenses,1849);
  assert.equal(coverage.translatedSenses,1838);
  assert.equal(coverage.missingSenses,11);
  assert.equal(coverage.complete,false);
});
