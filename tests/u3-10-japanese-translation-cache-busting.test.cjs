const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const read = relative => fs.readFileSync(path.resolve(__dirname, "..", relative), "utf8");
const cacheVersion = "3.10.0-ja55";
const contentLoaderCacheVersion = "4.0.0-ja1";
const dictionaryOverlayCacheVersion = "4.0.0-ja1";
const contentPackagesCacheVersion = "3.0.1";
const featureLoaderCacheVersion = "4.0.0-ja-preview1";
const localizationCacheVersion = "4.0.0-ja1";
const lessonsCacheVersion = "4.0.0-ja-preview1";

test("U3.10 Japanese translation runtime modules use fresh browser cache keys", () => {
  const html = read("index.html");
  const featureLoader = read("js/core/feature-loader.js");
  const localizationLoader = read("js/core/ui-localization-loader.js");
  const build = read("build.sh");

  for (const asset of [
    "js/core/content-packages.js",
    "js/core/content-loader.js",
    "js/core/dictionary-translation-overlay.js",
    "js/core/feature-loader.js",
    "js/core/ui-localization-loader.js"
  ]) {
    const expectedVersion = asset.endsWith("content-loader.js") ? contentLoaderCacheVersion
      : asset.endsWith("content-packages.js") ? contentPackagesCacheVersion
      : asset.endsWith("dictionary-translation-overlay.js") ? dictionaryOverlayCacheVersion
      : asset.endsWith("feature-loader.js") ? featureLoaderCacheVersion
      : asset.endsWith("ui-localization-loader.js") ? localizationCacheVersion
      : cacheVersion;
    assert.ok(html.includes(asset + "?v=" + expectedVersion), asset + " must use the current cache key");
  }

  assert.ok(localizationLoader.includes("js/core/ui-localization.js?v=" + localizationCacheVersion), "Japanese UI catalogue must use the current cache key");

  for (const asset of ["dashboard.js", "daily-learning.js", "flashcards.js", "games.js", "quiz.js", "lessons.js"]) {
    const expectedVersion = asset === "lessons.js" ? lessonsCacheVersion : cacheVersion;
    assert.ok(featureLoader.includes(asset + "?v=" + expectedVersion), asset + " must use the current cache key");
    const sedAsset = asset.replace(".js", "[.]js");
    assert.ok(
      build.split("\n").some(line => line.includes(sedAsset) && line.includes(expectedVersion)),
      "Cloudflare Pages build must preserve the fresh " + asset + " cache key"
    );
  }

  for (const asset of ["content-loader.js", "feature-loader.js"]) {
    const expectedVersion = asset === "content-loader.js" ? contentLoaderCacheVersion : featureLoaderCacheVersion;
    const sedAsset = asset.replace(".js", "[.]js");
    assert.ok(
      build.split("\n").some(line => line.includes(sedAsset) && line.includes(expectedVersion)),
      "Cloudflare Pages build must preserve the fresh " + asset + " cache key"
    );
  }
});

test("all three existing courses retain directed Japanese translation asset routes", () => {
  const loader = read("js/core/content-loader.js");
  const overlay = read("js/core/dictionary-translation-overlay.js");
  for (const pair of ["en|ja", "zh|ja", "ms|ja"]) {
    const match = loader.match(new RegExp('"' + pair.replace("|", "\\|") + '"\\s*:\\s*Object\\.freeze\\(\\{([\\s\\S]*?)\\}\\)'));
    assert.ok(match, pair + " route exists");
    assert.match(match[1], /dictionary:/);
    assert.match(match[1], /lessons:/);
    assert.match(match[1], /dailyLearning:/);
  }
  assert.match(overlay, /function applyJapanese\\(entries,languageCode\\)/);
});


test("Japanese Dictionary overlays carry target-specific provenance into the U3.11 registry", () => {
  const vm = require("node:vm");
  const context = {
    window: {
      SWIFT_DICTIONARY_JA_TRANSLATIONS: {
        provenance: "Machine-assisted Japanese translation draft; human linguistic review follows release.",
        languages: {
          en: {
            ability: {
              headword: "能力",
              senses: [{ definition: "何かを行うための技能や力。" }]
            }
          }
        }
      }
    }
  };
  vm.runInNewContext(read("js/core/dictionary-translation-overlay.js"), context);
  const entry = {
    word: "ability",
    part: "noun",
    definition: "A skill or power.",
    senses: [{ definition: "A skill or power.", part: "noun" }]
  };
  const coverage = context.window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese([entry], "en");
  assert.equal(coverage.translatedEntries, 1);
  assert.equal(entry.headwordTranslations.ja, "能力");
  assert.equal(entry.headwordTranslationStatus.ja, "machine_assisted_draft");
  assert.equal(entry.translationProvenance.ja.sourceType, "machine-assisted");
  assert.equal(entry.senses[0].translations.ja, "何かを行うための技能や力。");
  assert.equal(entry.senses[0].translationProvenance.ja.sourceName, "SwiftDictionary U3.10 Japanese Dictionary support overlay");

  const registered = [];
  context.window.SWIFT_LANGUAGE_REGISTRY = {
    list: () => [{code:"en"},{code:"zh"},{code:"ms"},{code:"ja"}],
    normaliseCode: code => code,
    get: code => ({code,adapter:"legacy",locale:code==="ja"?"ja-JP":"en",capabilities:{}})
  };
  context.window.SWIFT_CONTENT_CONTRACTS = { validateTranslation: () => [] };
  context.window.SWIFT_TRANSLATION_REGISTRY = {
    get: () => null,
    register: record => { registered.push(record); return record; },
    registerLegacyMap: () => []
  };
  vm.runInNewContext(read("js/core/content-packages.js"), context);
  context.window.SWIFT_CONTENT_PACKAGES.mergePackage({
    languageCode: "en",
    translationLanguageCode: "ja",
    contentVersion: "test",
    content: { dictionary: { entries: [entry] } }
  });
  assert.equal(registered.length, 2);
  assert.ok(registered.every(record => record.targetLanguageCode === "ja"));
  assert.ok(registered.every(record => record.status === "machine_assisted_draft"));
});
