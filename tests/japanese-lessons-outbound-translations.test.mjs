import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const source=JSON.parse(fs.readFileSync("content/languages/ja/lessons/source-content.json","utf8"));
const translations=JSON.parse(fs.readFileSync("content/languages/ja/lessons/card-translations.json","utf8"));
const manifest=JSON.parse(fs.readFileSync("content/languages/ja/manifest.json","utf8"));
const targets=["en","zh","ms"];

test("Japanese lesson card translations cover every canonical lesson in all three target languages",()=>{
  assert.equal(translations.sourceContentVersion,source.contentVersion);
  assert.deepEqual(translations.targets,targets);
  assert.equal(translations.lessons && Object.keys(translations.lessons).length,source.lessons.length);
  for(const lesson of source.lessons){
    const record=translations.lessons[lesson.id];
    assert.ok(record,"Missing translated card: "+lesson.id);
    for(const target of targets){
      assert.ok(record[target],"Missing "+target+" card: "+lesson.id);
      assert.ok(record[target].title.trim(),"Missing "+target+" title: "+lesson.id);
      assert.ok(record[target].summary.trim(),"Missing "+target+" summary: "+lesson.id);
      assert.notEqual(record[target].title,lesson.title,"Untranslated "+target+" title: "+lesson.id);
      assert.notEqual(record[target].summary,lesson.summary,"Untranslated "+target+" summary: "+lesson.id);
    }
  }
});

test("card translation package does not mutate the Japanese source or practice answer keys",()=>{
  for(const lesson of source.lessons){
    const card=translations.lessons[lesson.id];
    assert.equal(card.en.title.length>0,true);
    for(const practice of lesson.practices){
      assert.ok(Number.isInteger(practice.answerIndex));
      assert.ok(practice.answerIndex>=0 && practice.answerIndex<practice.options.length);
    }
  }
  assert.equal(translations.coverage.translatedLessonCards,source.lessons.length*targets.length);
  assert.equal(translations.coverage.detailContentStatus,"pending");
});

test("Japanese lesson manifest accurately records card and detail translation status",()=>{
  const packageInfo=manifest.packages.lessons;
  assert.equal(packageInfo.translationCatalogue.translatedLessonCards,228);
  assert.deepEqual(packageInfo.translationCatalogue.targets,targets);
  for(const target of targets){
    const pair=manifest.translationPairs.find(item=>item.sourceLanguageCode==="ja"&&item.targetLanguageCode===target);
    assert.equal(pair.status,"in-progress-card-catalogue");
  }
  assert.match(packageInfo.translationOwnership,/authored separately in revision-aware repository content/);
  assert.equal(packageInfo.stagingPreview.translationsIncluded,false);
  assert.deepEqual(packageInfo.stagingPreview.translationTargetsPending,targets);
});
