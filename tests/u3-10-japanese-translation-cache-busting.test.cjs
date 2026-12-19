const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const read = relative => fs.readFileSync(path.resolve(__dirname, "..", relative), "utf8");
const cacheVersion = "3.10.0-ja55";
const contentLoaderCacheVersion = "3.10.0-ja56";
const contentPackagesCacheVersion = "3.0.1";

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
    assert.ok(html.includes(asset + "?v=" + (asset.endsWith("content-loader.js") ? contentLoaderCacheVersion : asset.endsWith("content-packages.js") ? contentPackagesCacheVersion : cacheVersion)), asset + " must use the current cache key");
  }

  assert.ok(localizationLoader.includes("js/core/ui-localization.js?v=" + cacheVersion), "Japanese UI catalogue must use the current cache key");

  for (const asset of ["dashboard.js", "daily-learning.js", "flashcards.js", "games.js", "quiz.js", "lessons.js"]) {
    assert.ok(featureLoader.includes(asset + "?v=" + cacheVersion), asset + " must use the current cache key");
    const sedAsset = asset.replace(".js", "[.]js");
    assert.ok(
      build.includes(sedAsset + ")([?]v=[^\"]*)?#\\1?v=" + (asset === "content-loader.js" ? contentLoaderCacheVersion : cacheVersion)),
      "Cloudflare Pages build must preserve the fresh " + asset + " cache key"
    );
  }

  for (const asset of ["content-loader.js", "feature-loader.js"]) {
    const sedAsset = asset.replace(".js", "[.]js");
    assert.ok(
      build.includes(sedAsset + ")([?]v=[^\"]*)?#\\1?v=" + (asset === "content-loader.js" ? contentLoaderCacheVersion : cacheVersion)),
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
  assert.match(overlay, /function applyJapanese\(entries,languageCode\)/);
});
