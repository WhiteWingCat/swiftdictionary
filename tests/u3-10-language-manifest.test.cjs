const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");

function manifest(code){
 return JSON.parse(fs.readFileSync("content/languages/"+code+"/manifest.json","utf8"));
}

test("Japanese manifest remains inactive and records all six directed preparation pairs",()=>{
 const ja=manifest("ja");
 assert.equal(ja.status,"inactive");
 assert.equal(ja.preparationOnly,true);
 assert.equal(ja.launchMilestone,"U4.0");
 assert.equal(ja.contentContract,"content/languages/ja/README.md");
 assert.equal(ja.contentValidator,"scripts/japanese/validate-japanese-content.mjs");
 assert.match(ja.linguisticFoundations.furiganaAlignment,/concatenate/);
 assert.match(ja.linguisticFoundations.translationProvenance,/per target language/);
 assert.equal(ja.translationPairRequirements["en-zh-ms-to-ja"].headwordProvenance,"translationProvenance.ja");
 assert.equal(ja.translationPairRequirements["en-zh-ms-to-ja"].senseProvenance,"senses[].translationProvenance.ja");
 assert.deepEqual(ja.translationTargets,["en","zh","ms"]);
 assert.deepEqual(ja.translationPairs.map(pair=>pair.sourceLanguageCode+"->"+pair.targetLanguageCode).sort(),
  ["en->ja","ja->en","ja->ms","ja->zh","ms->ja","zh->ja"]);
 for(const feature of Object.values(ja.packages)){
  assert.equal(feature.status,"not-started");
  assert.deepEqual(feature.files,[]);
 }
});

test("live language manifests agree with current translation and Production availability",()=>{
 const en=manifest("en"),zh=manifest("zh"),ms=manifest("ms");
 assert.deepEqual(en.translationTargets,["en","zh","ms"]);
 assert.ok(zh.translationTargets.includes("ms"),"Chinese-to-Malay package support is present");
 assert.equal(zh.packages.quiz.malaySupportTranslations.status,"available-for-live-community-review");
 assert.equal(zh.packages.quiz.malaySupportTranslations.translationRecordCount,208);
 assert.equal(ms.status,"active");
 assert.equal(ms.packages.dictionary.knownHeadwordCount,867);
 assert.equal(ms.packages.dailyLearning.catalogueCounts.dailyTopic,120);
 assert.equal(ms.packages.dailyLearning.catalogueCounts.dailyApplication,120);
 assert.equal(ms.packages.dailyLearning.catalogueCounts.dailyDiscovery,93);
 assert.equal(ms.packages.quiz.productionRelease.approvedInProduction,true);
 assert.equal(ms.packages.quiz.modelLicense,"CC-BY-4.0");
 assert.equal(ms.packages.quiz.modelLicensingStatus,"identified_cc_by_4.0_attribution_review_pending");
 assert.equal(ms.packages.flashcards.status,"production-active");
 assert.match(ms.packages.dictionary.editorialStatus,/post-release/);
 assert.match(ms.packages.quiz.editorialStatus,/post-release/);
});
