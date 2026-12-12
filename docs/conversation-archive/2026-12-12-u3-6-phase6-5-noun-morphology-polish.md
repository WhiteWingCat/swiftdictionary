# 2026-12-12 — U3.6 Phase 6.5 noun morphology and modal regression polish

## Owner direction and scope

The owner requested continued polishing until complete, with regression restricted to directly affected areas. Work remained on `u3.6-phase6-games-expansion`. This pass covered English Dictionary noun Word Forms and modal presentation, followed by a consistency review of Word Family morphology and its Chinese/Malay labels.

## Audit findings and implementation

A read-only sweep of the 19 English dictionary source files (baseline, legacy expansion and 17 U3.6 tranches) identified noun headwords whose plural morphology should be represented as an established irregular or plural-only form rather than guessed by the generic suffix rule.

- Added reverse singular mappings for **algae → alga** and **quanta → quantum**.
- Added irregular plural mapping **axis → axes**, plus compound noun plurals **x-axis → x-axes** and **y-axis → y-axes**. The generic rule would otherwise produce the incorrect *axises*, *x-axises* and *y-axises*.
- Marked **social media** as uncountable in this singular/plural display, consistent with its mass-noun use in standard English.
- Added focused Node coverage for the irregular/plural-only noun cases.
- Added a dedicated Chromium modal regression that opens the real dictionary entries for axis, algae, quanta, x-axis and y-axis and verifies both displayed forms.
- Refreshed the English Dictionary detail script cache key through `wf28` as the polish continued.

- A separate Word Family consistency sweep removed **misunderstood** from the Understand family because it is an inflectional past form, already covered by Word Forms, rather than a derivational family member. The family remains useful with understand, misunderstand, understanding and misunderstanding.
- Clarified two ambiguous morphology labels: resolution is described as a derived noun from resolve with a stem change; stranger is described as a person noun formed with `-er`, without conflating its noun use with its comparative-adjective use.
- Localized both new derivation explanations in Simplified Chinese and Malaysian Malay. The Word Family catalogue now has **258 unique families / 699 unique member words** (previously 258 / 700); no duplicate member words remain.

## Changed files

- `data/english-word-families-u3-6.js`
- `js/languages/english-dictionary-detail.js`
- `js/core/content-loader.js`
- `tests/english-dictionary-detail.test.mjs`
- `tests/browser/u3-6-english-dictionary-detail.spec.js`

## Regression evidence

- **Passed — exact-head focused English Dictionary detail workflow:** [GitHub Actions #48956072143](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48956072143), head `02930da912ddf32a2727450b70ff54968e6818aa`.
- Script syntax checks passed; focused Node suite: **7/7 passed**.
- Dedicated Chromium browser suite: **5/5 passed**, including the -ing explanation and support-language switching, irregular/compound noun forms, Word Family localization and the corrected derivation-label modal checks.

- Correction trail: [#48955424540](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48955424540) exposed a stale `700` family-member floor after the intentional removal of one inflectional member; the threshold was corrected to 699. [#48955910540](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48955910540) exposed a browser assertion that checked the resolution family while the stranger modal was open; the test now reopens resolution before checking its Malay label. Final exact-head run above passed.
- The Dictionary/Lessons/Daily Learning workflow [#48955210889](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48955210889) passed on the preceding morphology head; its broader coverage was triggered by shared-file path filters and was not required for this focused polish.
- Other broad path-triggered Games and disposable local Quiz/Supabase jobs were not used as evidence for this UI-only change; no connected Staging or Production database was accessed.

## Release boundary and remaining review

- No PR, manually initiated Staging acceptance, Production deployment, connected Supabase operation/migration, main merge or Production Pages deployment was performed. Automatic branch-preview builds may be triggered by the existing Cloudflare Pages integration when feature-branch commits are pushed.
- No unrelated feature regression was run intentionally. Existing path filters also started broad Games and disposable local Quiz/Supabase jobs after shared Word Family data changes; those jobs are not required evidence for this Dictionary-only polish, and no connected Staging or Production database was accessed.
- The morphology rules are curated English-learning support, not a claim that every rare, specialist or dialectal noun has been exhaustively certified. AI-assisted language content remains pending independent editorial review.
- Phase 6.5 remains in progress pending the remaining evidence-led polish review. Phase 7 Staging acceptance and Phase 8 release readiness have not been entered.

## Exact recovery point

- Application branch: `u3.6-phase6-games-expansion`
- Latest exact application head: `02930da912ddf32a2727450b70ff54968e6818aa`

## Word Family consistency follow-up

- Removed **misunderstood** from the Understand Word Family because it is an inflectional past form, not a derivational family member; it remains covered by Word Forms. The catalogue now has **258 unique families / 699 unique members**, with no duplicate member words.
- Clarified and localized the labels for **resolution** (derived noun from resolve with stem change) and **stranger** (`-er` person noun) in Chinese and Malay.
- Exact-head Dictionary validation [#48956072143](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48956072143) passed syntax checks, **7/7 Node tests** and **5/5 Chromium browser tests**. Corrections to the member-count floor and modal test sequencing are recorded in the earlier entry above.
- Latest application head: `02930da912ddf32a2727450b70ff54968e6818aa`.
