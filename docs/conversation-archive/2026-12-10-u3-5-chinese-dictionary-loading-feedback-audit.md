# U3.5 Chinese Dictionary related-word and loading-transition feedback audit

**Date:** 2026-12-10  
**Application candidate inspected:** `release/u3.5-phase8-preview`, commit `60d262fd00992fed750c48e4e6701a232879e7dd`  
**Scope:** owner-reported missing pinyin/translations in Chinese Dictionary Related Words; owner-reported flash of old UI during loading; source-only audit.  
**Status:** Root causes identified. No application code, Staging data, Production data, branch preview, or deployment was changed in this audit.

## 1. Chinese Dictionary findings

- The U3.5 structured enrichment file `data/chinese-dictionary-u3-5-details.js` contains 322 character records: 644 Common Context rows and 966 Related Word rows.
- All 966 structured Related Word rows inspected contain a non-empty pinyin value and all three translation fields (`en`, `zh`, `ms`). All 644 structured Common Context rows also contain pinyin and all three translation fields.
- The catalogue contains 1,710 unique Chinese Dictionary entries, so structured detail coverage is only 322/1,710 characters. The other 1,388 catalogue entries have no U3.5 structured detail object.
- Confirmed renderer defect: `js/languages/chinese-dictionary-detail.js` falls back to parsing the legacy `item.related` string when `data.relatedWords` is absent. That fallback creates a word row and conditionally extracts pinyin with a narrow regular expression, but it never renders a translation. When the legacy text does not match the expression, pinyin is omitted too. This directly explains why users can see related words without pinyin and translation.
- Existing focused tests validate representative structured records (e.g. 橘, 镜, 码, 迟, 矮, 未, 探) and selector refresh, but do not enforce complete Related Word pinyin/translation coverage across all 1,710 catalogue entries. The present green Phase 8 regression therefore did not prove catalogue-wide enrichment completeness.

## 2. Recommended Dictionary remediation

1. Audit every catalogue entry with legacy related vocabulary and classify each related word against a trusted lexical source / approved editorial content.
2. Add structured related-word records with pinyin and separate English, Chinese and Malaysian Standard Malay translations. Preserve provenance and editorial status; do not fabricate meanings or blindly translate the whole legacy string.
3. Make the renderer fail visibly and safely for incomplete records rather than silently showing an unannotated related word. The legacy fallback must not imply that a row is complete.
4. Add a catalogue-wide validator and focused UI tests that assert every displayed Related Word has pinyin plus the selected translation for en/zh/ms; verify course/translation switching and representative polyphonic/context-sensitive words.
5. Re-run focused Chinese Dictionary browser regression and then the relevant Phase 8 cross-feature candidate checks. Keep all data changes on a focused application branch and Staging only; no Production migration is expected for static dictionary content.

## 3. Loading-transition findings

- In `index.html`, `showPage()` immediately unhides the destination page and hides the previous page before the destination feature assets/content have finished loading.
- `schedulePageLoading()` waits 120 ms before showing `#swiftPageLoading`. Its CSS background is translucent (`rgba(8,12,20,.58))), so the destination's static shell/placeholder or stale underlying content remains visible through the blurred overlay. The page and header are inert, but visual content is not fully obscured.
- Existing Playwright coverage verifies overlay visibility, blur and `inert` state while a Quiz asset is delayed. It does not assert that the old/placeholder UI is visually absent or that the transition surface is opaque. This is a coverage gap, not evidence that the browser tests failed.
- The initial HTML also retains the static page shells for Dictionary, Lessons, Daily Learning, Quiz, Games/Flashcards and Dashboard. They are hidden/shown within one shell. This is not proof that every shell is obsolete; the standing lifecycle rule explicitly permits stable shell DOM to remain hidden when removing it risks state loss.
- `index.html` is approximately 406 KB and contains a roughly 245.8 KB inline application script, in addition to the static page markup. Feature-specific scripts and content packages are partly on-demand through `js/core/feature-loader.js` and `js/core/content-loader.js`, but the central application runtime remains a large legacy-style inline block. The codebase is therefore not fully decomposed into independent feature modules.
- The current Games page still uses the legacy DOM id `flashcardsPage`; that identifier alone is not evidence of an obsolete duplicate interface because the active Games feature loader still loads `flashcards.js` and `games.js`.

## 4. Recommended loading/UI remediation

1. Keep the previous page visually stable while the target feature loads, or cover the entire application with a fully opaque, localized loading surface before changing the visible route. Do not reveal a partially initialized destination.
2. Reveal/activate the destination only after all required assets and content promises resolve; retain navigation-version guards and input blocking.
3. Extend browser tests to capture the visual state during deliberately delayed feature loads and assert that no previous page or incomplete destination UI is visible, while keyboard/screen-reader status and cancellation behavior remain correct.
4. Perform a dependency-based dead-code audit before deleting old scripts or DOM. Distinguish live shared shell/runtime, active feature modules, historical tests/source, and truly unreachable obsolete code. Remove only proven-dead runtime code; preserve tests and historical maintenance sources per MDR rules.
5. Treat the 245.8 KB inline runtime and static page shells as architectural-decomposition work, not a blind delete operation. Move feature-owned logic into on-demand modules incrementally with cross-feature regression.

## 5. Release and recovery boundary

- The inspected application head remains `60d262fd00992fed750c48e4e6701a232879e7dd`; no application files were changed.
- No Staging or Production database writes/migrations occurred.
- No new preview or deployment occurred. The existing Phase 8 Staging preview remains the owner-review candidate.
- Phase 8 automated gates remain green as previously recorded, but owner-reported Chinese Dictionary completeness and visual loading-transition defects require remediation before the candidate should be considered ready for final owner acceptance.
- Next implementation should be a focused application change based on current `main` under the MDR branch rules, with Staging preview/regression only. Do not merge or deploy Production without explicit owner approval.
