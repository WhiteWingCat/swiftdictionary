/* Precomputed, language-aware Dictionary search index. */
(() => {
  "use strict";
  function build(languageCode, entries, adapter, getLetterInitials) {
    if (!Array.isArray(entries) || !adapter?.normaliseSearch || !adapter?.matchesGridEntry || !adapter?.sort) {
      throw new TypeError("A dictionary source array and complete language adapter are required.");
    }
    const rows = [];
    const availableLetters = new Set();
    const pinyinInitialsByEntry = adapter.gridMode === "single-han"
      ? new Map(entries.map(entry => [entry, getLetterInitials?.(entry) || []]))
      : null;
    for (const entry of entries) {
      if (adapter.gridMode === "single-han") {
        const initials = pinyinInitialsByEntry.get(entry);
        for (const initial of (Array.isArray(initials) ? initials : String(initials || ""))) availableLetters.add(initial);
      } else {
        const initial = [...String(entry?.word || "").toUpperCase()][0];
        if (initial) availableLetters.add(initial);
      }
      if (!adapter.matchesGridEntry(entry)) continue;
      const values = typeof adapter.searchFields === "function" ? adapter.searchFields(entry) : [entry?.word];
      const searchFields = values.map(value => adapter.normaliseSearch(value)).filter(Boolean);
      const word = String(entry?.word || "");
      const initials = pinyinInitialsByEntry?.get(entry) || [];
      rows.push({
        entry,
        searchFields,
        wordUpper: word.toUpperCase(),
        letterInitials: adapter.gridMode === "single-han" ? (Array.isArray(initials) ? initials.join("") : String(initials || "")) : "",
        parts: String(entry?.part || "").toLowerCase().split(/\s*\/\s*/).map(part => part.trim())
      });
    }
    rows.sort((a, b) => adapter.sort(a.entry, b.entry));
    const hasChineseCategories = entries.some(entry => Array.isArray(entry?.categories) && entry.categories.length > 0);
    return Object.freeze({
      languageCode,
      source: entries,
      rows: Object.freeze(rows),
      availableLetters,
      hasChineseCategories
    });
  }
  window.SWIFT_DICTIONARY_SEARCH_INDEX = Object.freeze({ build });
})();
