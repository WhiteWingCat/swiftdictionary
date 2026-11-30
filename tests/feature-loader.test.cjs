const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const source = fs.readFileSync(path.join(__dirname, "../js/core/feature-loader.js"), "utf8");

function createHarness() {
  const appended = [];
  const listeners = new Map();
  const timers = new Map();
  let nextTimerId = 1;
  const document = {
    head: {
      appendChild(script) { appended.push(script); }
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
    SWIFT_CONTENT_PACKAGES: null,
    addEventListener(name, callback) {
      const entries = listeners.get(name) || [];
      entries.push(callback);
      listeners.set(name, entries);
    },
    removeEventListener(name, callback) {
      const entries = listeners.get(name) || [];
      listeners.set(name, entries.filter(entry => entry !== callback));
    },
    setTimeout(callback, delay) {
      const id = nextTimerId++;
      timers.set(id, { callback, delay });
      return id;
    },
    clearTimeout(id) {
      timers.delete(id);
    },
    dispatchEvent(event) {
      for (const callback of listeners.get(event.type) || []) callback(event);
    }
  };
  vm.runInNewContext(source, { window, document, Promise, Map, Set, Error });
  return { window, document, appended, fireTimers() {
    const pending = [...timers.values()];
    timers.clear();
    pending.forEach(timer => timer.callback());
  }, dispatchContentReady() {
    window.SWIFT_CONTENT_PACKAGES = { get: code => code === "en" ? {} : null };
    window.dispatchEvent({ type: "swiftdictionary:content-packages-ready" });
  }};
}

test("feature scripts are loaded once when concurrent route requests overlap", async () => {
  const harness = createHarness();
  harness.dispatchContentReady();
  const first = harness.window.SwiftDictionaryFeatureLoader.load("flashcards");
  const second = harness.window.SwiftDictionaryFeatureLoader.load("flashcards");
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(harness.appended.length, 1);
  harness.appended[0].onload();
  await Promise.all([first, second]);
  assert.equal(harness.window.SwiftDictionaryFeatureLoader.isLoaded("flashcards"), true);
  await harness.window.SwiftDictionaryFeatureLoader.load("flashcards");
  assert.equal(harness.appended.length, 1);
});

test("a failed feature script can be retried after its stylesheet has loaded", async () => {
  const harness = createHarness();
  harness.dispatchContentReady();
  const failed = harness.window.SwiftDictionaryFeatureLoader.load("dailyLearning");
  await new Promise(resolve => setImmediate(resolve));
  const style = harness.appended[0];
  assert.equal(style.tagName, "link");
  style.onload();
  await new Promise(resolve => setImmediate(resolve));
  const firstScript = harness.appended[1];
  firstScript.onerror();
  await assert.rejects(failed, /could not be downloaded/i);
  assert.equal(firstScript.removed, true);

  const retry = harness.window.SwiftDictionaryFeatureLoader.load("dailyLearning");
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(harness.appended.length, 3);
  harness.appended[2].onload();
  await retry;
  assert.equal(harness.window.SwiftDictionaryFeatureLoader.isLoaded("dailyLearning"), true);
});

test("content-dependent features wait until legacy packages are ready", async () => {
  const harness = createHarness();
  const pending = harness.window.SwiftDictionaryFeatureLoader.load("flashcards");
  await Promise.resolve();
  assert.equal(harness.appended.length, 0);
  harness.dispatchContentReady();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(harness.appended.length, 1);
  harness.appended[0].onload();
  await pending;
});

test("content package wait times out and can be retried when packages arrive later", async () => {
  const harness = createHarness();
  const pending = harness.window.SwiftDictionaryFeatureLoader.load("flashcards");
  await Promise.resolve();
  assert.equal(harness.appended.length, 0);

  harness.fireTimers();
  await assert.rejects(pending, /taking too long to load/i);

  harness.dispatchContentReady();
  const retry = harness.window.SwiftDictionaryFeatureLoader.load("flashcards");
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(harness.appended.length, 1);
  harness.appended[0].onload();
  await retry;
  assert.equal(harness.window.SwiftDictionaryFeatureLoader.isLoaded("flashcards"), true);
});

test("independent account feature does not wait for public content packages", async () => {
  const harness = createHarness();
  const pending = harness.window.SwiftDictionaryFeatureLoader.load("collections");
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

test("Quiz runtime dependencies load sequentially and are reused after activation", async () => {
  const harness = createHarness();
  const pending = harness.window.SwiftDictionaryFeatureLoader.load("quiz");
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(harness.appended.length, 1);
  assert.equal(harness.appended[0].src, "quiz-typing-practice.js?v=3.1.0-p6");
  harness.appended[0].onload();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(harness.appended.length, 2);
  assert.equal(harness.appended[1].src, "quiz.js?v=3.2.0-p2");
  harness.appended[1].onload();
  await pending;
  assert.equal(harness.window.SwiftDictionaryFeatureLoader.isLoaded("quiz"), true);
  await harness.window.SwiftDictionaryFeatureLoader.load("quiz");
  assert.equal(harness.appended.length, 2);
});

test("Lessons runtime dependencies wait for content packages, load in order and are reused", async () => {
  const harness = createHarness();
  const pending = harness.window.SwiftDictionaryFeatureLoader.load("lessons");
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(harness.appended.length, 1);
  assert.equal(harness.appended[0].tagName, "link");
  assert.equal(harness.appended[0].href, "lessons-ui.css?v=3.1.0-p3");
  harness.appended[0].onload();

  harness.dispatchContentReady();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(harness.appended.length, 2);
  assert.equal(harness.appended[1].src, "lesson-typing-practice.js?v=3.1.0-p3");
  harness.appended[1].onload();

  await new Promise(resolve => setImmediate(resolve));
  assert.equal(harness.appended.length, 3);
  assert.equal(harness.appended[2].src, "permanent-lesson-confirmation.js?v=2.8.0-r1");
  harness.appended[2].onload();

  await new Promise(resolve => setImmediate(resolve));
  assert.equal(harness.appended.length, 4);
  assert.equal(harness.appended[3].src, "lessons.js?v=3.2.0-p1");
  harness.appended[3].onload();

  await new Promise(resolve => setImmediate(resolve));
  assert.equal(harness.appended.length, 5);
  assert.equal(harness.appended[4].src, "lesson-topic-highlights.js?v=2.7.0-r7");
  harness.appended[4].onload();

  await pending;
  assert.equal(harness.window.SwiftDictionaryFeatureLoader.isLoaded("lessons"), true);
  await harness.window.SwiftDictionaryFeatureLoader.load("lessons");
  assert.equal(harness.appended.length, 5);
});

test("Lessons and Daily Learning share one in-flight stylesheet request", async () => {
  const harness = createHarness();
  const lessons = harness.window.SwiftDictionaryFeatureLoader.load("lessons");
  const daily = harness.window.SwiftDictionaryFeatureLoader.load("dailyLearning");
  await new Promise(resolve => setImmediate(resolve));
  const styles = harness.appended.filter(asset => asset.tagName === "link");
  assert.equal(styles.length, 1);
  assert.equal(styles[0].href, "lessons-ui.css?v=3.1.0-p3");
  styles[0].onload();
  harness.dispatchContentReady();

  const processed = new Set([styles[0]]);
  for (let attempt = 0; attempt < 12; attempt++) {
    await new Promise(resolve => setImmediate(resolve));
    for (const asset of harness.appended) {
      if (processed.has(asset)) continue;
      processed.add(asset);
      asset.onload();
    }
    if (harness.window.SwiftDictionaryFeatureLoader.isLoaded("lessons")
      && harness.window.SwiftDictionaryFeatureLoader.isLoaded("dailyLearning")) break;
  }
  await Promise.all([lessons, daily]);
  assert.equal(harness.appended.filter(asset => asset.tagName === "link").length, 1);
});
