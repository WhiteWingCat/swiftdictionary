const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
function load(){
 const window={},sandbox={window};
 for(const file of ["data/languages/malay-dictionary.js","data/malay-word-families-u3-7.js"])vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
 vm.runInNewContext(fs.readFileSync(path.join(root,"data/languages/japanese-dictionary-translations.js"),"utf8"),sandbox,{filename:"japanese-dictionary-translations.js"});
 const translations=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms;
 for(let i=1;i<=50;i++){
  const file="data/languages/japanese-malay-dictionary-tranche-"+String(i).padStart(2,"0")+".js";
  vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
 }
 const previous=new Set(Object.keys(window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms));
 for(let i=51;i<=54;i++){
  const file="data/languages/japanese-malay-dictionary-tranche-"+String(i).padStart(2,"0")+".js";
  vm.runInNewContext(fs.readFileSync(path.join(root,file),"utf8"),sandbox,{filename:file});
 }
 vm.runInNewContext(fs.readFileSync(path.join(root,"js/core/dictionary-translation-overlay.js"),"utf8"),sandbox,{filename:"dictionary-translation-overlay.js"});
 return {window,entries:window.SWIFT_MALAY_DICTIONARY||[],previous};
}
test("Malay Japanese tranches 51–54 complete the remaining 159 source-linked entries",()=>{
 const {window,entries,previous}=load();
 const translations=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms;
 const added=Object.keys(translations).filter(word=>!previous.has(word));
 assert.equal(added.length,159,"newly translated headword count");
 for(const word of added){
  const source=entries.find(item=>item.word===word);
  const target=translations[word];
  assert.ok(source,"source entry exists: "+word);
  assert.ok(target?.headword,"Japanese headword: "+word);
  assert.ok(target.breakdown&&target.related,"Japanese detail metadata: "+word);
  const sourceSenses=source.senses?.length?source.senses:[source];
  assert.equal(target.senses.length,sourceSenses.length,word+" source sense count");
  sourceSenses.forEach((sense,index)=>{
   const translated=target.senses[index],examples=sense.examples||[];
   assert.match(translated.definition,/[ぁ-ゖァ-ヺ一-龯]/u,word+" Japanese definition");
   assert.equal(translated.examples.length,examples.length,word+" source example count");
   translated.examples.forEach(example=>{
    assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,word+" Japanese example");
    assert.ok(example.includes(word),word+" source headword retained in example");
   });
  });
 }
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"ms");
 assert.equal(coverage.totalEntries,3848);
 assert.equal(coverage.translatedEntries,3848);
 assert.equal(coverage.missingEntries,0);
 assert.equal(coverage.totalSenses,3870);
 assert.equal(coverage.translatedSenses,3870);
 assert.equal(coverage.missingSenses,0);
 assert.equal(coverage.complete,true);
});
