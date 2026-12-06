# U3.4 Dictionary and Lessons follow-up — inline filters and numeric allowance

**Date:** 2026-12-06  
**Application branch:** `u3.4-development`  
**Latest branch head:** `9df82467da1b20bb77750168d02cea350f4e24dd` (345 commits ahead, 0 behind `main`)  
**Latest application-source head:** `0a34ce3cea97a1d594d60b1dc917f83a76adff0b` (subsequent commits update regression fixtures/workflow only)  
**Production main:** `87a8b864350001a6a5ecad364b4f9e715fc3a402`

## Owner corrections resolved

- Dictionary filters are now visible inline by default on desktop. English/Malay show the exact default pills **Topic**, **All Categories**, **Alphabet**, **Saved Words** in one horizontal row; Chinese hides Topic and shows the other three.
- Mobile keeps the Filters button and accessible modal sheet. Inside the sheet, the same pills wrap into a compact two-column arrangement; they do not require horizontal scrolling.
- The desktop Filters trigger is hidden and the filter panel is semantically opened by the viewport synchronisation logic. Resizing between desktop and mobile resets the appropriate disclosure/modal state and body scroll lock.
- The Saved Words pill no longer gains a decorative star or changes its default casing.
- Daily Learning allowance is a plain numeric readout. Its separate card-like border, background, shadow and padding were removed; no progress track, progressbar, `progress` or `meter` is rendered. The numeric count remains derived from the existing allowance source.
- The compact Daily Learning tabs remain free of plus/minus indicators, and the original activity-panel sizing/spacing and single-column activity layout remain protected by the existing focused assertions.
- Lessons retains the approved blue-to-dark-navy gradient system. Dictionary keeps the approved blue-to-purple gradient surfaces and the approved banner copy: eyebrow `WORD EXPLORER`, heading `Dictionary`, description `Explore words, discover meanings and examples, and build your vocabulary.`

## Implementation

- `index.html`: reconstructed the Dictionary filter viewport behaviour so desktop is inline by default and mobile uses the accessible sheet; updated the pill labels and preserved the filter application/reset handlers.
- `lessons-ui.css`: rebuilt the allowance readout as compact text without gauge/card styling.
- `js/core/feature-loader.js`, `build.sh`, `tests/update-2-7-0/check-lessons-ui.mjs`, and the Phase 3 workflow/browser assertions: bumped the Lessons stylesheet cache key from p14 to **p15**. Daily Learning JS remains p14 and the feature loader remains p73.
- Updated the focused Dictionary, Chinese and English browser fixtures so desktop tests interact with the inline controls rather than clicking a hidden Filters or Apply button. The mobile sheet tests still open the Filters button.

## Verification

| Check | Status | Evidence |
|---|---|---|
| Phase 3 Lessons/shared-shell browser suite | **Passed — 14/14** | GitHub Actions run [#47654040468](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47654040468), application-source head `0a34ce3` |
| Phase 3 syntax/static/runtime/content contracts | **Passed** | Same run; includes 17 Chinese Lessons and 112 bilingual pinyin-supported practice questions |
| Cloudflare Pages preview asset verification | **Passed** | Same run verified the stable branch preview and HTTP success for feature-loader p73, Lessons CSS p15 and Daily Learning JS p14 |
| Phase 2 Dictionary/English/Chinese browser suite | **Passed — 21/21** | GitHub Actions run [#47654697115](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47654697115), current branch head `9df8246` |
| Favourites/Collections cross-feature regression | **Passed — 7/7** | Same Phase 2 run |
| JavaScript and shell syntax | **Passed** | Phase 2 and Phase 3 runs |
| Full Chromium / unrelated historical suites | **Not Run** | Not justified by this targeted UI correction under MDR Rule 15 |
| Production Supabase / Production deployment / main merge | **Not Run** | No production changes or merge authorized |

### Failure diagnosis and correction history

- An early Phase 3 browser run had 13/14 passing; the remaining assertion expected the Dictionary filter panel to be transparent. The desktop panel was intentionally restored as a blue-to-purple gradient surface while retaining inline filter placement. The corrected Phase 3 run passed 14/14.
- A static checker still expected Lessons CSS p14 after the cache key was bumped to p15. The stale assertion was corrected; current syntax/static/runtime checks pass.
- Older English/Chinese regression fixtures still clicked the now-hidden desktop Filters trigger, and one desktop test clicked the mobile-only Apply button. These were test-fixture assumptions, not application regressions. The fixtures now use the inline desktop controls and retain the trigger only for mobile-sheet tests. The latest Phase 2 run passed all 21 Dictionary/language tests and all 7 Favourites/Collections tests.
- No production data, Supabase schema/RLS/RPC/configuration, Staging data, README/What's New, main branch or release PR was changed.

## Current gate

The branch preview is available at:

`https://u3-4-development.swiftdictionary.pages.dev/`

The exact application-source head was independently verified by the Phase 3 preview step. Owner desktop/mobile visual acceptance is still pending. **Do not start Phase 4** until the owner reviews and approves the Dictionary and Lessons appearance. Continue using the single cumulative `u3.4-development` branch; no new phase branch or individual phase merge.
