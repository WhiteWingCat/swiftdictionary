#!/usr/bin/env node
"use strict";

// Audits Japanese coverage against the same cumulative Dictionary assets used by
// content-loader.js, not just the original language-owned base dictionaries.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const quietConsole = { log(){}, info(){}, warn(){}, error(...args){ console.error(...args); } };
const window = {};
const sandbox = { window, console: quietConsole };
const englishBatches = Array.from({ length: 17 }, (_, index) =>
  `data/english-expansion-u3-6-batch-${String(index + 1).padStart(2, "0")}.js`
);
const chineseTranches = [
  "data/chinese-dictionary-u3-5.js",
  ...Array.from({ length: 8 }, (_, index) =>
    `data/chinese-dictionary-u3-5-tranche${index + 6}.js`
  ),
  "data/chinese-dictionary-u3-5-reading-overrides.js"
];
const sourceFiles = [
  "data/languages/english-dictionary.js",
  "data/english-expansion.js",
  ...englishBatches,
  "data/english-baseline-categories.js",
  "data/languages/chinese-dictionary.js",
  "data/chinese-characters.js",
  ...chineseTranches,
  "data/languages/malay-dictionary.js",
  "data/malay-word-families-u3-7.js",
  "data/languages/japanese-dictionary-translations.js",
  "data/languages/japanese-chinese-dictionary-tranche-01.js",
  "data/languages/japanese-chinese-dictionary-tranche-02.js",
  "data/languages/japanese-chinese-dictionary-tranche-03.js",
  "data/languages/japanese-chinese-dictionary-tranche-04.js",
  "data/languages/japanese-chinese-dictionary-tranche-05.js",
  "data/languages/japanese-chinese-dictionary-tranche-06.js",
  "data/languages/japanese-chinese-dictionary-tranche-07.js",
  "data/languages/japanese-chinese-dictionary-tranche-08.js",
  "data/languages/japanese-chinese-dictionary-tranche-09.js",
  "data/languages/japanese-chinese-dictionary-tranche-10.js",
  "data/languages/japanese-chinese-dictionary-tranche-11.js",
  "data/languages/japanese-malay-dictionary-tranche-01.js",
  "data/languages/japanese-malay-dictionary-tranche-02.js",
  "data/languages/japanese-malay-dictionary-tranche-03.js",
  "data/languages/japanese-malay-dictionary-tranche-04.js",
  "data/languages/japanese-malay-dictionary-tranche-05.js",
  "data/languages/japanese-malay-dictionary-tranche-06.js",
  "data/languages/japanese-malay-dictionary-tranche-07.js",
  "data/languages/japanese-malay-dictionary-tranche-08.js",
  "data/languages/japanese-malay-dictionary-tranche-09.js",
  "data/languages/japanese-malay-dictionary-tranche-10.js",
  "data/languages/japanese-malay-dictionary-tranche-11.js",
  "data/languages/japanese-malay-dictionary-tranche-12.js",
  "data/languages/japanese-malay-dictionary-tranche-13.js",
  "data/languages/japanese-malay-dictionary-tranche-14.js",
  "data/languages/japanese-malay-dictionary-tranche-15.js",
  "data/languages/japanese-malay-dictionary-tranche-16.js",
  "data/languages/japanese-malay-dictionary-tranche-17.js",
  "data/languages/japanese-malay-dictionary-tranche-18.js",
  "data/languages/japanese-malay-dictionary-tranche-19.js",
  "data/languages/japanese-malay-dictionary-tranche-20.js",
  "data/languages/japanese-malay-dictionary-tranche-21.js",
  "data/languages/japanese-malay-dictionary-tranche-22.js",
  "data/languages/japanese-malay-dictionary-tranche-23.js",
  "data/languages/japanese-malay-dictionary-tranche-24.js",
  "data/languages/japanese-malay-dictionary-tranche-25.js",
  "data/languages/japanese-malay-dictionary-tranche-26.js",
  "data/languages/japanese-malay-dictionary-tranche-27.js",
  "data/languages/japanese-malay-dictionary-tranche-28.js",
  "data/languages/japanese-malay-dictionary-tranche-29.js",
  "data/languages/japanese-malay-dictionary-tranche-30.js",
  "data/languages/japanese-malay-dictionary-tranche-31.js",
  "data/languages/japanese-malay-dictionary-tranche-32.js",
  "data/languages/japanese-malay-dictionary-tranche-33.js",
  "data/languages/japanese-malay-dictionary-tranche-34.js",
  "data/languages/japanese-malay-dictionary-tranche-35.js",
  "data/languages/japanese-malay-dictionary-tranche-36.js",
  "data/languages/japanese-malay-dictionary-tranche-37.js",
  "data/languages/japanese-malay-dictionary-tranche-38.js",
  "data/languages/japanese-malay-dictionary-tranche-39.js",
  "data/languages/japanese-malay-dictionary-tranche-40.js",
  "data/languages/japanese-malay-dictionary-tranche-41.js",
  "data/languages/japanese-malay-dictionary-tranche-42.js",
  "data/languages/japanese-malay-dictionary-tranche-43.js",
  "data/languages/japanese-malay-dictionary-tranche-44.js",
  "data/languages/japanese-malay-dictionary-tranche-45.js",
  "data/languages/japanese-malay-dictionary-tranche-46.js",
  "data/languages/japanese-malay-dictionary-tranche-47.js",
  "data/languages/japanese-malay-dictionary-tranche-48.js",
  "data/languages/japanese-malay-dictionary-tranche-49.js",
  "data/languages/japanese-malay-dictionary-tranche-50.js",
  "data/languages/japanese-malay-dictionary-tranche-51.js",
  "data/languages/japanese-malay-dictionary-tranche-52.js",
  "data/languages/japanese-malay-dictionary-tranche-53.js",
  "data/languages/japanese-malay-dictionary-tranche-54.js",
  "js/core/dictionary-translation-overlay.js"
];

