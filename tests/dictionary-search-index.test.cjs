const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

function loadSearchModules() {
  const window = { SWIFT_LANGUAGE_REGISTRY: { has: () => true, normaliseCode: code => String(code || "").toLowerCase() } };
  const context = vm.createContext({ window });
  vm.runInContext(read("js/languages/adapters.js"), context);
  vm.runInContext(read("js/core/dictionary-search-index.js"), context);
  return window;
}

test("precomputed Dictionary search preserves English, Chinese pinyin and Malay morphology semantics", () => {
  const window = loadSearchModules();
  const fixtures = {
    en: [
      { word: "water", part: "noun" },
      { word: "waterfall", part: "noun" },
      { word: "atlas", part: "noun" },
      { word: "book", part: "noun" }
    ],
    zh: [
      { word: "你", phonetic: "nǐ", categories: ["pronoun"] },
      { word: "是", phonetic: "shì", categories: ["verb"] },
      { word: "学", phonetic: "xué", categories: ["verb"] }
    ],
    ms: [
      { word: "jalan", part: "kata kerja", searchForms: ["berjalan", "menjalankan"], morphology: { forms: ["berjalan", "menjalankan"] } },
      { word: "makan", part: "kata kerja", searchForms: ["memakan", "dimakan"], morphology: { forms: ["memakan", "dimakan"] } },
      { word: "baik", part: "kata sifat", searchForms: ["terbaik"] }
    ]
  };
  const pinyinInitials = entry => ({ "你": ["N"], "是": ["S"], "学": ["X"] })[entry.word] || [];
  const queries = { en: ["AT", "water", "fall", "missing"], zh: ["ni", "shi", "xue", "你"], ms: ["berjalan", "MEMAKAN", "terbaik", "jalan"] };

  for (const code of ["en", "zh", "ms"]) {
    const adapter = window.SWIFT_LANGUAGE_ADAPTERS.get(code);
    const entries = fixtures[code];
    const original = JSON.stringify(entries);
    const index = window.SWIFT_DICTIONARY_SEARCH_INDEX.build(code, entries, adapter, pinyinInitials);
    assert.equal(index.source, entries);
    assert.equal(JSON.stringify(entries), original, code + " source records must not be mutated");
    for (const query of queries[code]) {
      const expected = entries.filter(entry => adapter.matchesGridEntry(entry) && adapter.matchesSearch(entry, query)).sort((a, b) => adapter.sort(a, b)).map(entry => entry.word);
      const normalized = adapter.normaliseSearch(query);
      const actual = Array.from(index.rows.filter(row => !normalized || row.searchFields.some(field => field.includes(normalized))), row => row.entry.word);
      assert.deepEqual(actual, expected, code + " search results must match the original adapter semantics for " + query);
    }
  }

  const chineseIndex = window.SWIFT_DICTIONARY_SEARCH_INDEX.build("zh", fixtures.zh, window.SWIFT_LANGUAGE_ADAPTERS.get("zh"), pinyinInitials);
  assert.deepEqual(Array.from(chineseIndex.availableLetters).sort(), ["N", "S", "X"]);
  assert.equal(chineseIndex.hasChineseCategories, true);
  const malayIndex = window.SWIFT_DICTIONARY_SEARCH_INDEX.build("ms", fixtures.ms, window.SWIFT_LANGUAGE_ADAPTERS.get("ms"), pinyinInitials);
  assert.equal(malayIndex.rows.length, 3);
  assert.ok(malayIndex.availableLetters.has("J"));
});

test("precomputed Dictionary rows are sorted once and retain original entry references", () => {
  const window = loadSearchModules();
  const adapter = window.SWIFT_LANGUAGE_ADAPTERS.get("en");
  const entries = [{ word: "zebra" }, { word: "apple" }, { word: "water" }];
  const index = window.SWIFT_DICTIONARY_SEARCH_INDEX.build("en", entries, adapter);
  assert.deepEqual(Array.from(index.rows, row => row.entry.word), ["apple", "water", "zebra"]);
  assert.ok(index.rows.every(row => entries.includes(row.entry)));
  assert.deepEqual(Array.from(index.availableLetters).sort(), ["A", "W", "Z"]);
});


test("English search accepts linked British and American spelling variants", () => {
  const window = loadSearchModules();
  const adapter = window.SWIFT_LANGUAGE_ADAPTERS.get("en");
  const entries = [{
    word: "civilization",
    part: "noun",
    searchAliases: ["civilisation"],
    variantPolicy: "linked-variant",
    variants: {
      uk: { spelling: "civilisation", label: "British English" },
      us: { spelling: "civilization", label: "American English" }
    }
  }];
  const index = window.SWIFT_DICTIONARY_SEARCH_INDEX.build("en", entries, adapter);
  for (const query of ["civilization", "civilisation"]) {
    const normalised = adapter.normaliseSearch(query);
    const found = index.rows.filter(row => row.searchFields.some(field => field.includes(normalised)));
    assert.deepEqual(Array.from(found, row => row.entry.word), ["civilization"]);
  }
});


test("Japanese precomputed Dictionary index searches kana readings and explicit inflected forms without mutating source",()=>{
 const window=loadSearchModules();
 const adapter=window.SWIFT_LANGUAGE_ADAPTERS.get("ja");
 const entries=[
  {word:"食べる",reading:"たべる",partOfSpeech:["verb"],forms:[{surface:"食べます",reading:"たべます",formType:"polite"}]},
  {word:"日本語",reading:"にほんご",romaji:"nihongo",searchForms:["にっぽんご"]}
 ];
 const original=JSON.stringify(entries);
 const index=window.SWIFT_DICTIONARY_SEARCH_INDEX.build("ja",entries,adapter);
 assert.equal(index.source,entries);
 assert.equal(JSON.stringify(entries),original,"Japanese authored records must not be mutated");
 for(const query of ["食べる","たべる","食べます","たべます","日本語","にほんご","nihongo","にっぽんご"]){
  const expected=entries.filter(entry=>adapter.matchesGridEntry(entry)&&adapter.matchesSearch(entry,query))
   .sort((a,b)=>adapter.sort(a,b)).map(entry=>entry.word);
  const normalized=adapter.normaliseSearch(query);
  const actual=Array.from(index.rows.filter(row=>!normalized||row.searchFields.some(field=>field.includes(normalized))),row=>row.entry.word);
  assert.deepEqual(actual,expected,"Japanese index results must match adapter semantics for "+query);
 }
});
