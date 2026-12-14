const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const source = fs.readFileSync(path.join(__dirname, "../js/core/content-loader.js"), "utf8");
const tick = () => new Promise(resolve => setImmediate(resolve));

const ENGLISH_DICTIONARY_ASSETS = [
  "data/languages/english-dictionary.js?v=3.0.1",
  "data/english-expansion.js?v=2.9.0-u2",
  "data/english-expansion-u3-6-batch-01.js?v=3.6.0-p2",
  "data/english-expansion-u3-6-batch-02.js?v=3.6.0-p2",
  "data/english-expansion-u3-6-batch-03.js?v=3.6.0-p2",
  "data/english-expansion-u3-6-batch-04.js?v=3.6.0-p2",
  "data/english-expansion-u3-6-batch-05.js?v=3.6.0-p2",
  "data/english-expansion-u3-6-batch-06.js?v=3.6.0-p2",
  "data/english-expansion-u3-6-batch-07.js?v=3.6.0-p2",
  "data/english-expansion-u3-6-batch-08.js?v=3.6.0-p3",
  "data/english-expansion-u3-6-batch-09.js?v=3.6.0-p4",
  "data/english-expansion-u3-6-batch-10.js?v=3.6.0-p5",
  "data/english-expansion-u3-6-batch-11.js?v=3.6.0-p7",
  "data/english-expansion-u3-6-batch-12.js?v=3.6.0-p9",
  "data/english-expansion-u3-6-batch-13.js?v=3.6.0-p10",
  "data/english-expansion-u3-6-batch-14.js?v=3.6.0-p11",
  "data/english-expansion-u3-6-batch-15.js?v=3.6.0-p12",
  "data/english-expansion-u3-6-batch-16.js?v=3.6.0-p13",
  "data/english-expansion-u3-6-batch-17.js?v=3.6.0-p14",
  "data/english-baseline-categories.js?v=2.9.0-p3",
  "js/languages/english-dictionary-detail.js?v=3.6.0-wf28"
];
const ENGLISH_MALAY_DICTIONARY_TRANSLATIONS = [
  "data/languages/malay-dictionary-translations-en.js?v=3.2.0-p2",
  "data/languages/malay-dictionary-manual-overrides.js?v=3.0.0-ms2",
  "data/languages/english-u3-6-malay-translations.js?v=3.6.0-p2",
  "data/languages/english-u3-6-malay-translations-08.js?v=3.6.0-p3",
  "data/languages/english-u3-6-malay-translations-09.js?v=3.6.0-p4",
  "data/languages/english-u3-6-malay-translations-10.js?v=3.6.0-p5",
  "data/languages/english-u3-6-malay-translations-11.js?v=3.6.0-p7",
  "data/languages/english-u3-6-malay-translations-12.js?v=3.6.0-p9",
  "data/languages/english-u3-6-malay-translations-13.js?v=3.6.0-p10",
  "data/languages/english-u3-6-malay-translations-14.js?v=3.6.0-p11",
  "data/languages/english-u3-6-malay-translations-15.js?v=3.6.0-p12",
  "data/languages/english-u3-6-malay-translations-16.js?v=3.6.0-p13",
  "data/languages/english-u3-6-malay-translations-17.js?v=3.6.0-p14"
];
const ENGLISH_LESSON_ASSETS = [
  "data/languages/english-lessons.js?v=3.0.0-ms2",
  "data/english-lessons-expansion.js?v=3.0.0",
  "data/english-lessons-u3-6-tranche-01.js?v=3.6.0-l1",
  "data/english-lessons-u3-6-tranche-02.js?v=3.6.0-l2",
  "data/english-lessons-u3-6-tranche-03.js?v=3.6.0-l3",
  "data/english-lessons-u3-6-tranche-04.js?v=3.6.0-l4",
  "data/english-lessons-u3-6-tranche-05.js?v=3.6.0-l5",
  "data/english-lessons-u3-6-tranche-06.js?v=3.6.0-l6"
];
const ENGLISH_MALAY_LESSON_TRANSLATIONS = [
  "data/languages/malay-lesson-translations.js?v=3.5.0-p2",
  "data/languages/english-lessons-ms-legacy-detail.js?v=3.6.0-ms-legacy1",
  "data/languages/english-lessons-ms-expansion.js?v=3.6.0-ms-expansion1",
  "data/languages/english-u3-6-lessons-ms-tranche-01.js?v=3.6.0-l1",
  "data/languages/english-u3-6-lessons-ms-tranche-02.js?v=3.6.0-l2",
  "data/languages/english-u3-6-lessons-ms-tranche-03.js?v=3.6.0-l3",
  "data/languages/english-u3-6-lessons-ms-tranche-04.js?v=3.6.0-l4",
  "data/languages/english-u3-6-lessons-ms-tranche-05.js?v=3.6.0-l5",
  "data/languages/english-u3-6-lessons-ms-tranche-06.js?v=3.6.0-l6",
  "data/languages/malay-learning-support-lessons.js?v=3.2.0-p2",
  "data/languages/malay-learning-support-overrides.js?v=3.0.0-ms6"
];
const CHINESE_LESSON_ASSETS = ["data/chinese-lessons.js?v=3.5.0-p2"];
const CHINESE_MALAY_LESSON_TRANSLATIONS = [
  "data/languages/malay-lesson-translations.js?v=3.5.0-p2",
  "data/languages/english-lessons-ms-legacy-detail.js?v=3.6.0-ms-legacy1",
  "data/languages/english-lessons-ms-expansion.js?v=3.6.0-ms-expansion1",
  "data/languages/english-u3-6-lessons-ms-tranche-01.js?v=3.6.0-l1",
  "data/languages/english-u3-6-lessons-ms-tranche-02.js?v=3.6.0-l2",
  "data/languages/english-u3-6-lessons-ms-tranche-03.js?v=3.6.0-l3",
  "data/languages/english-u3-6-lessons-ms-tranche-04.js?v=3.6.0-l4",
  "data/languages/english-u3-6-lessons-ms-tranche-05.js?v=3.6.0-l5",
  "data/languages/english-u3-6-lessons-ms-tranche-06.js?v=3.6.0-l6",
  "data/languages/malay-learning-support-lessons.js?v=3.2.0-p2",
  "data/languages/malay-learning-support-overrides.js?v=3.0.0-ms6"
];
const MALAY_DICTIONARY_ASSETS = [
  "data/languages/malay-dictionary.js?v=3.0.0",
  "data/malay-word-families-u3-7.js?v=3.7.0-wf4",
  "js/languages/malay-dictionary-detail.js?v=3.7.0-wf2"
];
const MALAY_LESSON_ASSETS = [
  "data/malay-lessons.js?v=3.0.0-p2",
  "data/malay-lessons-expansion-02.js?v=3.0.0-p2",
  "data/malay-lessons-expansion-03.js?v=3.0.0-p3",
  "data/malay-lessons-expansion-04.js?v=3.0.0-p4",
  "data/malay-lessons-expansion-05.js?v=3.0.0-p5",
  "data/malay-lessons-expansion-06.js?v=3.0.0-p6",
  "data/malay-lessons-expansion-07.js?v=3.0.0-p7",
  "data/malay-lessons-expansion-08.js?v=3.0.0-p8"
];
const TYPING_ASSETS = [
  "data/typing/lesson-typed-practices.js?v=3.1.0-p6",
  "data/typing/lesson-typed-translations.js?v=3.1.0-p5"
];
const MALAY_DAILY_LEARNING_ASSETS = [
  "data/malay-daily-learning.js?v=3.0.0-p1",
  "data/malay-daily-learning-u3-7-tranche-01.js?v=3.7.0-dl1",
  "data/malay-daily-learning-u3-7-tranche-02.js?v=3.7.0-dl2"
];
const CHINESE_FLASHCARD_ASSETS = ["data/chinese-flashcards.js?v=2.8.0-draft3"];
const CHINESE_MALAY_FLASHCARD_TRANSLATIONS = [
  "data/languages/malay-learning-support-flashcards.js?v=3.2.0-p2",
  "data/languages/malay-flashcard-translations.js?v=3.0.0-ms3",
  "data/languages/malay-learning-support-overrides.js?v=3.0.0-ms6"
];
const ENGLISH_CATEGORY_FILTER = "english-category-filters.js?v=2.9.0-p3";
const MALAY_CATEGORY_FILTER = "malay-category-filters.js?v=3.0.0";

