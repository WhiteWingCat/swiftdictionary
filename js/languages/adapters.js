/* Language-specific linguistic behaviour behind one shared adapter contract. */
(() => {
  "use strict";
  const adapters = Object.create(null);
  const japaneseSegmenter = typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter("ja-JP", { granularity:"word" })
    : null;
  const registry = () => window.SWIFT_LANGUAGE_REGISTRY;
  function register(code, adapter) {
    if (!registry()?.has(code)) throw new Error("Register language metadata before its adapter: " + code);
    if (adapters[code]) throw new Error("Language adapter already registered: " + code);
    adapters[code] = Object.freeze({ code, ...adapter });
  }
  const normalise = value => String(value ?? "").normalize("NFKC").trim();
  const english = {
    locale:"en", script:"Latn", gridMode:"word", pronunciationLabel:"IPA", morphology:"english", flashcardModes:["word","definition","mixed","sentence"], flashcardCardSets:["all","common","nouns","verbs","adjectives","adverbs","phrases","terms"],
    normaliseSearch(value) { return normalise(value).toLocaleLowerCase("en").replace(/\s+/g," "); },
    searchFields(entry) { return [...new Set([entry?.word, ...(Array.isArray(entry?.searchAliases) ? entry.searchAliases : []), entry?.variants?.uk?.spelling, entry?.variants?.us?.spelling].filter(Boolean))]; },
    matchesSearch(entry, query) { const q=this.normaliseSearch(query); return !q || this.searchFields(entry).some(value=>this.normaliseSearch(value).includes(q)); },
    matchesGridEntry(entry) { return Boolean(entry && typeof entry.word === "string" && entry.word.trim()); },
    sort(a,b) { return String(a?.word||"").localeCompare(String(b?.word||""),"en"); },
    displayPronunciation(entry) { return entry?.phonetic || ""; },
    getLabel() { return "English"; }
  };
  const chinese = {
    locale:"zh-CN", script:"Hans", gridMode:"single-han", pronunciationLabel:"Pinyin", morphology:"chinese", flashcardModes:["word","definition","translation","sentence"], flashcardCardSets:["all","characters","vocabulary","phrases"],
    normaliseSearch(value) { return normalise(value).normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase("zh-CN").replace(/[\s\p{P}\p{S}]+/gu,""); },
    searchFields(entry) { return [entry?.word, entry?.phonetic]; },
    matchesSearch(entry, query) {
      const q=this.normaliseSearch(query);
      return !q || this.searchFields(entry).some(value=>this.normaliseSearch(value).includes(q));
    },
    matchesGridEntry(entry) { return Boolean(entry && typeof entry.word === "string" && [...entry.word].length === 1 && /\p{Script=Han}/u.test(entry.word)); },
    sort(a,b) { return String(a?.word||"").localeCompare(String(b?.word||""),"zh-CN"); },
    displayPronunciation(entry) { return entry?.phonetic || ""; },
    getLabel() { return "简体中文"; }
  };
  const malay = {
    locale:"ms-MY", script:"Latn", gridMode:"word", pronunciationLabel:"Sebutan", morphology:"malay-affixation", flashcardModes:["word","definition","mixed","sentence"], flashcardCardSets:["all","common","nouns","verbs","adjectives","phrases"],
    normaliseSearch(value) { return normalise(value).toLocaleLowerCase("ms-MY").replace(/\s+/g," "); },
    getSearchForms(entry) {
      const explicit = Array.isArray(entry?.searchForms) ? entry.searchForms : [];
      const morphology = Array.isArray(entry?.morphology?.forms) ? entry.morphology.forms : [];
      return [...new Set([...explicit, ...morphology].filter(value => typeof value === "string" && value.trim()))];
    },
    describeMorphology(entry) { return entry?.morphology || null; },
    searchFields(entry) { return [entry?.word, ...this.getSearchForms(entry)]; },
    matchesSearch(entry, query) {
      const q=this.normaliseSearch(query);
      return !q || this.searchFields(entry).some(value => this.normaliseSearch(value).includes(q));
    },
    matchesGridEntry(entry) { return Boolean(entry && typeof entry.word === "string" && entry.word.trim()); },
    sort(a,b) { return String(a?.word||"").localeCompare(String(b?.word||""),"ms-MY"); },
    displayPronunciation(entry) { return entry?.pronunciation || entry?.phonetic || ""; },
    getLabel() { return "Bahasa Melayu"; }
  };
  register("en", english);
  register("zh", chinese);
  register("ms", malay);
  const japanese = {
    locale:"ja-JP", script:"Jpan", gridMode:"word", pronunciationLabel:"読み方",
    morphology:"japanese-inflection", tokenisation:"intl-segmenter",
    // Keep authored/display text in NFC. Search-only NFKC makes compatibility
    // forms such as half-width katakana discoverable without rewriting data.
    normaliseSource(value) { return String(value ?? "").normalize("NFC"); },
    normaliseSearch(value) {
      return String(value ?? "").normalize("NFKC").trim().toLocaleLowerCase("ja-JP").replace(/\s+/gu,"");
    },
    searchFields(entry) {
      const forms = [
        ...(Array.isArray(entry?.forms) ? entry.forms : []),
        ...(Array.isArray(entry?.morphology?.forms) ? entry.morphology.forms : [])
      ].flatMap(form => typeof form === "string" ? [form] : [form?.surface, form?.reading]);
      return [...new Set([
        entry?.word, entry?.reading, entry?.kana, entry?.hiragana,
        entry?.katakana, entry?.pronunciation, entry?.phonetic, entry?.romaji,
        ...(Array.isArray(entry?.searchAliases) ? entry.searchAliases : []),
        ...(Array.isArray(entry?.searchForms) ? entry.searchForms : []),
        ...forms
      ].filter(value => typeof value === "string" && value.trim()))];
    },
    matchesSearch(entry, query) {
      const q=this.normaliseSearch(query);
      return !q || this.searchFields(entry).some(value=>this.normaliseSearch(value).includes(q));
    },
    tokenize(value) {
      if (!japaneseSegmenter) return null;
      return [...japaneseSegmenter.segment(String(value ?? ""))].map(part => ({
        segment:part.segment, index:part.index, isWordLike:Boolean(part.isWordLike)
      }));
    },
    matchesGridEntry(entry) {
      return Boolean(entry && typeof entry.word === "string" && entry.word.trim());
    },
    sort(a,b) { return String(a?.word||"").localeCompare(String(b?.word||""),"ja-JP"); },
    displayPronunciation(entry) { return entry?.reading || entry?.kana || entry?.pronunciation || ""; },
    getLabel() { return "日本語"; }
  };
  if (registry()?.has("ja")) register("ja", japanese);
  const api = Object.freeze({
    get(code) { return adapters[registry()?.normaliseCode(code)] || null; },
    has(code) { return Boolean(this.get(code)); },
    list() { return Object.keys(adapters).map(code => adapters[code]); },
    register
  });
  window.SWIFT_LANGUAGE_ADAPTERS = api;
})();