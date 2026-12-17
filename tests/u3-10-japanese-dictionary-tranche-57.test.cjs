const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const files=[
 "data/languages/chinese-dictionary.js","data/chinese-characters.js",
 "data/chinese-dictionary-u3-5.js",
 ...Array.from({length:8},(_,i)=>`data/chinese-dictionary-u3-5-tranche${i+6}.js`),
 "data/chinese-dictionary-u3-5-reading-overrides.js",
 "data/languages/japanese-dictionary-translations.js",
 "js/core/dictionary-translation-overlay.js"
];
const words=["绩","加","检","件","健","讲","交","饺","接","街","节","借","斤","近","经","睛","静","久","酒","举","句","青","轻","清","情","晴","秋","求","取","全","确","然","让","如","入","声","实","使","示","市","适","室","收","受","舒","顺","司","思","算","虽","随","所","态","堂","讨","套","特","疼","题","铁","庭","停","挺","推","原","愿","越","运","咱","澡"];
function load(){const window={};const sandbox={window,console:{log(){},info(){},warn(){},error(){}}};for(const relative of files)vm.runInNewContext(fs.readFileSync(path.join(root,relative),"utf8"),sandbox,{filename:relative});return window;}
test("tranche 57 adds 70 unique source-linked Simplified Chinese Japanese translations",()=>{
 const window=load();
 const source=[...(window.SWIFT_CHINESE_BASE_DICTIONARY||[]),...(window.SWIFT_CHINESE_WORDS||[])];
 const byWord=new Map(source.map(entry=>[String(entry.word),entry]));
 const overlay=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.zh;
 assert.equal(words.length,70);
 for(const word of words){
  const entry=byWord.get(word),record=overlay[word];
  assert.ok(entry,"source entry exists: "+word);
  assert.ok(record?.headword,"Japanese headword exists: "+word);
  const senses=Array.isArray(entry.senses)&&entry.senses.length?entry.senses:[entry];
  assert.equal(record.senses.length,senses.length,word+" sense parity");
  senses.forEach((sense,index)=>{
   assert.match(record.senses[index].definition,/[ぁ-ゖァ-ヺ一-龯]/u,word+" Japanese definition");
   const examples=sense.examples||entry.examples||[];
   assert.equal(record.senses[index].examples.length,examples.length,word+" example parity");
   record.senses[index].examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,word+" Japanese example"));
  });
 }
 const entries=[...new Map(source.map(entry=>[String(entry.word),entry])).values()];
 const coverage=window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries,"zh");
 assert.equal(coverage.translatedEntries,641);
 assert.equal(coverage.missingEntries,1069);
});
