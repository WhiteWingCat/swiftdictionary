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
- Phase 2 test-file syntax: Passed in workflow #47622277722.
- Phase 2 browser suites: workflow #47622277722 was running at the time of this archive. No browser pass is claimed yet.
- Cloudflare Pages: branch preview builds were generated automatically; these are development previews only and do not constitute Production deployment or owner acceptance.
- Supabase/Production: no schema, data, configuration or Production deployment changes.
- README and What's New: intentionally unchanged; these are updated for the final approved main release.

## Recovery point and next work

Continue from `u3.4-development` at the latest branch head. Inspect workflow #47622277722 and any subsequent current-head run. If a test fails, classify it as application defect, test defect, environment/infrastructure issue or inconclusive; correct the relevant issue and rerun the focused suite on the latest head. Do not launch Full Chromium or unrelated historical regression without a risk-based reason.

Complete the remaining Phase 2 acceptance checks: unlimited search result integrity; combined filters and reset behaviour; previous/next across pagination and boundaries; mobile clipping and keyboard operation; English, Chinese and Malay compatibility; favourites/collections; course/translation refresh; and account isolation where affected. Only then close Phase 2 and proceed to Phase 3 on the same continuous branch.
