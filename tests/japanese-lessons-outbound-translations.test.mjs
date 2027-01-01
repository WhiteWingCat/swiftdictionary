import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source=JSON.parse(fs.readFileSync("content/languages/ja/lessons/source-content.json","utf8"));
const translations=JSON.parse(fs.readFileSync("content/languages/ja/lessons/card-translations.json","utf8"));
const manifest=JSON.parse(fs.readFileSync("content/languages/ja/manifest.json","utf8"));
const details=JSON.parse(fs.readFileSync("content/languages/ja/lessons/detail-translations.json","utf8"));
const oldRuntime=fs.readFileSync("data/languages/japanese-lessons-outbound-translations.js","utf8");
const newRuntime=fs.readFileSync("data/japanese-lessons-u4.0-translations.js","utf8");
const lessonsRuntime=fs.readFileSync("lessons.js","utf8");
const contentLoader=fs.readFileSync("js/core/content-loader.js","utf8");
const targets=["en","zh","ms"];

test("Japanese lesson card translations cover every canonical lesson in all three target languages",()=>{
  assert.equal(translations.sourceContentVersion,source.contentVersion);
  assert.deepEqual(translations.sourceRevisions,Object.fromEntries(source.lessons.map(lesson=>[lesson.id,lesson.revision])));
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
  assert.equal(details.sourceContentVersion,source.contentVersion);
  assert.deepEqual(details.sourceRevisions,Object.fromEntries(source.lessons.map(lesson=>[lesson.id,lesson.revision])));
  assert.ok(details.coverage.fields.includes("examples.translation"));
  assert.deepEqual(details.targets,targets);
  assert.equal(details.coverage.translatedLessonDetails,219);
  assert.equal(Object.keys(details.lessons).length,73);
  for(const lesson of source.lessons.filter(item=>Object.hasOwn(details.lessons,item.id))){
    for(const target of targets){
      const translated=details.lessons[lesson.id][target];
      for(const field of ["topic","title","summary","explanation"])assert.ok(translated[field]?.trim(),`Missing ${target} ${field}: ${lesson.id}`);
      assert.notEqual(translated.title,lesson.title);
      assert.equal(translated.points.length,lesson.points.length);
      assert.equal(translated.examples.length,lesson.examples.length);
      translated.examples.forEach((value,index)=>assert.notEqual(value,lesson.examples[index].phrase,`Untranslated ${target} example: ${lesson.id} #${index+1}`));
      assert.equal(translated.mistakes.length,lesson.mistakes.length);
      assert.equal(translated.practices.length,lesson.practices.length);
      translated.examples.forEach(value=>assert.ok(value.trim()));
      translated.practices.forEach((practice,index)=>{
        assert.ok(practice.q.trim());
        assert.ok(practice.explanation.trim());
        assert.equal(lesson.practices[index].options.length>=3,true);
        assert.equal(Object.hasOwn(practice,"options"),false);
        assert.equal(Object.hasOwn(practice,"answerIndex"),false);
      });
    }
  }
  assert.equal(details.coverage.preserved.includes("practices.answerIndex"),true);
  assert.equal(details.coverage.lessons,73);
  assert.equal(details.coverage.targets,3);
});

test("Japanese lesson manifest accurately records card and detail translation status",()=>{
  const packageInfo=manifest.packages.lessons;
  assert.equal(packageInfo.translationCatalogue.translatedLessonCards,228);
  assert.equal(packageInfo.translationCatalogue.detailTranslatedLessons,76);
  assert.equal(packageInfo.translationCatalogue.detailTranslatedLessonRecords,228);
  assert.equal(packageInfo.translationCatalogue.remainingDetailLessons,0);
  assert.equal(packageInfo.translationCatalogue.sourceRevisionField,"sourceRevisions");
  assert.equal(packageInfo.translationCatalogue.revisionPinnedLessons,76);
  assert.deepEqual(packageInfo.translationCatalogue.targets,targets);
  for(const target of targets){
    const pair=manifest.translationPairs.find(item=>item.sourceLanguageCode==="ja"&&item.targetLanguageCode===target);
    assert.equal(pair.status,"complete");
  }
  assert.match(packageInfo.translationOwnership,/authored separately in revision-aware repository content/);
  assert.equal(packageInfo.stagingPreview.translationsIncluded,true);
  assert.deepEqual(packageInfo.stagingPreview.translationTargetsPending,[]);
  assert.deepEqual(packageInfo.stagingPreview.translationTargetsPartial,[]);
});