function createHarness() {
  const scripts = [];
  const events = [];
  const packageCalls = [];
  const packages = new Map();
  const overlayCalls = [];
  let syncLessonSourcesCalls = 0;
  let refreshDictionaryCalls = 0;

  const window = {
    SWIFT_ACTIVE_TRANSLATION: "en",
    SWIFT_LANGUAGE_REGISTRY: {
      normaliseCode(code) { return String(code || "").trim().toLowerCase(); },
      get(code) { return ["en", "zh", "ms"].includes(code) ? { code } : null; },
      assertSupported(code, feature) {
        if (!["en", "zh", "ms"].includes(code)) throw new RangeError("unsupported language");
        if (!["dictionary", "lessons", "dailyLearning", "quiz", "flashcards"].includes(feature)) {
          throw new RangeError("unsupported feature");
        }
        return { code };
      }
    },
    SWIFT_CONTENT_PACKAGES: {
      mergePackage(input) {
        packageCalls.push(input);
        const previous = packages.get(input.languageCode) || {};
        const merged = { ...previous, ...input };
        packages.set(input.languageCode, merged);
        return merged;
      },
      get(code) { return packages.get(code) || null; }
    },
    SWIFT_DICTIONARY_TRANSLATION_OVERLAY: {
      apply(entries, code) {
        overlayCalls.push({ entries, code });
        return { complete: true, translatedCount: entries.length };
      }
    },
    SwiftDictionaryShell: {
      syncLessonSources() { syncLessonSourcesCalls += 1; },
      refreshDictionaryData() { refreshDictionaryCalls += 1; }
    },
    dispatchEvent(event) { events.push(event); }
  };

  const document = {
    head: {
      appendChild(script) { scripts.push(script); }
    },
    createElement(tagName) {
      return {
        tagName,
        dataset: {},
        removed: false,
        remove() { this.removed = true; }
      };
    }
  };

  class CustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
    }
  }

  vm.runInNewContext(source, { window, document, CustomEvent });
  return {
    window, document, scripts, events, packageCalls, overlayCalls,
    get syncLessonSourcesCalls() { return syncLessonSourcesCalls; },
    get refreshDictionaryCalls() { return refreshDictionaryCalls; }
  };
}

