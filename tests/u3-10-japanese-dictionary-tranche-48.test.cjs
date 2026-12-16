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
  en:["address","age","amount","area","article","attention","average","background","beginning","bill","bit","bottom","budget","cause","chance","contact","claim","class","condition","connection","bake","camp","chat","climb","draw","exercise","fish","garden","hike","jog"],
  zh:["进","京","净","九","就","考","渴","客","课","块","老","累","冷","六","楼","马","么","妹","名","拿","奶","男","难","脑","您","旁","跑","朋","票","七","期","气","汽","球","热","认","商","绍","什","师"],
  ms:["pencarian","pencari","percakapan","kecantikan","kecukupan","kehidupan","keibuan","kekeluargaan","permintaan","penamaan","pembayar","pembayaran","pembeli","pembelian","kebenaran","kebencian","keberanian","kebersihan","pembetulan","pengambilan","peralatan","keamanan","perbandaran","penghantar","keburukan","kedalaman","kegelapan","pemakanan","peminum","persekolahan"]
};
test("tranche 48 adds 100 source-linked Japanese Dictionary entries without losing senses or examples",()=>{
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
      const sourceSenses=Array.isArray(source.senses)&&source.senses.length?source.senses:[source];
      assert.equal(record.senses.length,sourceSenses.length,code+":"+word+" preserves every source sense");
      sourceSenses.forEach((sense,index)=>{
        const translated=record.senses[index];
        assert.ok(translated.definition,code+":"+word+" sense "+index+" has a Japanese definition");
        assert.ok(Array.isArray(translated.examples),code+":"+word+" sense "+index+" has an examples array");
        assert.equal(translated.examples.length,(sense.examples||[]).length,code+":"+word+" sense "+index+" preserves source example count");
        assert.ok(translated.examples.every(example=>typeof example==="string"&&example.trim()),code+":"+word+" sense "+index+" has complete Japanese examples");
      });
    }
    assert.ok(coverage.translatedEntries>=selected.length,code+" coverage includes all tranche entries");
  }
});
test("tranche 48 Chinese and Malay detail metadata is localized",()=>{
  const {window,datasets}=load();
  for(const [code,selected] of [["zh",["进","老","累","么","您","旁","汽","绍"]],["ms",["pencarian","kecantikan","kebenaran","pengambilan","keamanan"]]]){
    window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(datasets[code],code);
    for(const word of selected){
      const entry=datasets[code].find(x=>x.word===word);
      assert.ok(entry.partJa,code+":"+word+" part-of-speech label is Japanese");
      assert.ok(entry.breakdownJa,code+":"+word+" morphology/character note is Japanese");
      assert.ok(entry.relatedJa,code+":"+word+" related-word guidance is Japanese");
    }
  }
});
