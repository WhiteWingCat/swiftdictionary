/* Precomputed, language-aware Dictionary search index. */
(() => {
  "use strict";
  function build(languageCode, entries, adapter, getLetterInitials) {
    if (!Array.isArray(entries) || !adapter?.normaliseSearch || !adapter?.matchesGridEntry || !adapter?.sort) {
      throw new TypeError("A dictionary source array and complete language adapter are required.");
    }
    const rows = [];
    for (const entry of entries) {
      if (!adapter.matchesGridEntry(entry)) continue;
      const values = typeof adapter.searchFields === "function" ? adapter.searchFields(entry) : [entry?.word];
      const searchFields = values.map(value => adapter.normaliseSearch(value)).filter(Boolean);
      const word = String(entry?.word || "");
      const initials = adapter.gridMode === "single-han" ? getLetterInitials?.(entry) : "";
      rows.push({
        entry,
        searchFields,
        wordUpper: word.toUpperCase(),
        letterInitials: adapter.gridMode === "single-han" ? (Array.isArray(initials) ? initials.join("") : String(initials || "")) : "",
        parts: String(entry?.part || "").toLowerCase().split(/\s*\/\s*/).map(part => part.trim()),
        hasCategories: Array.isArray(entry?.categories) && entry.categories.length > 0
      });
    }
    rows.sort((a, b) => adapter.sort(a.entry, b.entry));
    const availableLetters = new Set();
    for (const row of rows) {
      if (adapter.gridMode === "single-han") {
        for (const initial of row.letterInitials) availableLetters.add(initial);
      } else {
        const initial = [...row.wordUpper][0];
        if (initial) availableLetters.add(initial);
      }
    }
    return Object.freeze({
      languageCode,
      source: entries,
      rows: Object.freeze(rows),
      availableLetters,
      hasChineseCategories: rows.some(row => row.hasCategories)
    });
  }
  window.SWIFT_DICTIONARY_SEARCH_INDEX = Object.freeze({ build });
})();
