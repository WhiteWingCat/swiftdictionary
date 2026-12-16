const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const containsHan = value => [...String(value || "")].some(char => char.codePointAt(0) >= 0x3400 && char.codePointAt(0) <= 0x9fff);

global.window = {};
require("../data/languages/english-dictionary.js");
require("../data/english-expansion.js");
require("../data/english-expansion-u3-6-batch-01.js");
require("../data/english-expansion-u3-6-batch-02.js");
require("../data/english-expansion-u3-6-batch-03.js");
require("../data/english-expansion-u3-6-batch-04.js");
require("../data/english-expansion-u3-6-batch-05.js");
require("../data/english-expansion-u3-6-batch-06.js");
require("../data/english-expansion-u3-6-batch-07.js");
require("../data/english-expansion-u3-6-batch-08.js");
require("../data/english-expansion-u3-6-batch-10.js");
require("../data/english-expansion-u3-6-batch-11.js");
require("../data/english-expansion-u3-6-batch-12.js");
require("../data/english-expansion-u3-6-batch-13.js");
require("../data/english-expansion-u3-6-batch-14.js");
require("../data/english-expansion-u3-6-batch-15.js");
require("../data/english-expansion-u3-6-batch-16.js");
require("../data/english-expansion-u3-6-batch-17.js");
require("../data/english-expansion-u3-6-batch-09.js");
require("../data/languages/malay-dictionary-translations-en.js");
require("../data/languages/english-u3-6-malay-translations.js");
require("../data/languages/english-u3-6-malay-translations-08.js");
require("../data/languages/english-u3-6-malay-translations-10.js");
require("../data/languages/english-u3-6-malay-translations-11.js");
require("../data/languages/english-u3-6-malay-translations-12.js");
require("../data/languages/english-u3-6-malay-translations-13.js");
require("../data/languages/english-u3-6-malay-translations-14.js");
require("../data/languages/english-u3-6-malay-translations-15.js");
require("../data/languages/english-u3-6-malay-translations-16.js");
require("../data/languages/english-u3-6-malay-translations-17.js");
require("../data/languages/english-u3-6-malay-translations-09.js");
require("../js/core/dictionary-translation-overlay.js");

const entries = [
  ...(window.SWIFT_ENGLISH_BASE_DICTIONARY || []),
  ...(window.SWIFT_ENGLISH_EXPANSION || []),
  ...(window.SWIFT_ENGLISH_U36_BATCH_01 || []),
  ...(window.SWIFT_ENGLISH_U36_BATCH_02 || []),
  ...(window.SWIFT_ENGLISH_U36_BATCH_03 || []),
  ...(window.SWIFT_ENGLISH_U36_BATCH_04 || []),
  ...(window.SWIFT_ENGLISH_U36_BATCH_05 || []),
  ...(window.SWIFT_ENGLISH_U36_BATCH_06 || []),
  ...(window.SWIFT_ENGLISH_U36_BATCH_07 || []),
  ...(window.SWIFT_ENGLISH_U36_BATCH_08 || []),
  ...(window.SWIFT_ENGLISH_U36_BATCH_09 || []),
  ...(window.SWIFT_ENGLISH_U36_BATCH_10 || []),
  ...(window.SWIFT_ENGLISH_U36_BATCH_11 || []),
  ...(window.SWIFT_ENGLISH_U36_BATCH_12 || []),
  ...(window.SWIFT_ENGLISH_U36_BATCH_13 || []),
  ...(window.SWIFT_ENGLISH_U36_BATCH_14 || []),
  ...(window.SWIFT_ENGLISH_U36_BATCH_15 || []), ...(window.SWIFT_ENGLISH_U36_BATCH_16 || []), ...(window.SWIFT_ENGLISH_U36_BATCH_17 || [])
];
const batch = [...(window.SWIFT_ENGLISH_U36_BATCH_01 || []), ...(window.SWIFT_ENGLISH_U36_BATCH_02 || []), ...(window.SWIFT_ENGLISH_U36_BATCH_03 || []), ...(window.SWIFT_ENGLISH_U36_BATCH_04 || []), ...(window.SWIFT_ENGLISH_U36_BATCH_05 || []), ...(window.SWIFT_ENGLISH_U36_BATCH_06 || []), ...(window.SWIFT_ENGLISH_U36_BATCH_07 || []), ...(window.SWIFT_ENGLISH_U36_BATCH_08 || []), ...(window.SWIFT_ENGLISH_U36_BATCH_09 || []), ...(window.SWIFT_ENGLISH_U36_BATCH_10 || []), ...(window.SWIFT_ENGLISH_U36_BATCH_11 || []), ...(window.SWIFT_ENGLISH_U36_BATCH_12 || []), ...(window.SWIFT_ENGLISH_U36_BATCH_13 || []), ...(window.SWIFT_ENGLISH_U36_BATCH_14 || []), ...(window.SWIFT_ENGLISH_U36_BATCH_15 || []), ...(window.SWIFT_ENGLISH_U36_BATCH_16 || []), ...(window.SWIFT_ENGLISH_U36_BATCH_17 || [])];

