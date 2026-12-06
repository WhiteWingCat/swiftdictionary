# U3.4 Phase 3 — Lessons redesign

**Date:** 2026-12-06  
**Status:** In progress  
**Implementation branch:** `u3.4-development`  
**Current application checkpoint:** `862d40c9da2273b9a87f5110c4316e11b1cf9f43`

## Branch discipline

The owner reiterated the minimal-branch rule: U3.4 phases must continue on the same cumulative `u3.4-development` branch. No new branch was created for Phase 3. No individual phase is to be merged into `main`; one consolidated U3.4 release merge is reserved until all phases and final owner approval.

## Phase 3 scope

- Lessons blue-to-dark-blue visual redesign.
- Relocate the Lessons help entry out of the hero and keep it available when signed out.
- Improve Permanent Lessons presentation and make the server-derived numeric allowance clearer.
- Make Daily Learning category sections collapsible.
- Improve mobile placement/reachability of activity and lesson actions.
- Preserve permanent/daily content, English/Chinese/Malay support, Chinese pinyin, lesson resume/completion, same-language course/translation pairs, and allowance/reset semantics.

## Implemented initial batch

- `index.html`: moved Lessons help button into a separate row beneath the Lessons hero.
- `lessons-ui.css`: added Lessons blue-to-dark-blue styling, relocated help-row styling, collapsible section controls, and mobile action placement.
- `daily-learning.js`: Daily Topic, Daily Application, Daily Discovery and Daily Revision controls now use accessible disclosure semantics. Clicking the active category collapses/expands its section; choosing another opens it. Focus is restored after rendering.
- `lessons.js`: localized help control label and added accessible numeric allowance labels. Display remains derived from `learning_plan_limits` and `get_my_learning_allowance_usage`; reset timezone semantics remain unchanged.
- `js/core/feature-loader.js` and `build.sh`: updated lazy asset revision strings to prevent stale cached Lessons code.
- Added `tests/browser/u3-4-lessons.spec.js` and extended `tests/update-2-7-0/check-lessons-ui.mjs`.
- Added `.github/workflows/u3-4-phase3-lessons.yml` for targeted source/content and browser checks.

## Verification checkpoint

Workflow #47624846295 initially failed because a new static test included the help row in its banner-only assertion. The assertion boundary was corrected. Workflow #47624976728 passed source syntax and static/content contracts; existing Chinese lesson checks and 12 typed-content/practice unit tests completed successfully. The first browser attempt had two test-only locator mistakes (checking a whole modal for title text instead of the title element, and selecting multiple h3 elements instead of the activity heading); these selectors were corrected in the current head. The corrected browser workflow is pending at this checkpoint.

Cloudflare Pages successfully deployed commit `862d40c` to `https://35008887.swiftdictionary.pages.dev`. This is a development preview, not Production deployment or owner acceptance.

No Supabase schema, data, RLS, RPC or configuration changes were made. No Staging data was changed. No Production deployment occurred. README and What's New remain deferred until the final U3.4 release.

## Next work

Inspect the corrected current-head browser workflow results. If all pass, review remaining Phase 3 acceptance criteria and perform only any necessary focused regressions. Continue Phase 4 on `u3.4-development`; do not create another phase branch.
