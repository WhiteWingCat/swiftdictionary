const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const source=fs.readFileSync(path.resolve(__dirname,"../daily-learning.js"),"utf8");

test("Daily Learning supports Japanese support-language text in content records",()=>{
  assert.match(source,/translationLanguage === "ja" \? \(window\.SwiftUILocalization\?\.translateCopy\(english\)\|\|english\)/);
  assert.match(source,/language==="ja"\?\["ja","japanese","translation","learning","en","zh","ms"\]/);
  for(const token of ["item.titleJa","item.bodyJa","question?.qJa","option?.ja","question?.explanationJa"])
    assert.ok(source.includes(token),token+" Japanese field is supported");
  assert.match(source,/translationLanguage==="ja"\?"日本語訳："/);
});

test("Daily Learning page headings use Japanese copy through the support-language selector",()=>{
  assert.match(source,/dailyLearningHeading: ja\?"毎日の学習"/);
  assert.match(source,/translationLanguage/);
  assert.doesNotMatch(source,/learningLanguage\s*=\s*["']ja["']/,
    "Japanese support-language selection must not activate a Japanese learning course");
});


test("Japanese Daily Learning translation packs cover all existing courses and preserve source fields",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const packs=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS;
  for(const [code,id] of [["en","topic-present-perfect-01"],["zh","zh-topic-tones-01"],["ms","ms-topic-greetings-01"]]){
    assert.ok(packs[code]?.[id],code+" has a Japanese Daily Learning topic");
    assert.match(packs[code][id].title,/[ぁ-ゖァ-ヺ一-龯]/u);
    assert.match(packs[code][id].body,/[ぁ-ゖァ-ヺ一-龯]/u);
  }
  assert.equal(packs.en["application-verb-patterns-01"].questions.length,2);
  assert.equal(packs.zh["zh-app-tones-01"].questions.length,2);
  assert.equal(packs.ms["ms-application-introduce-01"].questions.length,1);
  for(const [code,id] of [["en","topic-hedging-evidence-01"],["zh","zh-topic-negation-01"],["ms","ms-topic-wacana-01"]]){
    assert.ok(packs[code]?.[id],code+" has the second Japanese Daily Learning content tranche");
    assert.match(packs[code][id].title,/[ぁ-ゖァ-ヺ一-龯]/u);
    assert.match(packs[code][id].body,/[ぁ-ゖァ-ヺ一-龯]/u);
  }
  assert.equal(packs.zh["zh-app-measure-01"].questions.length,2);
  assert.equal(packs.zh["zh-app-word-order-01"].questions.length,2);
  assert.equal(packs.ms["ms-application-classifier-01"].questions.length,1);
  assert.equal(packs.ms["ms-application-register-01"].questions.length,1);
});

test("Daily Learning applies Japanese title, body, question, option and explanation fields",()=>{
  const runtime=fs.readFileSync(path.resolve(__dirname,"../daily-learning.js"),"utf8");
  const loader=fs.readFileSync(path.resolve(__dirname,"../js/core/content-loader.js"),"utf8");
  assert.ok(runtime.includes("applyJapaneseDailyLearningTranslations(language,{discovery:selected})"),"Daily Discovery pool receives Japanese overlays");
  for(const token of ["applyJapaneseDailyLearningTranslations","item.titleJa","item.bodyJa","question.qJa","question.explanationJa","ja}:{text:option,ja}","content.exampleJa","content.definitionJa","content.tipJa"])
    assert.ok(runtime.includes(token),token+" is wired");
  for(const pair of ["en|ja","zh|ja","ms|ja"]){
    const match=loader.match(new RegExp('"'+pair.replace("|","\\|")+'"\\s*:\\s*Object\\.freeze\\(\\{([\\s\\S]*?)\\}\\)'));
    assert.ok(match,pair+" pair is registered");
    assert.match(match[1],/dailyLearning:/);
    assert.ok(match[1].includes("japanese-daily-learning-translations.js"));
  }
});
