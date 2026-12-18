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


test("Japanese English Daily Learning third tranche covers ten topics and ten applications",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.en;
  const topics=[
    "topic-sentence-order-01","topic-collocations-01","topic-present-routines-01",
    "topic-present-continuous-01","topic-past-continuous-01","topic-prepositions-time-01",
    "topic-pronouns-01","topic-articles-the-01","topic-quantity-many-much-01","topic-everyday-vocabulary-01"
  ];
  const applications=[
    "application-articles-01","application-quantity-01","application-say-tell-01",
    "application-collocations-01","application-present-routine-02","application-present-continuous-02",
    "application-past-continuous-02","application-prepositions-time-01","application-pronouns-01",
    "application-articles-the-02"
  ];
  for(const id of topics){
    const item=pack[id];
    assert.ok(item,id+" exists");
    for(const field of ["title","body","example"])assert.match(item[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
  }
  for(const id of applications){
    const item=pack[id];
    assert.ok(item,id+" exists");
    assert.equal(item.questions.length,2,id+" preserves its two source questions");
    for(const [index,question] of item.questions.entries()){
      assert.match(question.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" question "+index+" is Japanese");
      assert.match(question.explanation,/[ぁ-ゖァ-ヺ一-龯]/u,id+" explanation "+index+" is Japanese");
      assert.equal(question.options.length,3,id+" question "+index+" preserves its three options");
    }
  }
});


test("Japanese Chinese Daily Learning translates all six topics and seven applications",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.zh;
  const topics=["zh-topic-tones-01","zh-topic-pinyin-01","zh-topic-word-order-01","zh-topic-measure-01","zh-topic-negation-01","zh-topic-question-01"];
  const apps=["zh-app-tones-01","zh-app-measure-01","zh-app-word-order-01","zh-app-negation-01","zh-app-questions-01","zh-app-time-01","zh-app-le-01"];
  for(const id of topics){
    assert.ok(pack[id],id+" exists");
    assert.match(pack[id].title,/[ぁ-ゖァ-ヺ一-龯]/u);
    assert.match(pack[id].body,/[ぁ-ゖァ-ヺ一-龯]/u);
  }
  for(const id of apps){
    assert.ok(pack[id],id+" exists");
    assert.equal(pack[id].questions.length,2,id+" preserves two questions");
    for(const [index,q] of pack[id].questions.entries()){
      assert.match(q.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" question "+index+" is Japanese");
      assert.match(q.explanation,/[ぁ-ゖァ-ヺ一-龯]/u,id+" explanation "+index+" is Japanese");
      assert.equal(q.options.length,4,id+" question "+index+" preserves four options");
    }
  }
});


test("Japanese Malay Daily Learning second tranche covers ten topics and ten applications",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.ms;
  const topics=[
    "ms-topic-family-roles-02","ms-topic-home-spaces-02","ms-topic-food-meals-02",
    "ms-topic-time-duration-02","ms-topic-meN-prefix-02","ms-topic-voice-forms-02",
    "ms-topic-prepositions-02","ms-topic-paragraph-cohesion-02","ms-topic-argument-evidence-02",
    "ms-topic-home-chores-03"
  ];
  const applications=[
    "ms-application-describe-home-02","ms-application-daily-plan-02","ms-application-food-order-02",
    "ms-application-give-directions-02","ms-application-edit-affixes-02",
    "ms-application-summarise-notice-02","ms-application-compare-viewpoints-02",
    "ms-application-formal-email-02","ms-application-evaluate-source-02","ms-application-revise-argument-02"
  ];
  for(const id of topics){
    const item=pack[id];
    assert.ok(item,id+" exists");
    assert.match(item.title,/[ぁ-ゖァ-ヺ一-龯]/u);
    assert.match(item.body,/[ぁ-ゖァ-ヺ一-龯]/u);
    assert.match(item.example,/[ぁ-ゖァ-ヺ一-龯]/u);
  }
  for(const id of applications){
    const item=pack[id];
    assert.ok(item,id+" exists");
    assert.equal(item.questions.length,1,id+" preserves its source question count");
    const q=item.questions[0];
    assert.match(q.q,/[ぁ-ゖァ-ヺ一-龯]/u);
    assert.match(q.explanation,/[ぁ-ゖァ-ヺ一-龯]/u);
    assert.equal(q.options.length,4,id+" preserves four options");
  }
});