test("U3.6 tranche 01 adds 25 unique, structurally complete English headwords", () => {
  assert.equal(window.SWIFT_ENGLISH_U36_BATCH_01.length, 25);
  assert.equal(window.SWIFT_ENGLISH_U36_BATCH_02.length, 25);
  assert.equal(window.SWIFT_ENGLISH_U36_BATCH_03.length, 25);
  assert.equal(window.SWIFT_ENGLISH_U36_BATCH_04.length, 25);
  assert.equal(window.SWIFT_ENGLISH_U36_BATCH_05.length, 25);
  assert.equal(window.SWIFT_ENGLISH_U36_BATCH_06.length, 25);
  assert.equal(window.SWIFT_ENGLISH_U36_BATCH_07.length, 25);
  assert.equal(window.SWIFT_ENGLISH_U36_BATCH_08.length, 25);
  assert.equal(window.SWIFT_ENGLISH_U36_BATCH_09.length, 25);
  assert.equal(window.SWIFT_ENGLISH_U36_BATCH_10.length, 200);
  assert.equal(window.SWIFT_ENGLISH_U36_BATCH_11.length, 109);
  assert.equal(window.SWIFT_ENGLISH_U36_BATCH_12.length, 25);
  assert.equal(window.SWIFT_ENGLISH_U36_BATCH_13.length, 130);
  assert.equal(window.SWIFT_ENGLISH_U36_BATCH_14.length, 117);
  assert.equal(window.SWIFT_ENGLISH_U36_BATCH_15.length, 148);
  assert.equal(window.SWIFT_ENGLISH_U36_BATCH_16.length, 82);
  assert.equal(window.SWIFT_ENGLISH_U36_BATCH_17.length, 62);
  assert.equal(batch.length, 1098);
  assert.equal(entries.length, 2414);
  assert.equal(new Set(entries.map(item => item.word.normalize("NFKC").toLowerCase())).size, 2414);
  for (const item of batch) {
    assert.ok(item.id && item.word && item.part && item.definition && item.definitionZh);
    assert.ok(item.phonetic.startsWith("/") && item.phonetic.endsWith("/") && item.phonetic.length > 2, item.word + " IPA");
    assert.equal(item.examples.length, 2, item.word + " English examples");
    assert.equal(item.examplesZh.length, 2, item.word + " Chinese examples");
    assert.ok(item.categories.length > 0);
    assert.equal(item.sourceMetadata?.authoringMethod, "ai-assisted");
    assert.equal(item.sourceMetadata?.reviewStatus, "draft");
    assert.equal(item.translationMetadata?.zh?.status, "machine_assisted_draft");
    assert.equal(item.translationMetadata?.ms?.reviewerId, null);
  }
  const regional = batch.find(item => item.word === "civilization");
  assert.equal(regional.variantPolicy, "linked-variant");
  assert.equal(regional.variants.uk.spelling, "civilisation");
  assert.equal(regional.variants.us.spelling, "civilization");
  assert.ok(regional.searchAliases.includes("civilisation"));
  const theatre = batch.find(item => item.word === "theatre");
  assert.equal(theatre.variants.uk.spelling, "theatre");
  assert.equal(theatre.variants.us.spelling, "theater");
  assert.ok(theatre.searchAliases.includes("theater"));
});

test("final tranche 15 examples use the English, Chinese and Malay headwords in context", () => {
  for (const item of window.SWIFT_ENGLISH_U36_BATCH_15) {
    const primaryZh = item.definitionZh.split(/[；;]/)[0];
    const primaryMs = window.SWIFT_DICTIONARY_MS_TRANSLATIONS.languages.en[item.word].headwordMs.split(/[;]/)[0];
    assert.ok(item.examples.every(example => example.toLowerCase().includes(item.word.toLowerCase())), item.word + " English examples");
    assert.ok(item.examplesZh.every(example => example.includes(primaryZh)), item.word + " Chinese examples");
    assert.ok(window.SWIFT_DICTIONARY_MS_TRANSLATIONS.languages.en[item.word].senses[0].examplesMs.every(example => example.includes(primaryMs)), item.word + " Malay examples");
  }
});

