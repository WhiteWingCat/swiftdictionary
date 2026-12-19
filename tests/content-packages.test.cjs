const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
global.window={};
require("../js/core/language-registry.js");
require("../js/core/content-contracts.js");
require("../js/core/translation-registry.js");
require("../js/core/content-packages.js");
const packages=window.SWIFT_CONTENT_PACKAGES;

test("content packages preserve language-owned source arrays without mutating them",()=>{
 const entries=[{word:"hello",course:"en",definition:"A greeting."}];
 const p=packages.createPackage({languageCode:"en",contentVersion:"legacy-u2.9.1",content:{dictionary:{entries}}});
 assert.equal(p.dictionary.entries.length,1);
 assert.equal(p.dictionary.entries[0].headword,"hello");
 assert.equal(p.dictionary.entries[0].languageCode,"en");
 assert.equal(p.dictionary.entries[0].senses[0].definition,"A greeting.");
 assert.equal(p.dictionary.entries[0].legacySource,entries[0]);
 assert.equal(p.languageCode,"en");
 assert.equal(entries[0].word,"hello");
});
test("Phase 3 Malay content package inherits the feature-build active status",()=>{
 const p=packages.createPackage({languageCode:"ms",contentVersion:"3.0.0-draft"});
 assert.equal(p.status,"active");
 assert.deepEqual(p.dictionary.entries,[]);
});
test("unknown language package is rejected",()=>{
 assert.throws(()=>packages.createPackage({languageCode:"xx",contentVersion:"1"}),/Unknown language/);
});

test("lesson and Daily Learning records retain source identity and difficulty metadata",()=>{
 const lesson={id:"en.lesson.basics",difficulty:"beginner",title:"Basics"};
 const daily={id:"en.daily.topic.1",title:"Daily topic"};
 const p=packages.createPackage({languageCode:"en",contentVersion:"1.0.0",content:{lessons:{permanent:[{...lesson,legacySource:lesson}]},dailyLearning:{topics:[daily]}}});
 assert.equal(p.lessons.permanent[0].difficulty,"beginner");
 assert.equal(p.lessons.permanent[0].legacySource,lesson);
 assert.equal(p.dailyLearning.topics[0].legacySource,daily);
});

test("incremental package merges reuse unchanged feature records to limit allocations",()=>{
 packages.remove("en");
 const first=packages.createPackage({
  languageCode:"en",contentVersion:"u3.2-test",
  content:{
   dictionary:{entries:[{word:"water",definition:"A clear liquid."}]},
   lessons:{permanent:[{id:"en.lesson.1",title:"Basics"}]},
   dailyLearning:{topics:[{id:"en.daily.1",title:"Daily"}]}
  }
 });
 const second=packages.mergePackage({
  languageCode:"en",contentVersion:"u3.2-test",
  content:{flashcards:{source:{type:"test"},cards:[{id:"card-1"}]}}
 });
 assert.strictEqual(second.dictionary,first.dictionary);
 assert.strictEqual(second.lessons,first.lessons);
 assert.strictEqual(second.dailyLearning,first.dailyLearning);
 assert.notStrictEqual(second.flashcards,first.flashcards);
 assert.equal(second.flashcards.cards.length,1);

 const third=packages.mergePackage({
  languageCode:"en",contentVersion:"u3.2-test",
  content:{lessons:{permanent:[{id:"en.lesson.2",title:"More"}]}}
 });
 assert.strictEqual(third.dictionary,second.dictionary);
 assert.strictEqual(third.flashcards,second.flashcards);
 assert.notStrictEqual(third.lessons,second.lessons);
 assert.equal(third.lessons.permanent[0].id,"en.lesson.2");
});

test("same-language lesson targets skip self-translation registration",()=>{
 const translations={"en.lesson.one":{title:"Translated title"}};
 const same=packages.createPackage({
  languageCode:"en",translationLanguageCode:"en",contentVersion:"u3.2-test",
  content:{lessons:{permanent:[],translations}}
 });
 assert.equal(same.lessons.translations.length,0);
 assert.strictEqual(same.lessons.legacyTranslations,translations);
 const changed=packages.mergePackage({
  languageCode:"en",translationLanguageCode:"zh",contentVersion:"u3.2-test",
  content:{lessons:{permanent:[],translations}}
 });
 assert.equal(changed.lessons.translations.length,1);
 assert.equal(window.SWIFT_TRANSLATION_REGISTRY.get("en.lesson.one","en","zh").content.title,"Translated title");
});

