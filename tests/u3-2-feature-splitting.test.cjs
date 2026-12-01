const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

test("the landing page loads the feature loader but not inactive feature runtimes", () => {
  const html = read("index.html");
  assert.match(html, /js\/core\/content-loader\.js\?v=3\.2\.0-p2/);
  assert.match(html, /js\/core\/feature-loader\.js\?v=3\.2\.1-p5/);
  assert.doesNotMatch(html, /<script[^>]+src=["']data\//i);
  assert.doesNotMatch(html, /legacy-content-bootstrap|SWIFT_LEGACY_CONTENT_DATA|content-packages-ready/);
  assert.match(read("js/core/content-loader.js"), /data\/languages\/english-dictionary\.js/);
  assert.match(read("js/core/content-loader.js"), /data\/languages\/chinese-dictionary\.js/);
  assert.match(read("js/core/content-loader.js"), /data\/languages\/malay-dictionary\.js/);
  assert.match(read("js/core/feature-loader.js"), /contentLoader\.ensure/);
  assert.ok(html.includes('js/core/ui-notifications.js?v=3.2.0-p1'));
  assert.ok(html.includes('<link rel="icon" type="image/svg+xml" href="favicon.svg'));
  assert.doesNotMatch(html, /<script[^>]+src=["']daily-learning\.js(?:\?|["'])/i);
  assert.doesNotMatch(html, /<script[^>]+src=["']flashcards\.js(?:\?|["'])/i);
  assert.doesNotMatch(html, /<script[^>]+src=["']lesson-typing-practice\.js(?:\?|["'])/i);
  assert.doesNotMatch(html, /<script[^>]+src=["']permanent-lesson-confirmation\.js(?:\?|["'])/i);
  assert.doesNotMatch(html, /<script[^>]+src=["']lessons\.js(?:\?|["'])/i);
  assert.doesNotMatch(html, /<script[^>]+src=["']lesson-topic-highlights\.js(?:\?|["'])/i);
  assert.doesNotMatch(html, /<script[^>]+src=["']favorite-collections\.js(?:\?|["'])/i);
  assert.doesNotMatch(html, /<script[^>]+src=["\']quiz\.js(?:\?|["\'])/i);
  assert.doesNotMatch(html, /<script[^>]+src=["\']quiz-typing-practice\.js(?:\?|["\'])/i);
  assert.doesNotMatch(html, /<script[^>]+src=["'][^"']*hanzi-writer\.min\.js/i);
  assert.match(html, /requestFeatureForPage\("lessons"/);
  assert.match(html, /requestFeatureForPage\("dailyLearning"/);
  assert.match(html, /requestFeatureForPage\("flashcards"/);
  assert.match(html, /requestFeatureForPage\("quiz"/);
  assert.match(html, /requestFeatureAction\("quiz"/);
  const quiz = read("quiz.js");
  const loader = read("js/core/feature-loader.js");
  assert.match(loader, /quiz:[\s\S]{0,220}quiz-typing-practice\.js[\s\S]{0,100}quiz\.js/);
  assert.match(loader, /lessons:[\s\S]{0,220}lesson-typing-practice\.js[\s\S]{0,120}permanent-lesson-confirmation\.js[\s\S]{0,120}lessons\.js[\s\S]{0,120}lesson-topic-highlights\.js/);
  assert.match(quiz, /async function initialiseQuizPage/);
  assert.match(html, /requestFeatureForPage\("collections"/);
  assert.match(html, /load\("strokeOrder"\)/);
});

test("all inline application scripts remain syntactically valid", () => {
  const html = read("index.html");
  const inline = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(match => !/\bsrc\s*=/.test(match[1]) && match[2].trim());
  assert.ok(inline.length > 0);
  inline.forEach((match, index) => {
    assert.doesNotThrow(() => new vm.Script(match[2], { filename: "index.html:inline-" + (index + 1) }));
  });
});

test("Daily Learning exports activation without attaching page listeners on download", () => {
  const source = read("daily-learning.js");
  assert.match(source, /activate:\s*activateDailyLearning/);
  assert.match(source, /initialise:\s*initialiseDailyLearning/);
  assert.doesNotMatch(source, /window\.(?:activateDailyLearning|initialiseDailyLearning)\s*=/);
  assert.match(read("index.html"), /window\.initialiseDailyLearning\s*=\s*async/);
  assert.doesNotMatch(source, /if\s*\(location\.hash\s*===\s*["']#lessons["']\)\s*initialiseDailyLearning\s*\(/);
  assert.match(source, /function activateDailyLearning\(options = \{\}\)/);\n  assert.match(source, /options\.restoreReader && readerState && readerStateUserId/);\n  assert.match(source, /reader\.hidden = false;[\\s\\S]{0,250}reader\.classList\.add\("open"\)/);\n  const deactivate = source.slice(source.indexOf("function deactivateDailyLearning"));\n  assert.doesNotMatch(deactivate, /readerState = null|readerStateUserId = null/);\n  assert.match(read("index.html"), /restoreReader: page === "lessons" \|\| page === "lessonDetail"/);
});

test("Flashcards and Favorite Collections expose explicit initialization", () => {
  const flashcards = read("flashcards.js");
  const collections = read("favorite-collections.js");
  assert.match(flashcards, /window\.initialiseFlashcards\s*=\s*async/);
  assert.doesNotMatch(flashcards.slice(-500), /render\(\);\s*if\s*\(currentUser\)\s*loadData\(\)/);
  assert.match(collections, /window\.initialiseFavoriteCollections\s*=\s*boot/);
  assert.doesNotMatch(collections.slice(-400), /document\.readyState[\s\S]*?boot\(\)/);
});


test("lazy language packages follow hydrated preferences and historical review/game language", () => {
  const html = read("index.html");
  const daily = read("daily-learning.js");
  const games = read("flashcards.js");
  assert.match(html, /course = safeLearningLanguage;[\s\S]{0,500}window\.SWIFT_ACTIVE_COURSE = course;[\s\S]{0,120}window\.SWIFT_ACTIVE_TRANSLATION = translationLanguage;/);
  assert.match(html, /await loadDictionaryPackage\(course,translationLanguage\)/);
  assert.match(daily, /SwiftDictionaryContentLoader\?\.ensure\?\.\(language,"dailyLearning",contentTranslation\)/);
  assert.match(daily, /async reviewFromDashboard\(row\)/);
  assert.match(daily, /ensure\?\.\(languageCode,"dailyLearning",translationCode\)/);
  assert.match(html, /await window\.SwiftDictionaryDailyLearning\?\.reviewFromDashboard\(reviewRow\)/);
  assert.match(games, /await window\.SwiftDictionaryContentLoader\?\.ensure\?\.\(activeLanguage,"flashcards",activeTranslation\)/);
});


test("Malay feature support overrides do not depend on the Quiz package being loaded", () => {
  const loader = read("js/core/content-loader.js");
  const overrides = read("data/languages/malay-learning-support-overrides.js");
  assert.match(loader, /const loadedPackages = new Set\(\)/);
  assert.match(loader, /return loadedPackages\.has\(\[code,feature,translationCode\]\.join\(":"\)\)/);
  assert.match(overrides, /const en = pack\.quiz\?\.en \|\| \{\}/);
  assert.match(overrides, /window\.applySwiftMalayLearningSupportOverrides = function\(\)/);
  assert.match(loader, /applySwiftMalayLearningSupportOverrides\?\.\(\)/);
  assert.doesNotMatch(overrides, /if\s*\(!en\)\s*return/);
});