test("morphology tranche 16 entries have headword-specific examples and Malay overlay coverage",()=>{
  for(const item of window.SWIFT_ENGLISH_U36_BATCH_16){
    assert.ok(item.examples.every(example=>example.toLowerCase().includes(item.word.toLowerCase())),item.word+" English examples contain headword");
    assert.ok(item.examplesZh.every(value=>!/[A-Za-z]/.test(value)),item.word+" Chinese examples contain no untranslated Latin text");
    const translated=window.SWIFT_DICTIONARY_MS_TRANSLATIONS.languages.en[item.word];
    assert.ok(translated?.headwordMs,item.word+" Malay headword");
    assert.ok(translated?.senses?.[0]?.definitionMs,item.word+" Malay definition");
    assert.equal(translated.senses[0].examplesMs.length,2,item.word+" Malay examples");
  }
});

test("morphology tranche 17 entries have headword-specific examples and Malay overlay coverage",()=>{
  for(const item of window.SWIFT_ENGLISH_U36_BATCH_17){
    assert.ok(item.examples.every(example=>example.toLowerCase().includes(item.word.toLowerCase())),item.word+" English examples contain headword");
    assert.ok(item.examplesZh.every(value=>!/[A-Za-z]/.test(value)),item.word+" Chinese examples contain no untranslated Latin text");
    const translated=window.SWIFT_DICTIONARY_MS_TRANSLATIONS.languages.en[item.word];
    assert.ok(translated?.headwordMs,item.word+" Malay headword");
    assert.ok(translated?.senses?.[0]?.definitionMs,item.word+" Malay definition");
    assert.equal(translated.senses[0].examplesMs.length,2,item.word+" Malay examples");
  }
});

test("U3.6 English-to-Malay overlay supplies headwords, definitions and both translated examples", () => {
  const coverage = window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY.apply(entries, "en");
  assert.equal(coverage.totalEntries, 2414);
  assert.equal(coverage.translatedEntries, 2414);
  assert.equal(coverage.complete, true);
  for (const item of batch) {
    assert.ok(item.headwordMs, item.word + " Malay headword");
    assert.equal(typeof item.definitionMs, "string", item.word + " Malay definition");
    assert.ok(item.definitionMs.trim());
    assert.equal(item.examplesMs.length, 2, item.word + " Malay examples");
    assert.ok(item.examplesMs.every(value => typeof value === "string" && value.trim()));
    assert.equal(item.translationStatus?.ms, "machine_assisted_draft");
    assert.doesNotMatch(item.definitionZh, /[A-Za-z]/, item.word + " Chinese definition must not contain untranslated English");
    assert.ok(item.examplesZh.every(value => !/[A-Za-z]/.test(value)), item.word + " Chinese examples");
    assert.equal(containsHan(item.definitionMs), false, item.word + " Malay definition must not contain Chinese");
    assert.ok(item.examplesMs.every(value => !containsHan(value)), item.word + " Malay examples");
  }
});