test("Japanese legacy headwords receive collision-safe Unicode IDs and directed translation records",()=>{
 const p=packages.createPackage({
  languageCode:"ja",translationLanguageCode:"en",contentVersion:"u3.10-preparation-fixture",
  content:{dictionary:{entries:[{
   word:"食べる",reading:"たべる",partOfSpeech:["verb"],conjugationClass:"ichidan",
   furigana:[{surface:"食",reading:"た"},{surface:"べる",reading:"べる"}],
   jlpt:{band:"N5",classification:"estimated",confidence:"medium",rationale:"Common foundational verb."},
   forms:[{surface:"食べます",reading:"たべます",formType:"polite"}],
   examples:[{sentence:"りんごを食べます。",reading:"りんごをたべます。",translations:{en:"I eat an apple.",zh:"我吃苹果。",ms:"Saya makan epal."}}],
   headwordTranslations:{en:"to eat",zh:"吃",ms:"makan"},
   provenance:{sourceType:"owner-authored",sourceName:"Owner source",license:"owner-original",licenseStatus:"owner-original",attribution:"SwiftDictionary"},
   translationProvenance:{
    en:{sourceType:"model-assisted",sourceName:"Model output",modelName:"GPT",modelVersion:"test",generatedAt:"2026-12-14",license:"verified-output",licenseStatus:"verified"},
    zh:{sourceType:"owner-authored",sourceName:"Owner translation",license:"owner-original",licenseStatus:"owner-original",attribution:"SwiftDictionary"},
    ms:{sourceType:"owner-authored",sourceName:"Owner translation",license:"owner-original",licenseStatus:"owner-original",attribution:"SwiftDictionary"}
   },
   humanReviewStatus:"post-release-pending",
   senses:[{definition:"To eat.",translations:{en:"To eat.",zh:"吃",ms:"Makan."}}]
  }]}}
 });
 const entry=p.dictionary.entries[0];
 assert.equal(entry.id,"legacy.ja.dictionary.98df-3079-308b.entry");
 assert.equal(entry.headwordTranslations.en,"to eat");
 assert.equal(entry.word,"食べる");
 assert.equal(entry.reading,"たべる");
 assert.equal(entry.pronunciation.system,"kana-reading");
 assert.equal(entry.pronunciation.value,"たべる");
 assert.deepEqual(entry.partOfSpeech,["verb"]);
 assert.equal(entry.conjugationClass,"ichidan");
 assert.equal(entry.furigana.map(segment=>segment.surface).join(""),"食べる");
 assert.equal(entry.forms[0].surface,"食べます");
 assert.equal(entry.examples[0].translations.ms,"Saya makan epal.");
 assert.equal(entry.jlpt.band,"N5");
 assert.equal(entry.provenance.sourceName,"Owner source");
 assert.equal(entry.translationProvenance.en.modelName,"GPT");
 assert.equal(entry.translationProvenance.ms.sourceType,"owner-authored");
 assert.equal(entry.humanReviewStatus,"post-release-pending");
 assert.notEqual(entry.provenance,entry.legacySource.provenance);
 assert.notEqual(entry.translationProvenance,entry.legacySource.translationProvenance);
 assert.notEqual(entry.translationProvenance.en,entry.legacySource.translationProvenance.en);
 assert.equal(window.SWIFT_TRANSLATION_REGISTRY.get(entry.id,"ja","en").provenance.modelName,"GPT");
 assert.equal(window.SWIFT_TRANSLATION_REGISTRY.get(entry.senses[0].id,"ja","ms").provenance.sourceType,"owner-authored");
 assert.deepEqual(
  [...new Set(p.dictionary.translations.map(record=>record.targetLanguageCode))].sort(),
  ["en","ms","zh"]
 );
 assert.equal(window.SWIFT_TRANSLATION_REGISTRY.get(entry.id,"ja","en").content.headword,"to eat");
 assert.equal(window.SWIFT_TRANSLATION_REGISTRY.get(entry.senses[0].id,"ja","ms").content.definition,"Makan.");
 assert.equal(window.SWIFT_LANGUAGE_REGISTRY.get("ja").status,"inactive");
});


