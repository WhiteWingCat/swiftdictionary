# 2026-12-12 — U3.6 Phase 6.5 noun morphology and modal regression polish

## Owner direction and scope

The owner requested continued polishing until complete, with regression restricted to directly affected areas. Work remained on `u3.6-phase6-games-expansion`. This pass focused on English Dictionary noun Word Forms and its modal presentation.

## Audit findings and implementation

A read-only sweep of the 19 English dictionary source files (baseline, legacy expansion and 17 U3.6 tranches) identified noun headwords whose plural morphology should be represented as an established irregular or plural-only form rather than guessed by the generic suffix rule.

- Added reverse singular mappings for **algae → alga** and **quanta → quantum**.
- Added irregular plural mapping **axis → axes**, plus compound noun plurals **x-axis → x-axes** and **y-axis → y-axes**. The generic rule would otherwise produce the incorrect *axises*, *x-axises* and *y-axises*.
- Marked **social media** as uncountable in this singular/plural display, consistent with its mass-noun use in standard English.
- Added focused Node coverage for all five behaviours.
- Added a dedicated Chromium modal regression that opens the real dictionary entries for algae, quanta, x-axis and y-axis and verifies both displayed forms.
- Refreshed the English Dictionary detail script cache key to `wf26`.

No dictionary headwords, definitions, family records, search index, Lessons, Quiz, Games pools, database schema or database records were changed.

## Changed files

- `js/languages/english-dictionary-detail.js`
- `js/core/content-loader.js`
- `tests/english-dictionary-detail.test.mjs`
- `tests/browser/u3-6-english-dictionary-detail.spec.js`

## Regression evidence

- **Passed — exact-head focused English Dictionary detail workflow:** [GitHub Actions #48955217307](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48955217307), head `d21084dfa50f0581ed4929b0830787e8f8d0a6da`.
- Script syntax checks and focused Node tests passed.
- Chromium setup and the complete dedicated English Dictionary detail browser regression passed, including the new four-entry modal check and the existing Word Forms/Word Family localization checks.
- The earlier run [#48955084477](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48955084477) used an intermediate test commit before its malformed selector was corrected; it failed in the browser step. The selector was corrected, and the exact final-head run above passed.
- The Dictionary/Lessons/Daily Learning workflow [#48955049180](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48955049180) also passed on implementation head `c791c5de4659f6b3c4172173bbfae001a35b81da`; its broader coverage was triggered by existing shared-file path filters and was not required to establish this noun-only change.
- Other broad path-triggered Games and disposable local Quiz/Supabase jobs were not used as evidence for this UI-only change; no connected Staging or Production database was accessed.

## Release boundary and remaining review

- No PR, Staging preview/deployment, Production deployment, connected Supabase operation/migration, main merge or Pages deployment was performed.
- No unrelated feature regression was run intentionally.
- The morphology rules are curated English-learning support, not a claim that every rare, specialist or dialectal noun has been exhaustively certified. AI-assisted language content remains pending independent editorial review.
- Phase 6.5 remains in progress pending the remaining evidence-led polish review. Phase 7 Staging acceptance and Phase 8 release readiness have not been entered.

## Exact recovery point

- Application branch: `u3.6-phase6-games-expansion`
- Latest exact application head: `d21084dfa50f0581ed4929b0830787e8f8d0a6da`