test("Japanese outbound runtime combines existing and new detail translations with all card translations",()=>{
  const sandbox={window:{}};
  vm.runInNewContext(oldRuntime,sandbox);
  vm.runInNewContext(newRuntime,sandbox);
  const detailed=sandbox.window.SWIFT_JAPANESE_LESSON_TRANSLATIONS_BY_TARGET;
  const cards=sandbox.window.SWIFT_JAPANESE_LESSON_CARD_TRANSLATIONS_BY_TARGET;
  for(const target of targets){
    for(const id of ["ja.lesson.n5.greetings","ja.lesson.n5.self-introduction","ja.lesson.n5.copula","ja.lesson.n5.kore-sore","ja.lesson.n5.particles-ni-de","ja.lesson.n5.time","ja.lesson.n5.mas-form","ja.lesson.n5.adjectives","ja.lesson.n5.requests","ja.lesson.n5.plans","ja.lesson.n5.existence","ja.lesson.n5.object-particle","ja.lesson.n5.desire","ja.lesson.n5.ongoing-action","ja.lesson.n5.from-until","ja.lesson.n4.past-events","ja.lesson.n4.plain-forms","ja.lesson.n4.comparisons","ja.lesson.n4.counters","ja.lesson.n4.giving-receiving","ja.lesson.n4.tari-tari","ja.lesson.n4.ability","ja.lesson.n4.opinions","ja.lesson.n4.reasons","ja.lesson.n4.prohibition","ja.lesson.n4.experience","ja.lesson.n4.prepare-in-advance","ja.lesson.n4.not-necessary","ja.lesson.n4.advice","ja.lesson.n4.only-left","ja.lesson.n3.conditionals","ja.lesson.n3.causative","ja.lesson.n3.causative-passive","ja.lesson.n3.honorifics","ja.lesson.n3.indirect-quotation","ja.lesson.n3.purpose-result","ja.lesson.n3.contrast","ja.lesson.n3.tendency","ja.lesson.n3.regret","ja.lesson.n3.certainty","ja.lesson.n3.expectation","ja.lesson.n3.no-need","ja.lesson.n3.logical-conclusion","ja.lesson.n3.even-if","ja.lesson.n3.proportional-change","ja.lesson.n3.in-other-words","ja.lesson.n2.although","ja.lesson.n2.not-necessarily","ja.lesson.n2.no-choice","ja.lesson.n2.according-to","ja.lesson.n2.regarding","ja.lesson.n2.accompanying","ja.lesson.n2.when-tried","ja.lesson.n2.risk","ja.lesson.n2.after-long-effort","ja.lesson.n2.based-on","ja.lesson.n2.not-only","ja.lesson.n2.far-from","ja.lesson.n2.merely","ja.lesson.n2.nothing-but","ja.lesson.n2.prior-to","ja.lesson.n2.in-doing","ja.lesson.n2.based-on-fact","ja.lesson.n2.unless","ja.lesson.n2.as-expected","ja.lesson.n2.if-possible","ja.lesson.n1.to-the-point","ja.lesson.n1.forced-to","ja.lesson.n1.taking-into-account","ja.lesson.n1.combined-with","ja.lesson.n1.in-line-with","ja.lesson.n1.regardless","ja.lesson.n1.nevertheless","ja.lesson.n1.alongside","ja.lesson.n1.cannot-help","ja.lesson.n1.inevitable-reaction"]){
      assert.ok(detailed[target][id],"Missing runtime detail overlay "+target+" "+id);
    }
    for(const lesson of source.lessons){
      const translated=detailed[target][lesson.id];
      assert.ok(translated,`Missing combined detail overlay ${target} ${lesson.id}`);
      for(const field of ["topic","title","summary","explanation"])assert.ok(translated[field]?.trim(),`Missing combined ${target} ${field}: ${lesson.id}`);
      for(const [field,values] of [["points",translated.points],["examples",translated.examples],["mistakes",translated.mistakes],["practices",translated.practices]])assert.equal(values?.length,field==="examples"?lesson.examples.length:field==="practices"?lesson.practices.length:lesson[field].length,`Combined ${target} ${field} count mismatch: ${lesson.id}`);
      translated.practices.forEach((practice,index)=>{assert.ok(practice.q?.trim());assert.ok(practice.explanation?.trim());assert.equal(Object.hasOwn(practice,"answerIndex"),false);if(Object.hasOwn(practice,"options"))assert.equal(JSON.stringify(practice.options),JSON.stringify(lesson.practices[index].options));if(Object.hasOwn(practice,"answer"))assert.equal(practice.answer,lesson.practices[index].answerIndex);});
    }
    assert.equal(Object.keys(cards[target]).length,76);
    for(const lesson of source.lessons)assert.ok(cards[target][lesson.id]?.title&&cards[target][lesson.id]?.summary);
  }
});

test("Japanese Lessons runtime and content loader apply outbound target overlays without replacing source options",()=>{
  assert.match(contentLoader,/data\/japanese-lessons-u4\.0-translations\.js\?v=4\.0\.0-ja-outbound2/);
  assert.match(lessonsRuntime,/SWIFT_JAPANESE_LESSON_TRANSLATIONS_BY_TARGET\?\.\[translationLanguage\]/);
  assert.match(lessonsRuntime,/SWIFT_JAPANESE_LESSON_CARD_TRANSLATIONS_BY_TARGET\?\.\[translationLanguage\]/);
  assert.match(lessonsRuntime,/japaneseOutbound\?\.practices/);
  assert.match(lessonsRuntime,/options:order\.map\(j=>practiceValue\(q\.options\[j\]/);
});
