# 2026-12-12 — U3.6 Phase 6.5 morphology and Word Family consistency polish

## Owner direction and scope

The owner asked to continue the polishing stage and complete as much work as possible. Regression was limited to areas affected by the updates, following MDR development rules. Work remained on `u3.6-phase6-games-expansion`; no release or staging gate was entered.

## Findings and implementation

- Corrected English `-ing` formation for the exception verbs `singe` and `tinge`: the final `e` is retained, producing **singeing** and **tingeing** (while past forms remain `singed` and `tinged`).
- Added common spelling variants for `age` (**aging** US / **ageing** UK) and `queue` (**queuing / queueing**) with the shared past form **queued**.
- Cross-checked the complete English headword catalogue for prefixed/compound verbs whose irregular base forms were not inherited by the helper. Added explicit forms for `undertake` (undertook / undertaken), `overcome` (overcame / overcome), `undergo` (underwent / undergone) and `misunderstand` (misunderstood / misunderstood); confirmed `upset` was already covered.
- Audited curated Word Family morphology labels and corrected five inconsistent descriptions:
  - `waterproof`: `water + -proof suffix` (not a compound label).
  - `overcome`: `over + come compound` (not a prefix plus compound).
  - `income`: `in + come compound` (not a prefix plus compound).
  - `interface`: `inter- prefix + face root` (not a compound).
  - `resolve`: records its historical relationship to the Latin root shared with `solve`, rather than incorrectly segmenting it as the modern English prefix `re-` + `solve`.
- Fixed Chinese and Malay localization of plural morpheme terms. The prior substring replacement rendered `suffixes` as malformed forms such as `后缀es` / `akhiranes`; plural terms now localize cleanly as `后缀` / `akhiran` (and `前缀` / `awalan`).
- Updated the English Dictionary detail-data URL and loader cache keys to prevent stale browser-cached code/data.
- Added focused Node assertions for the verb exceptions, historical/compound/prefix morphology labels and plural morpheme localization. Added a browser regression for the plural morpheme localization in both Chinese and Malay.

## Changed files

- `js/languages/english-dictionary-detail.js`
- `js/core/content-loader.js`
- `data/english-word-families-u3-6.js`
- `tests/english-dictionary-detail.test.mjs`
- `tests/browser/u3-6-english-dictionary-detail.spec.js`

## Regression evidence

- **Passed — exact-head focused workflow:** [GitHub Actions #48951831114](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48950994144), application head `182c711280a9e7ab5d24eab6b55e1cb3afd87034`.
- Script syntax checks passed.
- Focused Node suite: **5/5 passed**, 0 failures. The suite audits all 159 distinct curated morpheme labels in both Chinese and Malay to ensure grammatical metadata is localized.
- Dedicated Chromium browser suite: **3/3 passed**, including English/Chinese/Malay Word Forms explanation, live support-language switching, Word Family terminology localization, plural morpheme terms, and historical -ure terminology in Chinese and Malay.
- Existing broad Dictionary/Lessons/Daily Learning, Games and disposable Quiz database workflows were also triggered by shared-file path filters. They are not treated as required evidence for these morphology-only changes. No connected Supabase environment was accessed or modified.

## Release boundaries

- Two intermediate validation findings were corrected before closeout: literal parentheses in exact morphology phrases required literal string matching, and the browser test had to explicitly reset the support language before checking Chinese copy. The final exact-head run passed all checks.
- No PR, main merge, Staging preview/deployment, Production deployment, connected Supabase operation/migration or database write.
- No dictionary headwords, Lessons, Quiz or Games runtime content pools were changed.
- AI-assisted family definitions/translations remain pending independent language review; these morphology corrections do not constitute native-speaker certification.
- Phase 6.5 polishing remains in progress. Phase 7 Staging acceptance and Phase 8 release readiness remain not started.
