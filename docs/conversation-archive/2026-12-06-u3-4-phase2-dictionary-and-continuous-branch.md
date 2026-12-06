# U3.4 Phase 2 — Dictionary redesign and continuous branch correction

**Date:** 2026-12-06  
**Repository:** `WhiteWingCat/swiftdictionary`  
**Implementation branch:** `u3.4-development`  
**Current recorded head:** `420720b3008f90ff2fba79bffe2dbc63cbfaa6d5`  
**Production baseline:** `main` at `87a8b864350001a6a5ecad364b4f9e715fc3a402`

## Owner decision — one continuous U3.4 branch

The owner clarified that U3.4 phases must build on one another in sequence. Do not create independent implementation branches from `main`, and do not merge any individual phase into `main`. Phase 1 is the foundation; Phase 2 and all remaining phases must continue on one cumulative branch. Open one consolidated U3.4 release PR only after every phase, validation and release gate is complete. Merge that PR only after final validation and explicit owner approval.

The earlier Phase 1 PR #34 was closed without merging. Its implementation remains present in the history of `u3.4-development`. The branch was created from `u3.4-phase1-global-shell` at `6a65f228aa0ea93c62c33253ac4ce0b0cfd049f2`. The prior mistakenly created `u3.4-phase2-dictionary` branch from `main` is not used for implementation.

## Phase 2 scope

Phase 2 reconstructs only the Dictionary layout/filter/detail presentation while preserving:
- Free and unlimited word-grid search.
- English, Simplified Chinese and Malaysian Standard Malay search/content behaviour.
- Course/translation selection and same-language pairs.
- Favourites, collections, account isolation and cloud synchronisation.
- Chinese pinyin, character structure and stroke-order functionality.
- Search and filter state when moving between grid and word details.

## Implementation recorded

Changes on `u3.4-development`:
- `index.html`: responsive mobile filter bottom sheet with scrim, close/apply controls, keyboard focus handling and scroll locking.
- `index.html`: Clear all resets search, alphabet, saved-word and category selections.
- `index.html`: active filter count and status summary.
- `index.html`: word detail Previous/Next follows the active filtered result list and disables navigation at the first and last result instead of wrapping.
- `index.html`: updated word-grid cards, detail header/sections and responsive spacing while preserving Chinese character-grid layout.
- `tests/browser/u3-4-dictionary.spec.js`: targeted mobile filter, clear/reset and detail-navigation acceptance tests.
- `.github/workflows/u3-4-phase2-dictionary.yml`: focused Phase 2 workflow, running the new tests plus affected existing Chinese and English dictionary browser suites. The workflow uses a per-commit concurrency key so a later code commit does not cancel the prior test run.

## Verification checkpoint

- Phase 1 foundation: verified on `6a65f228aa0ea93c62c33253ac4ce0b0cfd049f2`; dedicated workflow #47620950679 passed 4/4 tests.
- Phase 2 focused workflow #47623473838 passed **27/27 Playwright tests** on exact closeout head `c1d2a5c39401d93dda52841531f1acb50cebe8e5`. Test syntax checks passed.
- The 19 tests cover mobile filter sheet geometry, keyboard focus trapping, clear-all reset across search/alphabet/saved/category state, filter persistence when opening/closing details, previous/next within filtered results and first/last boundaries, free search over 100 results with pagination, detail navigation across the 100-item page boundary, Malay headword search and English-to-Chinese detail translation refresh, English topic/translation interactions, Chinese single-character grid/pinyin/category regressions, Chinese mobile pinyin/stroke-order detail layout, and seven focused favourites/collections tests covering account isolation, saved-word detail and collection behaviour.
- Earlier test runs exposed test-only mistakes: the substring query `ability` returned three valid matches rather than one; a disabled button was clicked by the test; and the count parser initially over-escaped its digit class. These assumptions were corrected. A further mobile detail-layout assertion initially measured the panel while its slide-in animation was still in progress; it now waits for the animation to settle. The final current-head workflow passed; no Dictionary application defect was established by those test-fixture/timing failures.
- Cloudflare Pages deployed the exact closeout head successfully to the U3.4 branch preview: `https://u3-4-development.swiftdictionary.pages.dev/`. This is a development preview only and does not constitute Production deployment or owner acceptance.
- The retired `Workers Builds: swiftdictionary-testing` integration reports failure on the same head. It is non-authoritative and not an active deployment path; Cloudflare Pages is the active hosting path and passed.
- Compare against `main`: `u3.4-development` is 58 commits ahead and 0 behind; `main` remains `87a8b864350001a6a5ecad364b4f9e715fc3a402`. PR #34 is closed without merge.
- No Production or Staging Supabase schema/data/configuration, Production deployment, README or What's New release metadata was changed.

## Recovery point and next work

Phase 2 is closed. Continue Phase 3 from `u3.4-development` at `c1d2a5c39401d93dda52841531f1acb50cebe8e5`. Preserve the same cumulative branch for every remaining U3.4 phase. Do not open a phase-only PR or merge any partial phase to `main`; open one consolidated U3.4 release PR only after all phases and release checks are complete.