async function finishScripts(harness, expectedSources) {
  for (const expected of expectedSources) {
    await tick();
    const script = harness.scripts.find(item => !item.__finished);
    assert.ok(script, "expected the next content script to be appended");
    assert.equal(script.src, expected);
    script.__finished = true;
    script.onload();
  }
  await tick();
}

test("English Lessons loads its Malay support slices after the base and typing assets", async () => {
  const h = createHarness();
  h.window.SWIFT_ENGLISH_LESSONS = {
    beginner: [{ id: "en-b-1" }],
    intermediate: [{ id: "en-i-1" }],
    advanced: [{ id: "en-a-1" }]
  };
  h.window.SWIFT_ENGLISH_LESSON_TRANSLATIONS = { "en-b-1": { title:"Chinese source map" } };
  h.window.SWIFT_LESSON_TRANSLATIONS_MS = { en: { "en-b-1": { title:"Malay lesson translation" } } };

  const pending = h.window.SwiftDictionaryContentLoader.ensure("en", "lessons", "ms");
  await finishScripts(h, [
    ...ENGLISH_LESSON_ASSETS,
    ...TYPING_ASSETS,
    ...ENGLISH_MALAY_LESSON_TRANSLATIONS
  ]);

  const result = await pending;
  assert.equal(h.syncLessonSourcesCalls, 0);
  assert.equal(result.languageCode, "en");
  assert.equal(h.packageCalls[0].translationLanguageCode, "ms");
  assert.equal(Array.from(h.packageCalls[0].content.lessons.permanent, item => item.difficulty).join(","), "beginner,intermediate,advanced");
  assert.equal(h.packageCalls[0].content.lessons.translations["en-b-1"].title,"Malay lesson translation");
  assert.equal(h.events.at(-1).detail.translationLanguageCode, "ms");
});

test("Dictionary translation loading includes manual Malay overrides and uses the requested target", async () => {
  const h = createHarness();
  h.window.SWIFT_ENGLISH_BASE_DICTIONARY = [{ word: "water", definition: "A clear liquid." }];
  h.window.SWIFT_ENGLISH_EXPANSION = [];
  // Deliberately leave the global selection as English; ensure() must honour its explicit target.
  h.window.SWIFT_ACTIVE_TRANSLATION = "en";

  const pending = h.window.SwiftDictionaryContentLoader.ensure("en", "dictionary", "ms");
  await finishScripts(h, [
    ...ENGLISH_DICTIONARY_ASSETS,
    ...ENGLISH_MALAY_DICTIONARY_TRANSLATIONS,
    ENGLISH_CATEGORY_FILTER
  ]);

  await pending;
  assert.equal(h.overlayCalls.length, 1);
  assert.equal(h.overlayCalls[0].code, "en");
  assert.equal(h.refreshDictionaryCalls, 0);
  assert.equal(h.packageCalls[0].translationLanguageCode, "ms");
});

