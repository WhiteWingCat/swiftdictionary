const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const englishBatches=Array.from({length:17},(_,i)=>"data/english-expansion-u3-6-batch-"+String(i+1).padStart(2,"0")+".js");
const chineseTranches=["data/chinese-dictionary-u3-5.js",...Array.from({length:8},(_,i)=>"data/chinese-dictionary-u3-5-tranche"+(i+6)+".js"),"data/chinese-dictionary-u3-5-reading-overrides.js"];
const files=[
  "data/languages/english-dictionary.js","data/english-expansion.js",...englishBatches,"data/english-baseline-categories.js",
  "data/languages/chinese-dictionary.js","data/chinese-characters.js",...chineseTranches,
  "data/languages/malay-dictionary.js","data/malay-word-families-u3-7.js",
  "data/languages/japanese-dictionary-translations.js","js/core/dictionary-translation-overlay.js"
];
function load(){
  const window={};const sandbox={window};
  for(const relative of files)vm.runInNewContext(fs.readFileSync(path.join(root,relative),"utf8"),sandbox,{filename:relative});
  const english=[...(window.SWIFT_ENGLISH_BASE_DICTIONARY||[]),...(window.SWIFT_ENGLISH_EXPANSION||[]),...Array.from({length:17},(_,i)=>window["SWIFT_ENGLISH_U36_BATCH_"+String(i+1).padStart(2,"0")]||[]).flat()];
  const chineseSource=[...(window.SWIFT_CHINESE_BASE_DICTIONARY||[]),...(window.SWIFT_CHINESE_WORDS||[])];
  const chinese=[...new Map(chineseSource.filter(x=>x?.word).map(x=>[String(x.word),x])).values()];
  const malay=window.SWIFT_MALAY_DICTIONARY||[];
  return {window,datasets:{en:english,zh:chinese,ms:malay}};
}
const words={
  en:["fail","fix","guess","happen","hide","influence","inform","introduce","invite","join","judge","kick","knock","lend","lift","measure","offer","promise","protect","prove","publish","pull","push","receive","reply","report","rescue","return","review","save"],
  zh:["船","吹","春","词","带","单","但","倒","低","典","掉","定","冬","度","短","段","队","而","发","法","份","封","复","该","改","感","刚","公","卡","康","靠","科","可","克","刻","空","哭","筷","拉","蓝"],
  ms:["berumah","berkeluarga","bekerja","mengerjakan","peminta","bernama","menamakan","perorangan","perseorangan","bersatu","menyatukan","kesatuan","tinggalan","membangunkan","berbaring","membasahkan","berbuah","berbunga","bercermin","bergaji","bergambar","menggambarkan","menggelapkan","bergigi","pergunungan","berbahasa","kebahasaan","bantuan","pembantu","pembesaran"]
};
test("tranche 51 adds 100 source-linked Japanese Dictionary entries without losing senses or examples",()=>{
  const {window,datasets}=load();
  const expected={en:30,zh:40,ms:30};
  for(const [code,selected] of Object.entries(words)){
    const entries=datasets[code];
    const records=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages[code];
    const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,code);
    assert.equal(selected.length,expected[code],code+" tranche size");
    for(const word of selected){
      const source=entries.find(entry=>String(entry.word)===word);
      const record=records[word];
      assert.ok(source,code+":"+word+" exists in the cumulative runtime Dictionary");
      assert.ok(record?.headword,code+":"+word+" has a Japanese headword");
      assert.match(record.headword,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" headword is Japanese");
      const sourceSenses=Array.isArray(source.senses)&&source.senses.length?source.senses:[source];
      assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves every source sense");
      sourceSenses.forEach((sense,index)=>{
        const translated=record.senses[index];
        assert.ok(translated.definition,code+":"+word+" sense "+index+" has a Japanese definition");
        assert.match(translated.definition,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense "+index+" definition is Japanese");
        assert.ok(Array.isArray(translated.examples),code+":"+word+" sense "+index+" has an examples array");
        assert.equal(translated.examples.length,(sense.examples||[]).length,code+":"+word+" sense "+index+" preserves source example count");
        assert.ok(translated.examples.every(example=>typeof example==="string"&&example.trim()),code+":"+word+" sense "+index+" has complete Japanese examples");
        translated.examples.forEach((example,exampleIndex)=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" sense "+index+" example "+exampleIndex+" is Japanese"));
      });
    }
    assert.ok(coverage.translatedEntries>=selected.length,code+" coverage includes all tranche entries");
  }
});
test("tranche 51 Chinese and Malay detail metadata is localized",()=>{
  const {window,datasets}=load();
  for(const [code,selected] of [["zh",["船","吹","春","词","带","单","但","倒","低","典","掉","定","冬","度","短","段","队","而","发","法","份","封","复","该","改","感","刚","公","卡","康","靠","科","可","克","刻","空","哭","筷","拉","蓝"]],["ms",words.ms]]){
    window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(datasets[code],code);
    for(const word of selected){
      const entry=datasets[code].find(x=>x.word===word);
      assert.ok(entry.partJa,code+":"+word+" part-of-speech label is Japanese");
      assert.ok(entry.breakdownJa,code+":"+word+" morphology/character note is Japanese");
      assert.ok(entry.relatedJa,code+":"+word+" related-word guidance is Japanese");
    }
  }
});
