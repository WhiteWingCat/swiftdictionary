import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const failures = [];

function extractJsonLiteral(source, marker, opener) {
  const markerAt = source.indexOf(marker);
  if (markerAt < 0) throw new Error("Missing source marker: " + marker);
  const start = source.indexOf(opener, markerAt);
  if (start < 0) throw new Error("Missing JSON literal after: " + marker);
  const closer = opener === "[" ? "]" : "}";
  let depth = 0;
  let quote = null;
  let escaped = false;
  let lineComment = false;
  let blockComment = false;
  for (let i = start; i < source.length; i += 1) {
    const ch = source[i];
    const next = source[i + 1];
    if (lineComment) { if (ch === "\n") lineComment = false; continue; }
    if (blockComment) { if (ch === "*" && next === "/") { blockComment = false; i += 1; } continue; }
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (ch === "\\") { escaped = true; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "/" && next === "/") { lineComment = true; i += 1; continue; }
    if (ch === "/" && next === "*") { blockComment = true; i += 1; continue; }
    if (ch === '"' || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === opener) depth += 1;
    else if (ch === closer) {
      depth -= 1;
      if (depth === 0) return JSON.parse(source.slice(start, i + 1));
    }
  }
  throw new Error("Unclosed JSON literal after: " + marker);
}

const base = extractJsonLiteral(read("data/languages/english-dictionary.js"), "window.SWIFT_ENGLISH_BASE_DICTIONARY =", "[");
const expansionSource = read("data/english-expansion.js");
const expansion = extractJsonLiteral(expansionSource, "window.SWIFT_ENGLISH_EXPANSION =", "[");
// Tranches 11 and 12 are part of the cumulative uniqueness, translation and runtime-registration audit.
const batches = [];
for (let n = 1; n <= 17; n += 1) {
  const suffix = String(n).padStart(2, "0");
  const file = `data/english-expansion-u3-6-batch-${suffix}.js`;
  const batch = extractJsonLiteral(read(file), `window.SWIFT_ENGLISH_U36_BATCH_${suffix} =`, "[");
  batches.push({ file, entries: batch });
}
const translationsSource = read("data/languages/english-u3-6-malay-translations.js");
const translations = extractJsonLiteral(translationsSource, "Object.assign(root.languages.en,", "{");
for (const suffix of ["08", "09", "10", "11", "12", "13", "14", "15", "16", "17"]) {
  const source = read(`data/languages/english-u3-6-malay-translations-${suffix}.js`);
  Object.assign(translations, extractJsonLiteral(source, "Object.assign(root.languages.en,", "{"));
}
const allEntries = [...base, ...expansion, ...batches.flatMap(batch => batch.entries)];
const newEntries = batches.flatMap(batch => batch.entries);
const normalizedWords = allEntries.map(entry => String(entry.word || "").normalize("NFKC").toLowerCase().trim());
const duplicateWords = normalizedWords.filter((word, index) => normalizedWords.indexOf(word) !== index);
const missing = [];

if (base.length !== 810) failures.push("Unexpected baseline count: " + base.length);
if (expansion.length !== 506) failures.push("Unexpected legacy expansion count: " + expansion.length);
if (batches.slice(0, 9).some(batch => batch.entries.length !== 25) || batches[9]?.entries.length !== 200 || batches[10]?.entries.length !== 109 || batches[11]?.entries.length !== 25 || batches[12]?.entries.length !== 130 || batches[13]?.entries.length !== 117 || batches[14]?.entries.length !== 148 || batches[15]?.entries.length !== 82 || batches[16]?.entries.length !== 62) failures.push("Expected 25 entries in tranches 01-09, 200 in tranche 10, 109 in tranche 11, 25 in tranche 12, 130 in tranche 13 and 117 in tranche 14 and 148 in tranche 15.");
if (allEntries.length !== 2414) failures.push("Expected 2,414 total unique English headwords; found " + allEntries.length + ".");
if (duplicateWords.length) failures.push("Duplicate headwords: " + [...new Set(duplicateWords)].join(", "));

