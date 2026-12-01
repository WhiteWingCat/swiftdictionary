import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { performance } from "node:perf_hooks";
import assert from "node:assert/strict";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const context = vm.createContext({
  window: { SWIFT_LANGUAGE_REGISTRY: { has: () => true, normaliseCode: code => String(code || "").toLowerCase() } }
});
for (const file of [
  "data/languages/english-dictionary.js",
  "data/english-expansion.js",
  "data/languages/chinese-dictionary.js",
  "data/chinese-characters.js",
  "data/languages/malay-dictionary.js",
  "js/languages/adapters.js",
  "js/core/dictionary-search-index.js"
]) vm.runInContext(read(file), context, { filename:file });

const window = context.window;
const datasets = {
  en: [...(window.SWIFT_ENGLISH_BASE_DICTIONARY || []), ...(window.SWIFT_ENGLISH_EXPANSION || [])],
  zh: [...new Map([...(window.SWIFT_CHINESE_BASE_DICTIONARY || []), ...(window.SWIFT_CHINESE_WORDS || [])].filter(entry => entry?.word).map(entry => [String(entry.word), entry])).values()],
  ms: window.SWIFT_MALAY_DICTIONARY || []
};
const queryCorpus = {
  en: ["water", "ing", "house", "tion", "good", "a", "z", "xyl"],
  zh: ["shi", "yi", "人", "zhong", "de", "xue"],
  ms: ["makan", "kan", "ber", "per", "meng", "jalan", "a", "xyl"]
};
const pinyinInitials = entry => [...new Set(String(entry?.phonetic || "").split(/\s*\/\s*/).map(reading => reading.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").charAt(0).toUpperCase()).filter(letter => /^[A-Z]$/.test(letter)))];
const median = values => { const sorted = [...values].sort((a, b) => a - b); return sorted[Math.floor(sorted.length / 2)] || 0; };
const average = values => values.reduce((sum, value) => sum + value, 0) / Math.max(1, values.length);

function scaledEntries(source, factor) {
  if (factor === 1) return source;
  return Array.from({ length:factor }, (_, scale) => source.map(entry => ({ ...entry, __benchmarkScale:scale }))).flat();
}
function baselineSearch(entries, adapter, query) {
  return entries.filter(entry => adapter.matchesGridEntry(entry) && adapter.matchesSearch(entry, query)).sort((a, b) => adapter.sort(a, b));
}
function indexedSearch(index, adapter, query) {
  const normalized = adapter.normaliseSearch(query);
  return index.rows.filter(row => !normalized || row.searchFields.some(field => field.includes(normalized))).map(row => row.entry);
}
function measureSearch(search, queries, iterations) {
  const perQuery = [];
  for (const query of queries) {
    const start = performance.now();
    for (let i = 0; i < iterations; i++) search(query);
    perQuery.push((performance.now() - start) / iterations);
  }
  return { meanMs:+average(perQuery).toFixed(3), medianMs:+median(perQuery).toFixed(3), perQueryMs:perQuery.map(value => +value.toFixed(3)) };
}

const report = [];
for (const languageCode of ["en", "zh", "ms"]) {
  const adapter = window.SWIFT_LANGUAGE_ADAPTERS.get(languageCode);
  for (const factor of [1, 5, 10, 20]) {
    const entries = scaledEntries(datasets[languageCode], factor);
    const buildStart = performance.now();
    const index = window.SWIFT_DICTIONARY_SEARCH_INDEX.build(languageCode, entries, adapter, pinyinInitials);
    const indexBuildMs = performance.now() - buildStart;
    const queries = queryCorpus[languageCode];
    for (const query of queries) {
      const expected = Array.from(baselineSearch(entries, adapter, query), entry => entry.word);
      const actual = Array.from(indexedSearch(index, adapter, query), entry => entry.word);
      assert.deepEqual(actual, expected, `${languageCode} indexed result mismatch for query "${query}" at ${factor}× scale`);
    }
    for (let warmup = 0; warmup < 10; warmup++) for (const query of queries) {
      baselineSearch(entries, adapter, query);
      indexedSearch(index, adapter, query);
    }
    const iterations = factor >= 20 ? 15 : factor >= 10 ? 30 : 100;
    const baseline = measureSearch(query => baselineSearch(entries, adapter, query), queries, iterations);
    const indexed = measureSearch(query => indexedSearch(index, adapter, query), queries, iterations);
    const normalizedTextUtf16Bytes = index.rows.reduce((total, row) => total + row.searchFields.reduce((sum, field) => sum + field.length * 2, 0), 0);
    report.push({
      languageCode,
      entries:index.rows.length,
      scale:factor,
      indexBuildMs:+indexBuildMs.toFixed(2),
      baselineMeanQueryMs:baseline.meanMs,
      indexedMeanQueryMs:indexed.meanMs,
      speedup:+(baseline.meanMs / Math.max(indexed.meanMs, 0.001)).toFixed(1),
      normalizedTextUtf16Bytes,
      resultParity:true
    });
  }
}
console.log(JSON.stringify({ note:"Microbenchmark only; not a real-device or field-performance guarantee.", results:report }, null, 2));