for (const relative of sourceFiles) {
  const filename = path.join(root, relative);
  if (!fs.existsSync(filename)) throw new Error("Missing runtime Dictionary asset: " + relative);
  vm.runInNewContext(fs.readFileSync(filename, "utf8"), sandbox, { filename: relative });
}

const english = [
  ...(window.SWIFT_ENGLISH_BASE_DICTIONARY || []),
  ...(window.SWIFT_ENGLISH_EXPANSION || []),
  ...Array.from({ length: 17 }, (_, index) =>
    window[`SWIFT_ENGLISH_U36_BATCH_${String(index + 1).padStart(2, "0")}`] || []
  ).flat()
];
const chineseSource = [
  ...(window.SWIFT_CHINESE_BASE_DICTIONARY || []),
  ...(window.SWIFT_CHINESE_WORDS || [])
];
const chinese = [...new Map(
  chineseSource.filter(entry => entry?.word).map(entry => [String(entry.word), entry])
).values()];
const malay = Array.isArray(window.SWIFT_MALAY_DICTIONARY)
  ? window.SWIFT_MALAY_DICTIONARY
  : [];

const datasets = { en: english, zh: chinese, ms: malay };
const args = process.argv.slice(2);
const language = args.find(arg => !arg.startsWith("--")) || "all";
const numberArg = name => {
  const value = args.find(arg => arg.startsWith(name + "="));
  return value ? Math.max(0, Number(value.slice(name.length + 1)) || 0) : 0;
};
const offset = numberArg("--offset");
const limit = numberArg("--limit") || 25;
const dumpMissing = args.includes("--dump-missing");
const codes = language === "all" ? ["en", "zh", "ms"] : [language];