test("failed content assets are removed and can be retried without reloading the page", async () => {
  const h = createHarness();
  h.window.SWIFT_CHINESE_DAILY_LEARNING = { topics: [], applications: [], discovery: [] };

  const first = h.window.SwiftDictionaryContentLoader.ensure("zh", "dailyLearning", "en");
  await tick();
  const failedScript = h.scripts[0];
  assert.equal(failedScript.src, "data/chinese-daily-learning.js?v=3.2.0-p1");
  failedScript.onerror();
  await assert.rejects(first, /Could not load content asset/);
  assert.equal(failedScript.removed, true);

  const retry = h.window.SwiftDictionaryContentLoader.ensure("zh", "dailyLearning", "en");
  await tick();
  assert.equal(h.scripts.length, 2);
  assert.equal(h.scripts[1].src, failedScript.src);
  h.scripts[1].onload();
  await retry;
  assert.equal(h.packageCalls.length, 1);
});

test("concurrent and repeated requests share loaded assets and package promises", async () => {
  const h = createHarness();
  h.window.SWIFT_MALAY_DICTIONARY = [{ word: "air" }];

  const first = h.window.SwiftDictionaryContentLoader.ensure("ms", "dictionary", "en");
  const second = h.window.SwiftDictionaryContentLoader.ensure("ms", "dictionary", "en");
  await finishScripts(h, [...MALAY_DICTIONARY_ASSETS, MALAY_CATEGORY_FILTER]);
  await Promise.all([first, second]);
  await h.window.SwiftDictionaryContentLoader.ensure("ms", "dictionary", "en");
  assert.equal(h.scripts.length, 4);
  assert.equal(h.packageCalls.length, 1);
});

test("Chinese Flashcards loads only the Chinese bank and selected Malay support slices", async () => {
  const h = createHarness();
  h.window.SWIFT_CHINESE_FLASHCARDS = {
    characters: Array.from({ length:519 }, (_, index) => ({ id:"char-" + index })),
    vocabulary: Array.from({ length:904 }, (_, index) => ({ id:"word-" + index })),
    phrases: Array.from({ length:24 }, (_, index) => ({ id:"phrase-" + index }))
  };

  const pending = h.window.SwiftDictionaryContentLoader.ensure("zh", "flashcards", "ms");
  await finishScripts(h, [...CHINESE_FLASHCARD_ASSETS, ...CHINESE_MALAY_FLASHCARD_TRANSLATIONS]);
  const result = await pending;
  assert.equal(result.languageCode, "zh");
  assert.equal(h.packageCalls[0].content.flashcards.cards.length, 1447);
});


test("English Games ensures the active dictionary package before the feature is opened", async () => {
  const h = createHarness();
  h.window.SWIFT_ENGLISH_BASE_DICTIONARY = [{ word: "water", definition: "A clear liquid." }];
  h.window.SWIFT_ENGLISH_EXPANSION = [];

  const pending = h.window.SwiftDictionaryContentLoader.ensure("en", "flashcards", "en");
  await finishScripts(h, [...ENGLISH_DICTIONARY_ASSETS, ENGLISH_CATEGORY_FILTER]);
  const result = await pending;
  assert.equal(result.languageCode, "en");
  assert.equal(h.packageCalls.length, 1);
  assert.equal(h.packageCalls[0].content.dictionary.entries.length, 1);
});

test("Malay Games reuses the Malay dictionary assets instead of requesting them twice", async () => {
  const h = createHarness();
  h.window.SWIFT_MALAY_DICTIONARY = [{ word: "air" }];

  const pending = h.window.SwiftDictionaryContentLoader.ensure("ms", "flashcards", "en");
  await finishScripts(h, [...MALAY_DICTIONARY_ASSETS, MALAY_CATEGORY_FILTER]);
  const result = await pending;
  assert.equal(result.languageCode, "ms");
  assert.equal(h.scripts.length, 4);
  assert.equal(h.packageCalls.length, 2);
});

test("English Lessons with English support skips Chinese self-target translations",async()=>{
 const h=createHarness();
 h.window.SWIFT_ENGLISH_LESSONS={beginner:[{id:"en-b-1"}]};
 h.window.SWIFT_ENGLISH_LESSON_TRANSLATIONS={"en-b-1":{title:"Chinese title"}};
 const pending=h.window.SwiftDictionaryContentLoader.ensure("en","lessons","en");
 await finishScripts(h,[...ENGLISH_LESSON_ASSETS,...TYPING_ASSETS]);
 await pending;
 assert.equal(Object.keys(h.packageCalls[0].content.lessons.translations).length,0);
});