for (const entry of newEntries) {
  const translation = translations[entry.word];
  const sense = translation?.senses?.[0];
  if (!entry.id || !entry.word || !entry.part || !entry.definition || !entry.phonetic || !entry.definitionZh) missing.push(entry.word + ": core fields");
  if (!Array.isArray(entry.examples) || entry.examples.length !== 2 || !Array.isArray(entry.examplesZh) || entry.examplesZh.length !== 2) missing.push(entry.word + ": English/Chinese examples");
  if (!entry.categories?.length) missing.push(entry.word + ": category");
  if (entry.sourceMetadata?.authoringMethod !== "ai-assisted" || entry.sourceMetadata?.reviewStatus !== "draft") missing.push(entry.word + ": content provenance");
  if (entry.translationMetadata?.zh?.status !== "machine_assisted_draft" || entry.translationMetadata?.ms?.status !== "machine_assisted_draft") missing.push(entry.word + ": translation provenance");
  if (!translation?.headwordMs || typeof sense?.definitionMs !== "string" || !sense.definitionMs.trim() || !Array.isArray(sense.examplesMs) || sense.examplesMs.length !== 2) missing.push(entry.word + ": Malay headword/definition/examples");
  if (/[A-Za-z]/.test(String(entry.definitionZh || "")) || (entry.examplesZh || []).some(value => /[A-Za-z]/.test(value))) missing.push(entry.word + ": Chinese text contains untranslated Latin text");
  const hasHan = value => [...String(value || "")].some(char => {
    const cp = char.codePointAt(0);
    return (cp >= 0x3400 && cp <= 0x9fff) || (cp >= 0x3000 && cp <= 0x303f);
  });
  if (hasHan(sense?.definitionMs) || (sense?.examplesMs || []).some(hasHan)) missing.push(entry.word + ": Malay text contains CJK characters");
}
if (missing.length) failures.push(...missing);