const report = {};
for (const code of codes) {
  const entries = datasets[code];
  if (!Array.isArray(entries) || !entries.length) throw new Error("Runtime source Dictionary is empty: " + code);
  const coverage = window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.applyJapanese(entries, code);
  let fullyTranslatedEntries = 0;
  let partiallyTranslatedEntries = 0;
  let entriesWithAnyJapaneseSense = 0;
  let entriesWithoutAnyJapaneseSense = 0;
  let entriesWithJapaneseHeadword = 0;
  const partialSenseSamples = [];
  for (const entry of entries) {
    const senses = Array.isArray(entry.senses) && entry.senses.length ? entry.senses : [entry];
    const translatedSenseCount = senses.filter(sense => Boolean(String(sense.definitionJa || "").trim())).length;
    if (translatedSenseCount > 0 && translatedSenseCount < senses.length) {
      partialSenseSamples.push({
        word: entry.word,
        translatedSenseCount,
        totalSenses: senses.length,
        missingSenseIndexes: senses.map((sense, index) => ({ sense, index }))
          .filter(({ sense }) => !String(sense.definitionJa || "").trim())
          .map(({ index }) => index),
        missingSenses: senses.map((sense, index) => ({ sense, index }))
          .filter(({ sense }) => !String(sense.definitionJa || "").trim())
          .map(({ sense, index }) => ({
            index,
            definition: sense.definition || "",
            definitionZh: sense.definitionZh || "",
            examples: sense.examples || [],
            examplesZh: sense.examplesZh || []
          })),
        missingSenseDetails: senses.map((sense, index) => ({ sense, index }))
          .filter(({ sense }) => !String(sense.definitionJa || "").trim())
          .map(({ sense, index }) => ({
            index,
            definition: sense.definition || "",
            definitionEn: sense.definitionEn || "",
            definitionZh: sense.definitionZh || "",
            examples: Array.isArray(sense.examples) ? sense.examples : (senses.length === 1 ? (entry.examples || []) : [])
          }))
      });
    }
    if (entry.headwordTranslations?.ja) entriesWithJapaneseHeadword++;
    if (translatedSenseCount === senses.length) fullyTranslatedEntries++;
    else if (translatedSenseCount > 0) partiallyTranslatedEntries++;
    else entriesWithoutAnyJapaneseSense++;
    if (translatedSenseCount > 0) entriesWithAnyJapaneseSense++;
  }
  if (entriesWithAnyJapaneseSense !== coverage.translatedEntries) {
    throw new Error(code + ": entry-level coverage disagrees with the overlay runtime");
  }
  const missing = entries.filter(entry => !entry.definitionJa || !entry.headwordTranslations?.ja);
  const missingSlice = missing.slice(offset, offset + limit).map(entry => ({
    word: entry.word,
    part: entry.part || "",
    morphology: entry.morphology || null,
    derivedFrom: entry.morphology?.derivedFrom || null,
    senses: (Array.isArray(entry.senses) && entry.senses.length ? entry.senses : [entry]).map(sense => ({
      definition: sense.definition || "",
      definitionEn: sense.definitionEn || "",
      definitionZh: sense.definitionZh || "",
      examples: sense.examples || [],
      examplesEn: sense.examplesEn || [],
      examplesZh: sense.examplesZh || []
    }))
  }));
  report[code] = {
    totalEntries: entries.length,
    translatedEntries: coverage.translatedEntries,
    entriesWithAnyJapaneseSense,
    fullyTranslatedEntries,
    partiallyTranslatedEntries,
    entriesWithoutAnyJapaneseSense,
    entriesWithJapaneseHeadword,
    partialSenseSamples,
    missingEntries: coverage.missingEntries,
    totalSenses: coverage.totalSenses,
    translatedSenses: coverage.translatedSenses,
    missingSenses: coverage.missingSenses,
    complete: coverage.complete,
    missingOffset: offset,
    missingReturned: missingSlice.length,
    missingSample: dumpMissing ? missingSlice : missingSlice.slice(0, 10)
  };
}

process.stdout.write(JSON.stringify({
  sourceAssetsLoaded: sourceFiles.length,
  languages: report
}, null, 2) + "\n");