test("Japanese adaptive Revision translates English review topics and preserves question shape",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const revision=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.en.revision;
  for(const id of ["verb-tenses","sentence-basics","nouns-and-articles","nouns-and-quantity","collocations"]){
    const item=revision[id];
    assert.ok(item,id+" Japanese Revision material exists");
    assert.match(item.title,/[ぁ-ゖァ-ヺ一-龯]/u);
    assert.equal(item.questions.length,2,id+" retains both source questions");
    for(const question of item.questions){
      assert.match(question.q,/[ぁ-ゖァ-ヺ一-龯]/u);
      assert.equal(question.options.length,3);
      assert.match(question.explanation,/[ぁ-ゖァ-ヺ一-龯]/u);
    }
  }
  const runtime=fs.readFileSync(path.resolve(__dirname,"../daily-learning.js"),"utf8");
  for(const token of ["records.revision","material.titleJa","material.examplesJa","titleJa:\"復習：\"","bodyJa:\"学習履歴に基づいて選ばれた短い復習です。\""])
    assert.ok(runtime.includes(token),token+" is applied to adaptive Revision");
});


test("Japanese Malay Daily Learning third tranche covers ten more topics and applications",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.ms;
  const topics=[
    "ms-topic-school-items-03","ms-topic-weather-03","ms-topic-clothing-03",
    "ms-topic-health-routine-03","ms-topic-public-places-03","ms-topic-measure-quantities-03",
    "ms-topic-comparatives-03","ms-topic-conditional-sentences-03","ms-topic-reported-speech-03",
    "ms-topic-paragraph-transitions-03"
  ];
  const applications=[
    "ms-application-plan-day-03","ms-application-choose-clothing-03","ms-application-school-request-03",
    "ms-application-public-service-03","ms-application-health-habit-03","ms-application-quantity-measure-03",
    "ms-application-comparison-03","ms-application-condition-03","ms-application-paraphrase-03",
    "ms-application-transition-03"
  ];
  for(const id of topics){
    const item=pack[id];
    assert.ok(item,id+" exists");
    for(const field of ["title","body","example"])assert.match(item[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
  }
  for(const id of applications){
    const item=pack[id];
    assert.ok(item,id+" exists");
    assert.equal(item.questions.length,1,id+" preserves its source question count");
    const q=item.questions[0];
    assert.match(q.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt is Japanese");
    assert.match(q.explanation,/[ぁ-ゖァ-ヺ一-龯]/u,id+" explanation is Japanese");
    assert.equal(q.options.length,4,id+" preserves four options");
    q.options.forEach(option=>assert.ok(option&&String(option).trim(),id+" preserves its answer options"));
  }
});


test("Japanese English Daily Learning fourth tranche covers advanced topics and applications",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.en;
  const topics=[
    "topic-everyday-vocabulary-02","topic-phrasal-verbs-01","topic-phrasal-verbs-02",
    "topic-word-formation-01","topic-word-formation-02","topic-conditionals-01",
    "topic-conditionals-02","topic-advanced-inversion-01","topic-advanced-modals-01","topic-idioms-01"
  ];
  const applications=[
    "application-many-much-02","application-everyday-vocabulary-02","application-frequency-01",
    "application-phrasal-separable-02","application-phrasal-meaning-02","application-word-family-02",
    "application-prefix-02","application-first-conditional-02","application-second-conditional-02",
    "application-modals-02"
  ];
  for(const id of topics){
    const item=pack[id];
    assert.ok(item,id+" exists");
    for(const field of ["title","body","example"])assert.match(item[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
  }
  for(const id of applications){
    const item=pack[id];
    assert.ok(item,id+" exists");
    assert.equal(item.questions.length,2,id+" preserves two questions");
    for(const [index,q] of item.questions.entries()){
      assert.match(q.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" question "+index+" is Japanese");
      assert.match(q.explanation,/[ぁ-ゖァ-ヺ一-龯]/u,id+" explanation "+index+" is Japanese");
      assert.equal(q.options.length,3,id+" preserves three options");
      q.options.forEach(option=>assert.ok(option&&String(option).trim(),id+" preserves source answer options"));
    }
  }
});


test("Japanese English Daily Learning final tranche completes all source topics and applications",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.en;
  const topics=["topic-idioms-02","topic-academic-01","topic-academic-02","topic-precise-vocabulary-01","topic-precise-vocabulary-02"];
  const applications=["application-inversion-02","application-idioms-02","application-academic-02","application-precise-02"];
  for(const id of topics){
    const item=pack[id];
    assert.ok(item,id+" exists");
    for(const field of ["title","body","example"])assert.match(item[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
  }
  for(const id of applications){
    const item=pack[id];
    assert.ok(item,id+" exists");
    assert.equal(item.questions.length,2,id+" preserves two questions");
    for(const [index,q] of item.questions.entries()){
      assert.match(q.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt "+index+" is Japanese");
      assert.match(q.explanation,/[ぁ-ゖァ-ヺ一-龯]/u,id+" explanation "+index+" is Japanese");
      assert.equal(q.options.length,3,id+" preserves three options");
      q.options.forEach(option=>assert.ok(option&&String(option).trim(),id+" preserves answer options"));
    }
  }
});


test("Japanese Chinese Daily Discovery tranche covers the first 25 approved entries",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/chinese-daily-learning.js"),"utf8"),{window});
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const source=window.SWIFT_CHINESE_DAILY_LEARNING.discovery;
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.zh;
  const ids=[
    "zh-character-516b","zh-character-5e2e","zh-character-5305","zh-character-5907","zh-character-6bd4",
    "zh-character-8fb9","zh-character-5e38","zh-character-573a","zh-character-5531","zh-character-6b21",
    "zh-character-6253","zh-character-5927","zh-character-5730","zh-character-5f1f","zh-character-7b2c",
    "zh-character-70b9","zh-character-52a8","zh-character-90fd","zh-character-997f","zh-character-513f",
    "zh-character-653e","zh-character-98de","zh-character-975e","zh-character-5206","zh-character-5e72"
  ];
  for(const id of ids){
    const original=source.find(item=>item.id===id);
    const translated=pack[id];
    assert.ok(original,id+" source discovery item exists");
    assert.ok(translated,id+" Japanese translation exists");
    for(const field of ["title","body","definition"])assert.match(translated[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.equal(translated.examples.length,original.examples.length,id+" preserves example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,id+" example is Japanese"));
  }
});


test("Japanese English Daily Learning covers every source topic and application",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const source=fs.readFileSync(path.resolve(__dirname,"../daily-learning.js"),"utf8");
  const ids=[...new Set([...source.matchAll(/(?:id|"id")\s*:\s*"((?:topic|application)-[^"]+)"/g)].map(match=>match[1]))];
  const topics=ids.filter(id=>id.startsWith("topic-"));
  const applications=ids.filter(id=>id.startsWith("application-"));
  assert.equal(topics.length,28,"source English topic inventory remains stable");
  assert.equal(applications.length,25,"source English application inventory remains stable");
  for(const id of ids)assert.ok(window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.en[id],id+" has Japanese support");
});

test("Japanese Malay Daily Learning third tranche completes the advanced tranche 03 items",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.ms;
  const topics=[
    "ms-topic-tone-and-register-03","ms-topic-evaluating-generalisation-03","ms-topic-synthesis-03",
    "ms-topic-counterargument-03","ms-topic-data-interpretation-03","ms-topic-editing-ambiguity-03",
    "ms-topic-policy-recommendations-03"
  ];
  const applications=[
    "ms-application-register-rewrite-03","ms-application-generalisation-check-03",
    "ms-application-source-synthesis-03","ms-application-counterargument-response-03",
    "ms-application-data-limits-03","ms-application-ambiguous-edit-03","ms-application-recommendation-03"
  ];
  for(const id of topics){
    const item=pack[id];
    assert.ok(item,id+" exists");
    for(const field of ["title","body","example"])assert.match(item[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
  }
  for(const id of applications){
    const item=pack[id];
    assert.ok(item,id+" exists");
    assert.equal(item.questions.length,1,id+" preserves one source question");
    const q=item.questions[0];
    assert.match(q.q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" question is Japanese");
    assert.match(q.explanation,/[ぁ-ゖァ-ヺ一-龯]/u,id+" explanation is Japanese");
    assert.equal(q.options.length,4,id+" preserves four options");
  }
});


test("Japanese Malay Daily Learning beginner tranche covers ten topics and preserves corrected source answers",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/malay-daily-learning.js"),"utf8"),{window});
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.ms;
  const source=window.SWIFT_MALAY_DAILY_LEARNING;
  const topicIds=[
    "ms-topic-ms-keluarga-04","ms-topic-ms-bilik-04","ms-topic-ms-makanan-04",
    "ms-topic-ms-arah-04","ms-topic-ms-haiwan-04","ms-topic-ms-cuaca-04",
    "ms-topic-ms-pakaian-04","ms-topic-ms-sekolah-04","ms-topic-ms-kesihatan-04","ms-topic-ms-pasar-04"
  ];
  const answerIds={
    "ms-application-ms-keluarga-04":0,
    "ms-application-ms-bilik-04":1,
    "ms-application-ms-makanan-04":3,
    "ms-application-ms-arah-04":2,
    "ms-application-ms-haiwan-04":0,
    "ms-application-ms-cuaca-04":1,
    "ms-application-ms-pakaian-04":3,
    "ms-application-ms-sekolah-04":2,
    "ms-application-ms-kesihatan-04":0,
    "ms-application-ms-pasar-04":1
  };
  for(const id of topicIds){
    const item=pack[id];
    assert.ok(item,id+" exists");
    for(const field of ["title","body","example"])assert.match(item[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
  }
  for(const [id,answer] of Object.entries(answerIds)){
    const sourceItem=source.applications.find(item=>item.id===id);
    const item=pack[id];
    assert.ok(sourceItem,id+" source application exists");
    assert.ok(item,id+" Japanese translation exists");
    assert.equal(sourceItem.questions[0].answer,answer,id+" source answer key is correct");
    assert.equal(item.questions.length,sourceItem.questions.length,id+" preserves question count");
    assert.match(item.questions[0].q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" question is Japanese");
    assert.match(item.questions[0].explanation,/[ぁ-ゖァ-ヺ一-龯]/u,id+" explanation is Japanese");
    assert.equal(item.questions[0].options.length,sourceItem.questions[0].options.length,id+" preserves option count");
  }
});


test("Malay Daily Learning advanced tranche 03 preserves correct source answer keys",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/malay-daily-learning.js"),"utf8"),{window});
  const source=window.SWIFT_MALAY_DAILY_LEARNING;
  const expected={
    "ms-application-plan-day-03":0,
    "ms-application-choose-clothing-03":0,
    "ms-application-school-request-03":0,
    "ms-application-public-service-03":0,
    "ms-application-health-habit-03":0,
    "ms-application-quantity-measure-03":1,
    "ms-application-comparison-03":0,
    "ms-application-condition-03":0,
    "ms-application-paraphrase-03":0,
    "ms-application-transition-03":0
  };
  for(const [id,index] of Object.entries(expected)){
    const item=source.applications.find(entry=>entry.id===id);
    assert.ok(item,id+" exists");
    assert.equal(item.questions[0].answer,index,id+" has the semantically correct answer index");
  }
});


test("Japanese Malay Daily Learning intermediate tranche covers ten topics and preserves answer indexes",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/malay-daily-learning.js"),"utf8"),{window});
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.ms;
  const source=window.SWIFT_MALAY_DAILY_LEARNING;
  const topics=[
    "ms-topic-ms-masa-04","ms-topic-ms-imbuhan-ber-04","ms-topic-ms-ayat-majmuk-04",
    "ms-topic-ms-kata-sendinama-04","ms-topic-ms-kata-bilangan-04","ms-topic-ms-kata-penguat-04",
    "ms-topic-ms-petikan-04","ms-topic-ms-penanda-wacana-04","ms-topic-ms-petikan-notis-04",
    "ms-topic-ms-peribahasa-04"
  ];
  const applications={
    "ms-application-ms-masa-04":2,
    "ms-application-ms-imbuhan-ber-04":0,
    "ms-application-ms-ayat-majmuk-04":3,
    "ms-application-ms-kata-sendinama-04":1,
    "ms-application-ms-kata-bilangan-04":0,
    "ms-application-ms-kata-penguat-04":2,
    "ms-application-ms-petikan-04":1,
    "ms-application-ms-penanda-wacana-04":3,
    "ms-application-ms-petikan-notis-04":0,
    "ms-application-ms-peribahasa-04":2
  };
  for(const id of topics){
    const item=pack[id];
    assert.ok(item,id+" exists");
    for(const field of ["title","body","example"])assert.match(item[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
  }
  for(const [id,answer] of Object.entries(applications)){
    const item=pack[id];
    const sourceItem=source.applications.find(entry=>entry.id===id);
    assert.ok(item,id+" Japanese translation exists");
    assert.ok(sourceItem,id+" source item exists");
    assert.equal(item.questions.length,sourceItem.questions.length,id+" preserves question count");
    assert.equal(item.questions[0].options.length,sourceItem.questions[0].options.length,id+" preserves option count");
    assert.equal(sourceItem.questions[0].answer,answer,id+" preserves the semantically correct source answer index");
    assert.match(item.questions[0].q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" question is Japanese");
    assert.match(item.questions[0].explanation,/[ぁ-ゖァ-ヺ一-龯]/u,id+" explanation is Japanese");
  }
});


test("Malay Daily Discovery reuses Japanese Dictionary entries for all 93 approved source words",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/malay-dictionary.js"),"utf8"),{window});
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-dictionary-translations.js"),"utf8"),{window});
  const translations=window.SWIFT_DICTIONARY_JA_TRANSLATIONS.languages.ms;
  const dictionary=window.SWIFT_MALAY_DICTIONARY;
  const runtime=fs.readFileSync(path.resolve(__dirname,"../daily-learning.js"),"utf8");
  const start=runtime.indexOf("const MALAY_DAILY_DISCOVERY_APPROVED_WORDS");
  const open=runtime.indexOf("[",start),end=runtime.indexOf("];",open);
  const slugs=[...runtime.slice(open,end).matchAll(/"([^"]+)"/g)].map(match=>match[1]);
  const slug=value=>String(value||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  assert.equal(slugs.length,93,"approved Malay Daily Discovery source catalogue remains 93 words");
  for(const id of slugs){
    const source=dictionary.find(entry=>slug(entry.word)===id);
    assert.ok(source,id+" has an approved source dictionary entry");
    const record=translations[source.word];
    assert.ok(record,source.word+" has a Japanese Dictionary record");
    assert.ok(record.headword,source.word+" has a Japanese headword");
    assert.equal(record.senses.length,source.senses.length,source.word+" preserves every source sense");
    source.senses.forEach((sense,index)=>{
      assert.match(record.senses[index].definition,/[ぁ-ゖァ-ヺ一-龯]/u,source.word+" sense "+index+" definition is Japanese");
      assert.ok(record.senses[index].examples?.length,source.word+" sense "+index+" has Japanese examples");
      record.senses[index].examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,source.word+" sense "+index+" example is Japanese"));
    });
  }
  assert.ok(runtime.includes("SWIFT_DICTIONARY_JA_TRANSLATIONS?.languages?.[language]?.[item.word]"),"Malay Discovery can fall back to Dictionary Japanese translations");
});


test("Japanese Malay Daily Learning final tranche completes all 60 topics and applications",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/malay-daily-learning.js"),"utf8"),{window});
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.ms;
  const source=window.SWIFT_MALAY_DAILY_LEARNING;
  const topics=[
    "ms-topic-ms-kohesi-04","ms-topic-ms-hujah-04","ms-topic-ms-bahasa-kiasan-04",
    "ms-topic-ms-kritik-sumber-04","ms-topic-ms-gaya-bahasa-04","ms-topic-ms-andaian-04",
    "ms-topic-ms-parafrasa-04","ms-topic-ms-penulisan-rumusan-04","ms-topic-ms-analisis-data-04",
    "ms-topic-ms-penilaian-dasar-04"
  ];
  const applications={
    "ms-application-ms-kohesi-04":1,
    "ms-application-ms-hujah-04":0,
    "ms-application-ms-bahasa-kiasan-04":3,
    "ms-application-ms-kritik-sumber-04":2,
    "ms-application-ms-gaya-bahasa-04":1,
    "ms-application-ms-andaian-04":0,
    "ms-application-ms-parafrasa-04":3,
    "ms-application-ms-penulisan-rumusan-04":2,
    "ms-application-ms-analisis-data-04":1,
    "ms-application-ms-penilaian-dasar-04":0
  };
  for(const id of topics){
    const item=pack[id];
    assert.ok(item,id+" exists");
    for(const field of ["title","body","example"])assert.match(item[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
  }
  for(const [id,answer] of Object.entries(applications)){
    const item=pack[id];
    const sourceItem=source.applications.find(entry=>entry.id===id);
    assert.ok(item,id+" Japanese translation exists");
    assert.ok(sourceItem,id+" source application exists");
    assert.equal(sourceItem.questions[0].answer,answer,id+" has the semantically correct answer index");
    assert.equal(item.questions.length,sourceItem.questions.length,id+" preserves question count");
    assert.equal(item.questions[0].options.length,sourceItem.questions[0].options.length,id+" preserves option count");
    assert.match(item.questions[0].q,/[ぁ-ゖァ-ヺ一-龯]/u,id+" prompt is Japanese");
    assert.match(item.questions[0].explanation,/[ぁ-ゖァ-ヺ一-龯]/u,id+" explanation is Japanese");
  }
});


test("Daily Discovery reuses Japanese Dictionary translations for all three source courses",()=>{
  const source=fs.readFileSync(path.resolve(__dirname,"../daily-learning.js"),"utf8");
  assert.match(source,/category==="discovery"&&item\?\.word/);
  assert.match(source,/SWIFT_DICTIONARY_JA_TRANSLATIONS\?\.languages\?\.\[language\]\?\.\[item\.word\]/);
  assert.match(source,/item\.breakdownJa=dictionaryRecord\.breakdown/);
  assert.match(source,/item\.relatedJa=dictionaryRecord\.related/);
  assert.doesNotMatch(source,/language==="ms"&&category==="discovery"/);
});


test("Japanese Chinese Daily Discovery tranche covers entries 26 through 50",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/chinese-daily-learning.js"),"utf8"),{window});
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const source=window.SWIFT_CHINESE_DAILY_LEARNING.discovery;
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.zh;
  const ids=[
    "zh-character-9ad8","zh-character-544a","zh-character-6b4c","zh-character-9986","zh-character-8d35",
    "zh-character-56fd","zh-character-8fc7","zh-character-5b69","zh-character-6c49","zh-character-53f7",
    "zh-character-5019","zh-character-8bdd","zh-character-574f","zh-character-6b22","zh-character-673a",
    "zh-character-51e0","zh-character-8bb0","zh-character-5047","zh-character-95f4","zh-character-89c1",
    "zh-character-6559","zh-character-53eb","zh-character-89c9","zh-character-4ecb","zh-character-4eca"
  ];
  for(const id of ids){
    const original=source.find(item=>item.id===id);
    const translated=pack[id];
    assert.ok(original,id+" source discovery item exists");
    assert.ok(translated,id+" Japanese translation exists");
    for(const field of ["title","body","definition"])assert.match(translated[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.equal(translated.examples.length,original.examples.length,id+" preserves example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,id+" example is Japanese"));
  }
});


test("Japanese English Daily Discovery translates the first ten vocabulary records",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const source=fs.readFileSync(path.resolve(__dirname,"../daily-learning.js"),"utf8");
  const ids=[
    "discovery-word-meticulous-01","discovery-word-reluctant-01","discovery-word-plausible-01",
    "discovery-word-fleeting-01","discovery-word-cumbersome-01","discovery-word-quaint-01",
    "discovery-word-weary-01","discovery-word-subtle-01","discovery-word-obsolete-01",
    "discovery-word-resilient-01"
  ];
  for(const id of ids){
    assert.ok(source.includes(id),id+" exists in the source Discovery pool");
    const item=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.en[id];
    assert.ok(item,id+" has Japanese support");
    for(const field of ["title","body","definition","tip"])assert.match(item[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.ok(item.examples?.length,id+" has translated examples");
    item.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,id+" example is Japanese"));
  }
});


test("Japanese Malay Daily Learning covers every approved topic and application source record",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/malay-daily-learning.js"),"utf8"),{window});
  const source=window.SWIFT_MALAY_DAILY_LEARNING;
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.ms;
  assert.equal(source.topics.length,60,"source Malay topic inventory");
  assert.equal(source.applications.length,60,"source Malay application inventory");
  for(const item of source.topics)assert.ok(pack[item.id],item.id+" has Japanese topic coverage");
  for(const item of source.applications)assert.ok(pack[item.id],item.id+" has Japanese application coverage");
});


test("Japanese English Daily Discovery translates ten additional vocabulary records",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const source=fs.readFileSync(path.resolve(__dirname,"../daily-learning.js"),"utf8");
  const ids=[
    "discovery-word-articulate-01","discovery-word-astute-01","discovery-word-candid-01",
    "discovery-word-coherent-01","discovery-word-concise-01","discovery-word-diligent-01",
    "discovery-word-elusive-01","discovery-word-empathetic-01","discovery-word-feasible-01",
    "discovery-word-frugal-01"
  ];
  for(const id of ids){
    assert.ok(source.includes(id),id+" exists in the source Discovery pool");
    const item=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.en[id];
    assert.ok(item,id+" has Japanese support");
    for(const field of ["title","body","definition","tip"])assert.match(item[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.ok(item.examples?.length,id+" has translated examples");
    item.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,id+" example is Japanese"));
  }
});


test("Japanese English Daily Discovery translates a third set of ten vocabulary records",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const source=fs.readFileSync(path.resolve(__dirname,"../daily-learning.js"),"utf8");
  const ids=[
    "discovery-word-genuine-01","discovery-word-impartial-01","discovery-word-inevitable-01",
    "discovery-word-innovative-01","discovery-word-intuitive-01","discovery-word-versatile-01",
    "discovery-word-ambiguous-01","discovery-word-arbitrary-01","discovery-word-assertive-01",
    "discovery-word-authentic-01"
  ];
  for(const id of ids){
    assert.ok(source.includes(id),id+" exists in the source Discovery pool");
    const item=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.en[id];
    assert.ok(item,id+" has Japanese support");
    for(const field of ["title","body","definition","tip"])assert.match(item[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.ok(item.examples?.length,id+" has translated examples");
    item.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,id+" example is Japanese"));
  }
});


test("Japanese English Daily Discovery expands coverage with ten additional vocabulary records",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.en;
  const ids=[
    "discovery-word-bewildered-01","discovery-word-scarce-01","discovery-word-benevolent-01",
    "discovery-word-conventional-01","discovery-word-credible-01","discovery-word-deliberate-01",
    "discovery-word-distinct-01","discovery-word-efficient-01","discovery-word-elaborate-01",
    "discovery-word-evident-01"
  ];
  for(const id of ids){
    const item=pack[id];
    assert.ok(item,id+" has Japanese support");
    for(const field of ["title","body","definition","tip"])
      assert.match(item[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.ok(item.examples?.length,id+" has translated examples");
    item.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,id+" example is Japanese"));
  }
});


test("Japanese English Daily Discovery covers the next ten vocabulary records",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.en;
  const ids=[
    "discovery-word-exceptional-01","discovery-word-flexible-01","discovery-word-hesitant-01",
    "discovery-word-humble-01","discovery-word-immense-01","discovery-word-intricate-01",
    "discovery-word-logical-01","discovery-word-modest-01","discovery-word-obscure-01",
    "discovery-word-optimistic-01"
  ];
  for(const id of ids){
    const item=pack[id];
    assert.ok(item,id+" has Japanese support");
    for(const field of ["title","body","definition","tip"])
      assert.match(item[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.ok(item.examples?.length,id+" has translated examples");
    item.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,id+" example is Japanese"));
  }
});


test("Japanese Chinese Daily Discovery adds ten more character translations",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/chinese-daily-learning.js"),"utf8"),{window});
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const source=window.SWIFT_CHINESE_DAILY_LEARNING.discovery;
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.zh;
  const ids=[
    "zh-character-8fdb","zh-character-4eac","zh-character-51c0","zh-character-4e5d",
    "zh-character-5c31","zh-character-8003","zh-character-6e34","zh-character-5ba2",
    "zh-character-8bfe","zh-character-5757"
  ];
  for(const id of ids){
    const original=source.find(item=>item.id===id);
    const translated=pack[id];
    assert.ok(original,id+" source character exists");
    assert.ok(translated,id+" Japanese translation exists");
    for(const field of ["title","body","definition","tip","related"])
      assert.match(translated[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.equal(translated.examples.length,original.examples.length,id+" preserves example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,id+" example is Japanese"));
  }
});


test("Japanese Chinese Daily Discovery covers ten further character translations",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/chinese-daily-learning.js"),"utf8"),{window});
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const source=window.SWIFT_CHINESE_DAILY_LEARNING.discovery;
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.zh;
  const ids=[
    "zh-character-8001","zh-character-7d2f","zh-character-51b7","zh-character-516d",
    "zh-character-697c","zh-character-9a6c","zh-character-4e48","zh-character-59b9",
    "zh-character-540d","zh-character-62ff"
  ];
  for(const id of ids){
    const original=source.find(item=>item.id===id);
    const translated=pack[id];
    assert.ok(original,id+" source character exists");
    assert.ok(translated,id+" Japanese translation exists");
    for(const field of ["title","body","definition","tip","related"])
      assert.match(translated[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.equal(translated.examples.length,original.examples.length,id+" preserves example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,id+" example is Japanese"));
  }
});


test("Japanese Chinese Daily Discovery adds the next ten character translations",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/chinese-daily-learning.js"),"utf8"),{window});
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const source=window.SWIFT_CHINESE_DAILY_LEARNING.discovery;
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.zh;
  const ids=[
    "zh-character-5976","zh-character-7537","zh-character-96be","zh-character-8111",
    "zh-character-60a8","zh-character-65c1","zh-character-8dd1","zh-character-670b",
    "zh-character-7968","zh-character-4e03"
  ];
  for(const id of ids){
    const original=source.find(item=>item.id===id);
    const translated=pack[id];
    assert.ok(original,id+" source character exists");
    assert.ok(translated,id+" Japanese translation exists");
    for(const field of ["title","body","definition","tip","related"])
      assert.match(translated[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.equal(translated.examples.length,original.examples.length,id+" preserves example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,id+" example is Japanese"));
  }
});


test("Japanese Chinese Daily Discovery completes the final thirteen character records",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/chinese-daily-learning.js"),"utf8"),{window});
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const source=window.SWIFT_CHINESE_DAILY_LEARNING.discovery;
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.zh;
  const ids=[
    "zh-character-671f","zh-character-6c14","zh-character-6c7d","zh-character-7403",
    "zh-character-70ed","zh-character-8ba4","zh-character-5546","zh-character-7ecd",
    "zh-character-4ec0","zh-character-5e08","zh-character-5341","zh-character-65f6","zh-character-8bc6"
  ];
  for(const id of ids){
    const original=source.find(item=>item.id===id);
    const translated=pack[id];
    assert.ok(original,id+" source character exists");
    assert.ok(translated,id+" Japanese translation exists");
    for(const field of ["title","body","definition","tip","related"])
      assert.match(translated[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.equal(translated.examples.length,original.examples.length,id+" preserves example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,id+" example is Japanese"));
  }
});

test("Japanese Chinese Daily Discovery covers all 93 approved source entries",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/chinese-daily-learning.js"),"utf8"),{window});
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const source=window.SWIFT_CHINESE_DAILY_LEARNING.discovery;
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.zh;
  assert.equal(source.length,93,"Chinese Daily Discovery source catalogue remains 93 entries");
  for(const original of source){
    const translated=pack[original.id];
    assert.ok(translated,original.id+" has Japanese support");
    for(const field of ["title","body","definition"])
      assert.match(translated[field],/[ぁ-ゖァ-ヺ一-龯]/u,original.id+" "+field+" is Japanese");
    assert.equal(translated.examples.length,original.examples.length,original.id+" preserves example count");
    translated.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,original.id+" example is Japanese"));
  }
});


test("Japanese English Daily Discovery adds the next ten vocabulary records",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.en;
  const ids=[
    "discovery-word-abundant-01","discovery-word-accessible-01","discovery-word-accurate-01",
    "discovery-word-adaptable-01","discovery-word-adjacent-01","discovery-word-cautious-01",
    "discovery-word-compelling-01","discovery-word-competent-01","discovery-word-considerate-01",
    "discovery-word-consistent-01"
  ];
  for(const id of ids){
    const item=pack[id];
    assert.ok(item,id+" has Japanese support");
    for(const field of ["title","body","definition","tip"])
      assert.match(item[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.ok(item.examples?.length,id+" has Japanese examples");
    item.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,id+" example is Japanese"));
  }
});


test("Japanese English Daily Discovery adds ten advanced vocabulary records",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.en;
  const ids=[
    "discovery-word-persistent-01","discovery-word-profound-01","discovery-word-remarkable-01",
    "discovery-word-resourceful-01","discovery-word-sincere-01","discovery-word-sufficient-01",
    "discovery-word-temporary-01","discovery-word-transparent-01","discovery-word-unique-01",
    "discovery-word-worthwhile-01"
  ];
  for(const id of ids){
    const item=pack[id];
    assert.ok(item,id+" has Japanese support");
    for(const field of ["title","body","definition","tip"])
      assert.match(item[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.ok(item.examples?.length,id+" has Japanese examples");
    item.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,id+" example is Japanese"));
  }
});


test("Japanese English Daily Discovery adds ten further advanced vocabulary records",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.en;
  const ids=[
    "discovery-word-constructive-01","discovery-word-crucial-01","discovery-word-diverse-01",
    "discovery-word-frequent-01","discovery-word-generous-01","discovery-word-gradual-01",
    "discovery-word-hostile-01","discovery-word-relevant-01","discovery-word-reliable-01",
    "discovery-word-significant-01"
  ];
  for(const id of ids){
    const item=pack[id];
    assert.ok(item,id+" has Japanese support");
    for(const field of ["title","body","definition","tip"])
      assert.match(item[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.ok(item.examples?.length,id+" has Japanese examples");
    item.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,id+" example is Japanese"));
  }
});


test("Japanese English Daily Discovery adds ten final vocabulary records",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.en;
  const ids=[
    "discovery-word-straightforward-01","discovery-word-sustainable-01","discovery-word-tentative-01",
    "discovery-word-thorough-01","discovery-word-valid-01","discovery-word-vulnerable-01",
    "discovery-word-wary-01","discovery-word-vivid-01","discovery-word-adequate-01",
    "discovery-word-compatible-01"
  ];
  for(const id of ids){
    const item=pack[id];
    assert.ok(item,id+" has Japanese support");
    for(const field of ["title","body","definition","tip"])
      assert.match(item[field],/[ぁ-ゖァ-ヺ一-龯]/u,id+" "+field+" is Japanese");
    assert.ok(item.examples?.length,id+" has Japanese examples");
    item.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,id+" example is Japanese"));
  }
});


test("Japanese English Daily Discovery covers all 95 approved vocabulary and usage records",()=>{
  const window={};
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,"../data/languages/japanese-daily-learning-translations.js"),"utf8"),{window});
  const pack=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS.en;
  const runtime=fs.readFileSync(path.resolve(__dirname,"../daily-learning.js"),"utf8");
  const ids=[...new Set([...runtime.matchAll(/discovery-word-[a-z0-9-]+/g)].map(match=>match[0]))];
  assert.equal(ids.length,95,"English Daily Discovery catalogue has 95 approved records");
  for(const id of ids){
    const item=pack[id];
    assert.ok(item,id+" has Japanese support");
    assert.match(item.title,/[ぁ-ゖァ-ヺ一-龯]/u,id+" title is Japanese");
    assert.match(item.body,/[ぁ-ゖァ-ヺ一-龯]/u,id+" body is Japanese");
    if(item.definition){
      assert.match(item.definition,/[ぁ-ゖァ-ヺ一-龯]/u,id+" definition is Japanese");
      assert.ok(item.examples?.length,id+" has Japanese examples");
      item.examples.forEach(example=>assert.match(example,/[ぁ-ゖァ-ヺ一-龯]/u,id+" example is Japanese"));
      assert.match(item.tip,/[ぁ-ゖァ-ヺ一-龯]/u,id+" tip is Japanese");
    }else{
      assert.match(item.example,/[ぁ-ゖァ-ヺ一-龯]/u,id+" example is Japanese");
    }
  }
});
