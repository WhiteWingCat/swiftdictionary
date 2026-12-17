const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const selected=["kritikan","penghargaan","kepercayaan","keyakinan","keraguan","harapan","impian","cita-cita","kebebasan","kesamarataan","perpaduan","ketenteraman","kesejahteraan","kemiskinan","kekayaan","kemakmuran","inflasi","deflasi","cukai","subsidi","belanjawan","peruntukan","eksport","import","pasaran","logistik","kontena","kargo","kurier","pengirim","setem","sampul surat","memo","notis","kenyataan","temu bual","soal selidik","responden","sampel","graf","carta","rajah","rujukan","bibliografi","petikan","parafrasa","ringkasan","ulasan","esei","watak"];
function load(){
 const window={}; const sandbox={window};
 for(const file of ["data/languages/malay-dictionary.js","data/malay-word-families-u3-7.js"]) vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
 for(const file of ["data/languages/japanese-dictionary-translations.js","data/languages/japanese-malay-dictionary-tranche-01.js","js/core/dictionary-translation-overlay.js"]) vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
 return {window,entries:window.SWIFT_MALAY_DICTIONARY||[]};
}
test("Malay Japanese Dictionary tranche 01 translates 50 verified missing source entries with exact sense and example parity",()=>{
 const {window,entries}=load();
 const records=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms;
 let senseCount=0,exampleCount=0;
 for(const word of selected){
  const source=entries.find(item=>item.word===word),target=records[word];
  assert.ok(source,"Malay runtime source exists: "+word);
  assert.ok(target?.headword,"Japanese headword exists: "+word);
  assert.ok(target.breakdown,"Japanese morphology/context note exists: "+word);
  assert.ok(target.related,"Japanese related terms exist: "+word);
  const sourceSenses=Array.isArray(source.senses)&&source.senses.length?source.senses:[source];
  assert.equal(target.senses.length,sourceSenses.length,word+" source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=target.senses[index];
   assert.ok(/[ぁ-ゖァ-ヺ一-龯]/u.test(translated.definition||""),word+" Japanese definition "+index);
   const sourceExamples=Array.isArray(sense.examples)?sense.examples:[];
   assert.equal(translated.examples.length,sourceExamples.length,word+" source example count "+index);
   for(const example of translated.examples){assert.ok(/[ぁ-ゖァ-ヺ一-龯]/u.test(example),word+" Japanese example "+index);assert.ok(example.includes(word),word+" source headword preserved in example "+index);}
   senseCount++;exampleCount+=sourceExamples.length;
  });
 }
 assert.equal(selected.length,50);
 assert.equal(senseCount,50);
 assert.equal(exampleCount,50);
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"ms");
 assert.equal(coverage.totalEntries,3848);
 assert.equal(coverage.translatedEntries,1240);
 assert.equal(coverage.missingEntries,2608);
 assert.equal(coverage.totalSenses,3870);
 assert.equal(coverage.translatedSenses,1262);
 assert.equal(coverage.missingSenses,2608);
 assert.equal(coverage.complete,false);
});
