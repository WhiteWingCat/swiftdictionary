const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const source = fs.readFileSync(path.join(__dirname, "../js/core/feature-loader.js"), "utf8");
const tick = () => new Promise(resolve => setImmediate(resolve));

function createHarness(options = {}) {
  const appended = [];
  const ensureCalls = [];
  let ensureContent = options.ensureContent || (() => Promise.resolve({}));
  const document = {
    head: {
      appendChild(asset) { appended.push(asset); }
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
  const window = {
    SWIFT_ACTIVE_COURSE: options.course || "en",
    SWIFT_ACTIVE_TRANSLATION: options.translation || "en",
    SwiftDictionaryContentLoader: {
      ensure(languageCode, feature, translationCode) {
        ensureCalls.push({ languageCode, feature, translationCode });
        return ensureContent(languageCode, feature, translationCode, ensureCalls.length);
      }
    }
  };
  vm.runInNewContext(source, { window, document, Promise, Map, Set, Error });
  return { window, document, appended, ensureCalls };
}

async function finishScripts(harness, expectedSources) {
  for (const expected of expectedSources) {
    await tick();
    const asset = harness.appended.find(item => !item.__finished && item.tagName === "script");
    assert.ok(asset, "expected the next feature script to be appended");
    assert.equal(asset.src, expected);
    asset.__finished = true;
    asset.onload();
  }
  await tick();
}

test("feature scripts are loaded once when concurrent route requests overlap", async () => {
  const harness = createHarness();
  const first = harness.window.SwiftDictionaryFeatureLoader.load("flashcards");
  const second = harness.window.SwiftDictionaryFeatureLoader.load("flashcards");
  await tick();
  assert.equal(harness.ensureCalls.length, 1);
  assert.deepEqual(harness.ensureCalls[0], { languageCode:"en", feature:"flashcards", translationCode:"en" });
  await finishScripts(harness, ["flashcards.js?v=3.2.1-p47", "games.js?v=3.3.0-p60"]);
  await Promise.all([first, second]);
  assert.equal(harness.window.SwiftDictionaryFeatureLoader.isLoaded("flashcards"), true);
  await harness.window.SwiftDictionaryFeatureLoader.load("flashcards");
  assert.equal(harness.ensureCalls.length, 2);
  assert.equal(harness.appended.length, 2);
});

test("a failed feature script can be retried after its stylesheet has loaded", async () => {
  const harness = createHarness();
  const failed = harness.window.SwiftDictionaryFeatureLoader.load("dailyLearning");
  await tick();
  const style = harness.appended[0];
  assert.equal(style.tagName, "link");
  style.onload();
  await tick();
  const firstScript = harness.appended[1];
  firstScript.onerror();
  await assert.rejects(failed, /could not be downloaded/i);
  assert.equal(firstScript.removed, true);

  const retry = harness.window.SwiftDictionaryFeatureLoader.load("dailyLearning");
  await tick();
  assert.equal(harness.appended.length, 3);
  harness.appended[2].onload();
  await retry;
  assert.equal(harness.window.SwiftDictionaryFeatureLoader.isLoaded("dailyLearning"), true);
});

test("feature content is requested for the selected course and translation before scripts", async () => {
  let release;
  const harness = createHarness({
    course:"zh",
    translation:"ms",
    ensureContent:() => new Promise(resolve => { release = resolve; })
  });
  const pending = harness.window.SwiftDictionaryFeatureLoader.load("lessons");
  await tick();
  assert.deepEqual(harness.ensureCalls, [{ languageCode:"zh", feature:"lessons", translationCode:"ms" }]);
  assert.equal(harness.appended.length, 1);
  assert.equal(harness.appended[0].tagName, "link");
  harness.appended[0].onload();
  await tick();
  assert.equal(harness.appended.length, 1);
  release({});
  await finishScripts(harness, [
    "lesson-typing-practice.js?v=3.1.0-p4",
    "permanent-lesson-confirmation.js?v=2.8.0-r2",
    "lessons.js?v=3.2.1-p1",
    "lesson-topic-highlights.js?v=2.7.0-r7"
  ]);
  await pending;
});

test("a failed content-package request can be retried without injecting feature scripts", async () => {
  const harness = createHarness({
    ensureContent:(_code,_feature,_translation,attempt) => attempt === 1
      ? Promise.reject(new Error("content package failed"))
      : Promise.resolve({})
  });
  await assert.rejects(harness.window.SwiftDictionaryFeatureLoader.load("flashcards"), /content package failed/);
  assert.equal(harness.appended.length, 0);

  const retry = harness.window.SwiftDictionaryFeatureLoader.load("flashcards");
  await tick();
  await finishScripts(harness, ["flashcards.js?v=3.2.1-p47", "games.js?v=3.3.0-p60"]);
  await retry;
  assert.equal(harness.window.SwiftDictionaryFeatureLoader.isLoaded("flashcards"), true);
});

test("repeated feature navigation ensures newly selected course content without reloading scripts", async () => {
  const harness = createHarness();
  const first = harness.window.SwiftDictionaryFeatureLoader.load("quiz");
  await finishScripts(harness, [
    "permanent-lesson-confirmation.js?v=2.8.0-r2",
    "quiz-typing-practice.js?v=3.1.0-p6",
    "quiz.js?v=3.2.1-p4"
  ]);
  await first;

  harness.window.SWIFT_ACTIVE_COURSE = "ms";
  harness.window.SWIFT_ACTIVE_TRANSLATION = "zh";
  await harness.window.SwiftDictionaryFeatureLoader.load("quiz");
  assert.deepEqual(harness.ensureCalls, [
    { languageCode:"en", feature:"quiz", translationCode:"en" },
    { languageCode:"ms", feature:"quiz", translationCode:"zh" }
  ]);
  assert.equal(harness.appended.length, 3);
});

test("independent account feature does not request public content", async () => {
  const harness = createHarness();
  const pending = harness.window.SwiftDictionaryFeatureLoader.load("collections");
  assert.equal(harness.ensureCalls.length, 0);
  assert.equal(harness.appended.length, 1);
  harness.appended[0].onload();
  await pending;
  assert.equal(harness.window.SwiftDictionaryFeatureLoader.isLoaded("collections"), true);
});

test("unknown feature names fail without adding script tags", async () => {
  const harness = createHarness();
  await assert.rejects(harness.window.SwiftDictionaryFeatureLoader.load("not-a-feature"), /unknown/i);
  assert.equal(harness.appended.length, 0);
});

test("Lessons and Daily Learning share one in-flight stylesheet request", async () => {
  const harness = createHarness();
  const lessons = harness.window.SwiftDictionaryFeatureLoader.load("lessons");
  const daily = harness.window.SwiftDictionaryFeatureLoader.load("dailyLearning");
  await tick();
  const styles = harness.appended.filter(asset => asset.tagName === "link");
  assert.equal(styles.length, 1);
  assert.equal(styles[0].href, "lessons-ui.css?v=3.1.0-p4");
  styles[0].onload();
  await tick();
  const firstScripts = harness.appended.filter(asset => asset.tagName === "script");
  assert.equal(firstScripts.length, 2);
  const lessonTyping = firstScripts.find(asset => asset.src === "lesson-typing-practice.js?v=3.1.0-p4");
  const dailyScript = firstScripts.find(asset => asset.src === "daily-learning.js?v=3.2.1-p3");
  assert.ok(lessonTyping);
  assert.ok(dailyScript);
  lessonTyping.__finished = true;
  dailyScript.__finished = true;
  lessonTyping.onload();
  dailyScript.onload();
  // Finish the remaining Lessons scripts in declared order.
  const lessonsScripts = [
    "permanent-lesson-confirmation.js?v=2.8.0-r2",
    "lessons.js?v=3.2.1-p1",
    "lesson-topic-highlights.js?v=2.7.0-r7"
  ];
  for (const src of lessonsScripts) {
    await tick();
    const script = harness.appended.find(item => item.tagName === "script" && !item.__finished);
    assert.ok(script);
    assert.equal(script.src, src);
    script.__finished = true;
    script.onload();
  }
  await Promise.all([lessons, daily]);
  assert.equal(harness.appended.filter(asset => asset.tagName === "link").length, 1);
});