test("English manifest and loader expose English, Simplified Chinese and Malay translation paths", () => {
  const manifest = JSON.parse(fs.readFileSync("content/languages/en/manifest.json", "utf8"));
  const loader = fs.readFileSync("js/core/content-loader.js", "utf8");
  const overlay = fs.readFileSync("index.html", "utf8");
  assert.deepEqual(manifest.translationTargets, ["en", "zh", "ms", "ja"]);
  assert.equal(manifest.contentVersion, "u3.6.0-phase6-dictionary-17");
  assert.equal(manifest.packages.dictionary.knownHeadwordCount, 2414);
  assert.deepEqual(manifest.packages.dailyLearning.catalogueCounts, {dailyTopic:56,dailyApplication:50,dailyDiscovery:186,dailyRevision:"adaptive"});
  for (const tranche of ["01","02","03","04"]) assert.ok(manifest.packages.dailyLearning.files.includes("data/english-daily-learning-u3-6-tranche-"+tranche+".js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/english-expansion-u3-6-batch-01.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/english-expansion-u3-6-batch-02.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/english-expansion-u3-6-batch-03.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/english-expansion-u3-6-batch-04.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/english-expansion-u3-6-batch-05.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/english-expansion-u3-6-batch-06.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/english-expansion-u3-6-batch-07.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/english-expansion-u3-6-batch-08.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/english-expansion-u3-6-batch-09.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/english-expansion-u3-6-batch-10.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/english-expansion-u3-6-batch-11.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/english-expansion-u3-6-batch-12.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/english-expansion-u3-6-batch-13.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/english-expansion-u3-6-batch-14.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/english-expansion-u3-6-batch-15.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/english-expansion-u3-6-batch-16.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/languages/english-u3-6-malay-translations-16.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/english-expansion-u3-6-batch-17.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/languages/english-u3-6-malay-translations-17.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/languages/english-u3-6-malay-translations-15.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/languages/english-u3-6-malay-translations-13.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/languages/english-u3-6-malay-translations-14.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/languages/english-u3-6-malay-translations-12.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/languages/english-u3-6-malay-translations-11.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/languages/english-u3-6-malay-translations-09.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/languages/english-u3-6-malay-translations-10.js"));
  assert.ok(manifest.packages.dictionary.files.includes("data/languages/english-u3-6-malay-translations-08.js"));
  assert.ok(loader.includes("SWIFT_ENGLISH_U36_BATCH_01"));
  assert.ok(loader.includes("SWIFT_ENGLISH_U36_BATCH_08"));
  assert.ok(loader.includes("SWIFT_ENGLISH_U36_BATCH_09"));
  assert.ok(loader.includes("SWIFT_ENGLISH_U36_BATCH_10"));
  assert.ok(loader.includes("SWIFT_ENGLISH_U36_BATCH_11"));
  assert.ok(loader.includes("SWIFT_ENGLISH_U36_BATCH_12"));
  assert.ok(loader.includes("SWIFT_ENGLISH_U36_BATCH_13"));
  assert.ok(loader.includes("SWIFT_ENGLISH_U36_BATCH_14"));
  assert.ok(loader.includes("SWIFT_ENGLISH_U36_BATCH_15"));
  assert.ok(loader.includes("english-u3-6-malay-translations-12.js"));
  assert.ok(loader.includes("english-u3-6-malay-translations-13.js"));
  assert.ok(loader.includes("english-u3-6-malay-translations-14.js"));
  assert.ok(loader.includes("english-u3-6-malay-translations-08.js"));
  assert.ok(loader.includes("english-u3-6-malay-translations-09.js"));
  assert.ok(loader.includes("english-u3-6-malay-translations-10.js"));
  assert.ok(loader.includes("english-u3-6-malay-translations-11.js"));
  assert.ok(loader.includes("english-u3-6-malay-translations.js"));
  assert.ok(loader.includes('"en|ms": Object.freeze({'));
  assert.ok(loader.includes('"zh|ms": Object.freeze({'));
  assert.ok(loader.includes("data/languages/malay-dictionary-translations-en.js?v=3.2.0-p2"));
  assert.ok(loader.includes("data/languages/malay-dictionary-translations-zh.js?v=3.2.0-p2"));
  assert.ok(overlay.includes("item.examplesZh?.[exampleIndex]"));
  assert.ok(overlay.includes("item.examplesMs?.[exampleIndex]"));
});

test("English-to-English selection does not create duplicate translation lines", () => {
  const html = fs.readFileSync("index.html", "utf8");
  assert.match(html, /translationLanguage === "zh" \? item\.examplesZh/);
  assert.match(html, /translationLanguage === "ms" \? item\.examplesMs/);
  assert.match(html, /: ""/);
});


test("legacy English translation audit repairs known Malay headword artifacts and supplies paired examples", () => {
  const fixes = {"ability":"keupayaan; kemampuan","abiotic":"abiotik; bukan hidup","abrogate":"memansuhkan; membatalkan","accretion":"pertambahan beransur-ansur; pengumpulan","accurate":"tepat; jitu","apoptosis":"apoptosis; kematian sel terancang","heuristic":"heuristik; kaedah cuba jaya","lacunary":"tidak lengkap; mempunyai kelompangan","overwhelm":"membebani; mengatasi; menenggelamkan","parsimony":"kesederhanaan; prinsip penjimatan","pleiotropy":"pleiotropi; kesan pelbagai gen","shudder":"menggigil; menggeletar; getaran","transdisciplinary":"rentas disiplin; transdisiplin","measure":"mengukur; ukuran; langkah"};
  for (const [word, headwordMs] of Object.entries(fixes)) {
    const entry = entries.find(item => item.word === word);
    assert.ok(entry, word + " English entry");
    assert.equal(entry.headwordMs, headwordMs, word + " curated Malay headword");
    assert.equal(entry.examplesZh?.length, entry.examples.length, word + " Chinese examples");
    const source = window.SWIFT_DICTIONARY_MS_TRANSLATIONS.languages.en[word];
    assert.ok(source.senses.every(sense => sense.examplesMs?.length === 2), word + " Malay examples");
  }
});
