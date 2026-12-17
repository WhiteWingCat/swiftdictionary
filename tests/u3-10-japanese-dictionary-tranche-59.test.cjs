const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const englishFiles=["data/languages/english-dictionary.js","data/english-expansion.js",...Array.from({length:17},(_,i)=>`data/english-expansion-u3-6-batch-${String(i+1).padStart(2,"0")}.js`),"data/english-baseline-categories.js"];
const chineseFiles=["data/languages/chinese-dictionary.js","data/chinese-characters.js","data/chinese-dictionary-u3-5.js",...Array.from({length:8},(_,i)=>`data/chinese-dictionary-u3-5-tranche${i+6}.js`),"data/chinese-dictionary-u3-5-reading-overrides.js"];
const files=[...englishFiles,...chineseFiles,"data/languages/malay-dictionary.js","data/malay-word-families-u3-7.js","data/languages/japanese-dictionary-translations.js","js/core/dictionary-translation-overlay.js"];
const selected={"en":["study","university","hotel","neighbourhood","park","pharmacy","desert","destination","downtown","factory","farm","forest","garage","gym","harbour","island","kitchen","lake","path","playground"],"zh":["租","组","嘴","座","按","搬","保","被","币","标","并","播","补","布","步","材","采","彩","曾","察"],"ms":["kurikulum","silibus","buku teks","kamus","glosari","nota","kuiz","sijil","tugasan","laporan","kereta api","kapal terbang","lesen","sekolah rendah","jadual waktu","markah","kesihatan","penyakit","cili","sambal"]};
function load(){const window={};const sandbox={window,console:{log(){},info(){},warn(){},error(){}}};for(const relative of files)vm.runInNewContext(fs.readFileSync(path.join(root,relative),"utf8"),sandbox,{filename:relative});return window;}
test("tranche 59 adds 60 source-linked Japanese Dictionary entries across all three courses",()=>{
 const window=load();
 const english=[...(window.SWIFT_ENGLISH_BASE_DICTIONARY||[]),...(window.SWIFT_ENGLISH_EXPANSION||[]),...Array.from({length:17},(_,i)=>window[`SWIFT_ENGLISH_U36_BATCH_${String(i+1).padStart(2,"0")}`]||[]).flat()];
 const chineseSource=[...(window.SWIFT_CHINESE_BASE_DICTIONARY||[]),...(window.SWIFT_CHINESE_WORDS||[])];
 const chinese=[...new Map(chineseSource.filter(x=>x?.word).map(x=>[String(x.word),x])).values()];
 const sources={en:english,zh:chinese,ms:window.SWIFT_MALAY_DICTIONARY||[]};
 const translations=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages;
 const totals={en:0,zh:0,ms:0};
 for(const [code,words] of Object.entries(selected)){
  for(const word of words){
   const source=sources[code].find(x=>String(x.word).toLowerCase()===word.toLowerCase());
   const record=translations[code][word];
   assert.ok(source,code+":"+word+" source identity");
   assert.ok(record?.headword,code+":"+word+" Japanese headword");
   const senses=Array.isArray(source.senses)&&source.senses.length?source.senses:[source];
   assert.equal(record.senses.length,senses.length,code+":"+word+" sense parity");
   senses.forEach((sense,index)=>{
    const examples=sense.examples||source.examples||[];
    assert.match(record.senses[index].definition,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" Japanese definition");
    assert.equal(record.senses[index].examples.length,examples.length,code+":"+word+" example parity");
    record.senses[index].examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,code+":"+word+" Japanese example"));
    totals[code]++;
   });
  }
 }
 assert.deepEqual(totals,{en:27,zh:21,ms:20});
 const coverage={en:window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(english,"en"),zh:window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(chinese,"zh"),ms:window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(sources.ms,"ms")};
 assert.equal(coverage.en.translatedEntries,1251);
 assert.equal(coverage.zh.translatedEntries,701);
 assert.equal(coverage.ms.translatedEntries,1190);
});
