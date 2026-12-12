import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const runtime = fs.readFileSync("daily-learning.js", "utf8");
function extractArray(marker) {
  const markerAt = runtime.indexOf(marker);
  assert.notEqual(markerAt, -1, "source array marker " + marker);
  const start = runtime.indexOf("[", markerAt);
  let depth = 0, quote = null, escaped = false;
  for (let index = start; index < runtime.length; index++) {
    const char = runtime[index];
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (char === "\\") { escaped = true; continue; }
      if (char === quote) quote = null;
      continue;
    }
    if (char === "'" || char === '"' || char === "`") { quote = char; continue; }
    if (char === "[") depth++;
    else if (char === "]" && --depth === 0) {
      return Function("return (" + runtime.slice(start, index + 1) + ")")();
    }
  }
  throw new Error("Unclosed source array: " + marker);
}
const topics = extractArray("const dailyTopics =");
const applications = extractArray("const dailyApplications =");
const discoveryCore = extractArray("const dailyDiscoveryCoreVocabulary =");
const discoveryRows = extractArray("const dailyDiscoveryAdditionalWords =");
const discovery = [
  ...discoveryCore,
  ...discoveryRows.map(([id, word, part]) => ({ id, word, part }))
];

function loadMalaySupport() {
  const window = {};
  for (const file of [
    "data/languages/english-daily-learning-ms-topics-applications.js",
    "data/languages/english-daily-learning-ms-discovery.js"
  ]) {
    vm.runInNewContext(fs.readFileSync(file, "utf8"), { window }, { filename: file });
  }
  return window.SWIFT_ENGLISH_DAILY_LEARNING_MS_TRANSLATIONS;
}

test("all baseline English Daily Learning topics and applications have Malay translation fields", () => {
  const support = loadMalaySupport();
  assert.equal(topics.length, 28);
  assert.equal(applications.length, 25);
  for (const item of topics) {
    const translated = support.topics[item.id];
    assert.ok(translated?.titleMs, item.id + " Malay title");
    assert.ok(translated?.bodyMs, item.id + " Malay explanation");
    assert.ok(translated?.exampleMs, item.id + " Malay example support");
  }
  for (const item of applications) {
    const translated = support.applications[item.id];
    assert.ok(translated?.titleMs, item.id + " Malay title");
    assert.equal(translated.questions?.length, item.questions.length, item.id + " question count");
    for (let index = 0; index < item.questions.length; index++) {
      assert.ok(translated.questions[index].qMs, item.id + " Malay prompt " + index);
      assert.ok(translated.questions[index].explanationMs, item.id + " Malay explanation " + index);
    }
  }
});

test("baseline English Daily Learning retains complete Simplified Chinese support", () => {
  assert.equal(topics.filter(item => item.zh && item.zhExample).length, 28);
  assert.equal(applications.reduce((count, item) => count + item.questions.filter(question => question.zh).length, 0), 50);
  assert.equal(discoveryCore.filter(item => item.definitionZh && item.tipZh).length
    + discoveryRows.filter(row => row[5] && row[10]).length, 93);
});

test("all 93 baseline English Daily Discovery records have Malay definitions, word classes and usage notes", () => {
  const support = loadMalaySupport();
  assert.equal(discovery.length, 93);
  assert.equal(new Set(discovery.map(item => item.id)).size, 93);
  for (const item of discovery) {
    const translated = support.discovery[item.id];
    assert.ok(translated?.definitionMs, item.id + " Malay definition");
    assert.ok(translated?.partMs, item.id + " Malay word class");
    assert.ok(translated?.tipMs, item.id + " Malay usage note");
  }
});

test("Malay baseline Daily Learning support is loaded and applied by the runtime", () => {
  const loader = fs.readFileSync("js/core/content-loader.js", "utf8");
  assert.ok(loader.includes("english-daily-learning-ms-topics-applications.js"));
  assert.ok(loader.includes("english-daily-learning-ms-discovery.js"));
  assert.ok(runtime.includes("window.applySwiftEnglishDailyLearningMalayTranslations=applyEnglishDailyLearningMalayTranslations"));
  assert.ok(runtime.includes("applyEnglishDailyLearningMalayTranslations();"));
});