for (const [word, uk, us, alias] of [
  ["civilization", "civilisation", "civilization", "civilisation"],
  ["theatre", "theatre", "theater", "theater"]
]) {
  const entry = newEntries.find(item => item.word === word);
  if (!entry || entry.variantPolicy !== "linked-variant" || entry.variants?.uk?.spelling !== uk || entry.variants?.us?.spelling !== us || !entry.searchAliases?.includes(alias)) {
    failures.push("Incomplete UK/US spelling metadata or alias for " + word);
  }
}
const manifest = JSON.parse(read("content/languages/en/manifest.json"));
const loader = read("js/core/content-loader.js");
const app = read("index.html");
const adapters = read("js/languages/adapters.js");
if (manifest.contentVersion !== "u3.6.0-phase6-dictionary-17" || manifest.packages?.dictionary?.knownHeadwordCount !== 2414) failures.push("English manifest version/count does not match the current package.");
if (JSON.stringify(manifest.translationTargets) !== JSON.stringify(["en", "zh", "ms", "ja"])) failures.push("English translation targets must preserve en, zh, ms and include Japanese support as the fourth target.");
if (!manifest.translationPairs?.some(pair => pair.sourceLanguageCode === "en" && pair.targetLanguageCode === "ja" && pair.status === "available-for-existing-course")) failures.push("English manifest must declare Japanese as an available support translation for the existing course.");
for (let n = 1; n <= 17; n += 1) {
  const suffix = String(n).padStart(2, "0");
  if (!manifest.packages.dictionary.files.includes(`data/english-expansion-u3-6-batch-${suffix}.js`) || !loader.includes(`SWIFT_ENGLISH_U36_BATCH_${suffix}`)) failures.push("Tranche " + n + " is not registered in the manifest and runtime loader.");
}
for (const suffix of ["08", "09", "10", "11"]) {
  if (!manifest.packages.dictionary.files.includes(`data/languages/english-u3-6-malay-translations-${suffix}.js`) || !loader.includes(`english-u3-6-malay-translations-${suffix}.js?v=3.6.0-p${suffix === "08" ? "3" : suffix === "09" ? "4" : suffix === "10" ? "5" : "7"}`)) failures.push("Tranche " + suffix + " Malay overlay is not registered/cache-versioned.");
}
if (!loader.includes("english-u3-6-malay-translations-12.js?v=3.6.0-p9")) failures.push("Tranche 12 Malay overlay is not cache-versioned in the runtime loader.");
if (!loader.includes("english-u3-6-malay-translations-13.js?v=3.6.0-p10")) failures.push("Tranche 13 Malay overlay is not cache-versioned in the runtime loader.");
if (!loader.includes("english-u3-6-malay-translations-14.js?v=3.6.0-p11")) failures.push("Tranche 14 Malay overlay is not cache-versioned in the runtime loader.");
if (!loader.includes("english-u3-6-malay-translations-15.js?v=3.6.0-p12")) failures.push("Tranche 15 Malay overlay is not cache-versioned in the runtime loader.");
if (!loader.includes("english-u3-6-malay-translations-16.js?v=3.6.0-p13")) failures.push("Tranche 16 Malay overlay is not cache-versioned in the runtime loader.");
if (!loader.includes("english-u3-6-malay-translations-17.js?v=3.6.0-p14")) failures.push("Tranche 17 Malay overlay is not cache-versioned in the runtime loader.");
if (!loader.includes("english-u3-6-malay-translations-11.js?v=3.6.0-p7")) failures.push("Tranche 11 Malay overlay is not cache-versioned in the runtime loader.");
if (!loader.includes("english-u3-6-malay-translations.js?v=3.6.0-p2")) failures.push("Base English Malay overlay is not cache-versioned in the loader.");
if (!loader.includes('"en|ms": Object.freeze({') || !loader.includes('"zh|ms": Object.freeze({')) failures.push("Malay dictionary supplemental assets must be registered by explicit directed language pair.");
if (!loader.includes("data/languages/malay-dictionary-translations-en.js?v=3.2.0-p2") || !loader.includes("data/languages/malay-dictionary-translations-zh.js?v=3.2.0-p2")) failures.push("English/Chinese Malay dictionary translation slices must remain cache-versioned in the pair map.");
if (!loader.includes('en: "u3.6.0-phase6-dictionary-17"')) failures.push("English content loader cache version is stale.");
if (!adapters.includes("entry?.searchAliases") || !adapters.includes("entry?.variants?.uk?.spelling") || !adapters.includes("entry?.variants?.us?.spelling")) failures.push("English dictionary search does not index linked spelling aliases.");
if (!app.includes("item.examplesZh?.[exampleIndex]") || !app.includes("item.examplesMs?.[exampleIndex]")) failures.push("Dictionary example translations are not rendered for the selected support language.");
if (!app.includes("js/core/content-loader.js?v=3.10.0-ja56") || !app.includes("js/languages/adapters.js?v=3.6.0-p2") || !app.includes("js/core/dictionary-translation-overlay.js?v=3.10.0-ja55")) failures.push("Changed English runtime scripts are not cache-busted.");

const report = {
  update: "U3.6 Phase 2",
  baselineCount: base.length,
  legacyExpansionCount: expansion.length,
  newTranches: batches.map(batch => ({ file: batch.file, entries: batch.entries.length })),
  newHeadwords: newEntries.length,
  projectedUniqueHeadwords: allEntries.length,
  uniqueHeadwords: new Set(normalizedWords).size,
  newChineseTranslations: newEntries.length,
  newMalayTranslations: newEntries.filter(entry => Boolean(translations[entry.word]?.senses?.[0]?.definitionMs) && translations[entry.word].senses[0].examplesMs?.length === 2).length,
  translationTargets: manifest.translationTargets,
  variantPairs: ["civilization", "theatre"],
  failures
};
console.log(JSON.stringify(report, null, 2));
if (failures.length) process.exitCode = 1;
