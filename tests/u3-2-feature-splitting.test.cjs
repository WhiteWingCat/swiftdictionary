const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

test("the landing page loads the feature loader but not inactive feature runtimes", () => {
  const html = read("index.html");
  assert.match(html, /js\/core\/feature-loader\.js\?v=3\.2\.0-p1/);
  assert.ok(html.includes('js/core/ui-notifications.js?v=3.2.0-p1'));
  assert.ok(html.includes('<link rel="icon" type="image/svg+xml" href="favicon.svg'));
  assert.doesNotMatch(html, /<script[^>]+src=["']daily-learning\.js(?:\?|["'])/i);
  assert.doesNotMatch(html, /<script[^>]+src=["']flashcards\.js(?:\?|["'])/i);
  assert.doesNotMatch(html, /<script[^>]+src=["']favorite-collections\.js(?:\?|["'])/i);
  assert.doesNotMatch(html, /<script[^>]+src=["'][^"']*hanzi-writer\.min\.js/i);
  assert.match(html, /requestFeatureForPage\("dailyLearning"/);
  assert.match(html, /requestFeatureForPage\("flashcards"/);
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
  assert.match(source, /function activateDailyLearning\(\)/);
});

test("Flashcards and Favorite Collections expose explicit initialization", () => {
  const flashcards = read("flashcards.js");
  const collections = read("favorite-collections.js");
  assert.match(flashcards, /window\.initialiseFlashcards\s*=\s*async/);
  assert.doesNotMatch(flashcards.slice(-500), /render\(\);\s*if\s*\(currentUser\)\s*loadData\(\)/);
  assert.match(collections, /window\.initialiseFavoriteCollections\s*=\s*boot/);
  assert.doesNotMatch(collections.slice(-400), /document\.readyState[\s\S]*?boot\(\)/);
});