test("English Chinese and Malay packages register their directed Japanese headword and sense translations",()=>{
 const provenance={
  sourceType:"model-assisted",sourceName:"Japanese translation fixture",
  modelName:"GPT",modelVersion:"test",generatedAt:"2026-12-14",
  license:"verified-output",licenseStatus:"verified"
 };
 for(const sourceLanguageCode of ["en","zh","ms"]){
  const p=packages.createPackage({
   languageCode:sourceLanguageCode,contentVersion:"u3.10-directed-ja-fixture",
   content:{dictionary:{entries:[{
    id:"u3.10."+sourceLanguageCode+".ja.headword",
    word:sourceLanguageCode==="zh"?"吃":sourceLanguageCode==="ms"?"makan":"eat",
    headwordTranslations:{ja:"食べる"},
    translationProvenance:{ja:provenance},
    senses:[{
     id:"u3.10."+sourceLanguageCode+".ja.sense",
     definition:"Source-language meaning.",
     translations:{ja:"食べる"},
     translationProvenance:{ja:provenance}
    }]
   }]}}
  });
  const entry=p.dictionary.entries[0];
  const headword=window.SWIFT_TRANSLATION_REGISTRY.get(entry.id,sourceLanguageCode,"ja");
  const sense=window.SWIFT_TRANSLATION_REGISTRY.get(entry.senses[0].id,sourceLanguageCode,"ja");
  assert.equal(headword.content.headword,"食べる",sourceLanguageCode+" headword translation");
  assert.equal(sense.content.definition,"食べる",sourceLanguageCode+" sense translation");
  assert.equal(headword.provenance.modelName,"GPT",sourceLanguageCode+" target-specific headword provenance");
  assert.equal(sense.provenance.modelVersion,"test",sourceLanguageCode+" target-specific sense provenance");
 }
});


test("Japanese-connected translations reject missing field-level provenance before registering any pair",()=>{
 const senseProvenance={
  sourceType:"owner-authored",sourceName:"Owner translation",
  license:"owner-original",licenseStatus:"owner-original",attribution:"SwiftDictionary"
 };
 const missingSenseId="u3.10.en.ja.missing-sense-provenance";
 assert.throws(()=>packages.createPackage({
  languageCode:"en",contentVersion:"u3.10-missing-sense-provenance",
  content:{dictionary:{entries:[{
   id:"u3.10.en.ja.missing-sense-headword",
   word:"eat",headwordTranslations:{ja:"食べる"},
   translationProvenance:{ja:senseProvenance},
   senses:[{id:missingSenseId,definition:"To eat.",translations:{ja:"食べる"}}]
  }]}}
 }),/Japanese-connected sense translations require target-specific provenance/);
 assert.equal(window.SWIFT_TRANSLATION_REGISTRY.get("u3.10.en.ja.missing-sense-headword","en","ja"),null,
  "preflight must not leave a headword translation registered when a sense fails");

 assert.throws(()=>packages.createPackage({
  languageCode:"en",contentVersion:"u3.10-missing-headword-provenance",
  content:{dictionary:{entries:[{
   id:"u3.10.en.ja.missing-headword-provenance",
   word:"eat",headwordTranslations:{ja:"食べる"},
   translationProvenance:{
    sourceType:"owner-authored",sourceName:"Generic but not target-specific",
    license:"owner-original",licenseStatus:"owner-original",attribution:"SwiftDictionary"
   },
   senses:[{
    id:"u3.10.en.ja.sense-provenance",
    definition:"To eat.",translations:{ja:"食べる"},
    translationProvenance:{ja:senseProvenance}
   }]
  }]}}
 }),/Japanese-connected headword translations require target-specific provenance/);
 assert.equal(window.SWIFT_TRANSLATION_REGISTRY.get("u3.10.en.ja.missing-headword-provenance","en","ja"),null);
});


test("legacy single-record provenance remains compatible for non-Japanese translations",()=>{
 const p=packages.createPackage({
  languageCode:"en",contentVersion:"u3.10-legacy-provenance-fixture",
  content:{dictionary:{entries:[{
   id:"u3.10.en.zh.legacy-provenance",word:"hello",
   headwordTranslations:{zh:"你好"},
   translationProvenance:{
    sourceType:"owner-authored",sourceName:"Legacy shared translation provenance",
    license:"owner-original",licenseStatus:"owner-original",attribution:"SwiftDictionary"
   }
  }]}}
 });
 const record=window.SWIFT_TRANSLATION_REGISTRY.get("u3.10.en.zh.legacy-provenance","en","zh");
 assert.equal(record.provenance.sourceName,"Legacy shared translation provenance");
});