test("English to Chinese Lessons translations use the explicit directed pair map",async()=>{
 const h=createHarness();
 h.window.SWIFT_ENGLISH_LESSONS={beginner:[{id:"en-b-zh-1"}]};
 h.window.SWIFT_ENGLISH_LESSON_TRANSLATIONS={"en-b-zh-1":{title:"Chinese lesson title"}};
 const pending=h.window.SwiftDictionaryContentLoader.ensure("en","lessons","zh");
 await finishScripts(h,[...ENGLISH_LESSON_ASSETS,...TYPING_ASSETS]);
 const result=await pending;
 assert.equal(result.content.lessons.translations["en-b-zh-1"].title,"Chinese lesson title");
});

test("Chinese to English Lessons does not reverse an English to Chinese translation map",async()=>{
 const h=createHarness();
 h.window.SWIFT_CHINESE_LESSONS={beginner:[{id:"zh-b-en-1"}]};
 h.window.SWIFT_ENGLISH_LESSON_TRANSLATIONS={"zh-b-en-1":{title:"Must not be reversed"}};
 const pending=h.window.SwiftDictionaryContentLoader.ensure("zh","lessons","en");
 await finishScripts(h,[...CHINESE_LESSON_ASSETS,...TYPING_ASSETS]);
 const result=await pending;
 assert.equal(Object.keys(result.content.lessons.translations).length,0);
});

test("Malay Daily Learning loads the Malay dictionary before constructing its catalogue",async()=>{
 const h=createHarness();
 h.window.SWIFT_MALAY_DICTIONARY=[{word:"air",definition:"Water"}];
 h.window.SWIFT_MALAY_DAILY_LEARNING={topics:[{id:"topic"}],applications:[],discovery:[{id:"air"}]};
 const pending=h.window.SwiftDictionaryContentLoader.ensure("ms","dailyLearning","en");
 await finishScripts(h,[...MALAY_DICTIONARY_ASSETS,MALAY_CATEGORY_FILTER,...MALAY_DAILY_LEARNING_ASSETS]);
 const result=await pending;
 assert.equal(result.content.dailyLearning.topics.length,1);
 assert.equal(h.packageCalls.length,2);
 assert.equal(h.packageCalls[0].content.dictionary.entries.length,1);
 assert.equal(h.packageCalls[1].content.dailyLearning.topics.length,1);
});

test("Chinese Lessons select the Malay translation map for the Chinese source",async()=>{
 const h=createHarness();
 h.window.SWIFT_CHINESE_LESSONS={beginner:[{id:"zh-b-1"}],intermediate:[{id:"zh-i-1"}],advanced:[{id:"zh-a-1"}]};
 h.window.SWIFT_LESSON_TRANSLATIONS_MS={zh:{"zh-b-1":{title:"Terjemahan bahasa Melayu"}}};
 const pending=h.window.SwiftDictionaryContentLoader.ensure("zh","lessons","ms");
 await finishScripts(h,[...CHINESE_LESSON_ASSETS,...TYPING_ASSETS,...CHINESE_MALAY_LESSON_TRANSLATIONS]);
 await pending;
 assert.equal(h.packageCalls[0].content.lessons.translations["zh-b-1"].title,"Terjemahan bahasa Melayu");
 assert.equal(Array.from(h.packageCalls[0].content.lessons.permanent, item=>item.difficulty).join(","),"beginner,intermediate,advanced");
});


test("Malay Lessons preserve Beginner, Intermediate and Advanced groups in the lazy package",async()=>{
 const h=createHarness();
 h.window.SWIFT_MALAY_LESSONS={
  beginner:[{id:"ms-b-1"}],
  intermediate:[{id:"ms-i-1"}],
  advanced:[{id:"ms-a-1"}]
 };
 const pending=h.window.SwiftDictionaryContentLoader.ensure("ms","lessons","en");
 await finishScripts(h,[...MALAY_LESSON_ASSETS,...TYPING_ASSETS]);
 await pending;
 assert.equal(Array.from(h.packageCalls[0].content.lessons.permanent,item=>item.difficulty).join(","),"beginner,intermediate,advanced");
});


test("isLoaded stays false while a package is in flight and flips only after completion",async()=>{
 const h=createHarness();
 const pending=h.window.SwiftDictionaryContentLoader.ensure("en","dictionary","en");
 assert.equal(h.window.SwiftDictionaryContentLoader.isLoaded("en","dictionary","en"),false);
 await finishScripts(h,[...ENGLISH_DICTIONARY_ASSETS,ENGLISH_CATEGORY_FILTER]);
 await pending;
 assert.equal(h.window.SwiftDictionaryContentLoader.isLoaded("en","dictionary","en"),true);
});