test("Japanese-connected example translations require target-specific provenance",()=>{
 const exampleId="u3.10.en.ja.example-provenance";
 const missing=packages.createPackage.bind(packages);
 assert.throws(()=>missing({
  languageCode:"en",contentVersion:"u3.10-example-provenance-missing",
  content:{dictionary:{entries:[{
   id:"u3.10.en.example-provenance-missing",word:"hello",
   examples:[{sentence:"Hello.",translations:{ja:"こんにちは。"}}]
  }]}}
 }),/Japanese-connected example translations require target-specific provenance/);

 const entryProvenance={
  ja:{
   sourceType:"owner-authored",sourceName:"Owner example translation",
   license:"owner-original",licenseStatus:"owner-original",attribution:"SwiftDictionary"
  }
 };
 packages.createPackage({
  languageCode:"en",contentVersion:"u3.10-example-provenance-valid",
  content:{dictionary:{entries:[{
   id:exampleId,word:"hello",
   translationProvenance:entryProvenance,
   examples:[{sentence:"Hello.",translations:{ja:"こんにちは。"}}]
  }]}}
 });
});

test("Japanese-connected nested sense examples require target-specific provenance before any pair is registered",()=>{
 const entryId="u3.10.en.ja.nested-example-headword";
 const senseId="u3.10.en.ja.nested-example-sense";
 assert.throws(()=>packages.createPackage({
  languageCode:"en",contentVersion:"u3.10-nested-example-provenance-missing",
  content:{dictionary:{entries:[{
   id:entryId,word:"hello",
   senses:[{
    id:senseId,definition:"A greeting.",translations:{ja:"挨拶"},
    translationProvenance:{ja:{
     sourceType:"owner-authored",sourceName:"Owner sense translation",
     license:"owner-original",licenseStatus:"owner-original",attribution:"SwiftDictionary"
    }},
    examples:[{sentence:"Hello.",translations:{ja:"こんにちは。"}}]
   }]
  }]}}
 }),/Japanese-connected example translations require target-specific provenance/);
 assert.equal(window.SWIFT_TRANSLATION_REGISTRY.get(entryId,"en","ja"),null,
  "no headword translation should be registered for the example-only fixture");
 assert.equal(window.SWIFT_TRANSLATION_REGISTRY.get(senseId,"en","ja"),null,
  "example validation must finish before the sense translation is registered");
});

test("selected Dictionary target registers only that target instead of eagerly processing every language",()=>{
 const provenance={sourceType:"model-assisted",sourceName:"Selected-target test",modelName:"GPT",modelVersion:"test",generatedAt:"2026-12-19",license:"verified-output",licenseStatus:"verified"};
 const p=packages.createPackage({
  languageCode:"en",translationLanguageCode:"ja",contentVersion:"u4.0-selected-target-test",
  content:{dictionary:{entries:[{
   id:"u4.0.selected-target.headword",word:"learn",
   headwordTranslations:{ja:"学ぶ",zh:"学习",ms:"belajar"},
   translationProvenance:{ja:provenance},
   senses:[{id:"u4.0.selected-target.sense",definition:"To gain knowledge.",translations:{ja:"知識や技能を身につける。"},translationProvenance:{ja:provenance}}]
  }]}}
 });
 assert.deepEqual([...new Set(p.dictionary.translations.map(record=>record.targetLanguageCode))],["ja"]);
 assert.equal(window.SWIFT_TRANSLATION_REGISTRY.get("u4.0.selected-target.headword","en","ja").content.headword,"学ぶ");
 assert.equal(window.SWIFT_TRANSLATION_REGISTRY.get("u4.0.selected-target.sense","en","ja").content.definition,"知識や技能を身につける。");
 assert.equal(window.SWIFT_TRANSLATION_REGISTRY.get("u4.0.selected-target.headword","en","zh"),null);
 assert.equal(window.SWIFT_TRANSLATION_REGISTRY.get("u4.0.selected-target.headword","en","ms"),null);
});
