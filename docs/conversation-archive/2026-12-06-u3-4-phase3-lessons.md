# U3.4 Phase 3 — Lessons redesign

**Date:** 2026-12-06  
**Status:** Complete  
**Implementation branch:** `u3.4-development`  
**Current branch head:** `95b19e6a31c372482347d1cca7522c52f7779ab1`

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

- Clean current-head workflow #47626130924 passed **7/7 Playwright browser tests**: four shared-shell regressions and three Lessons-specific tests covering relocated help while signed out, keyboard collapse/expand with preserved focus, translation refresh, and narrow mobile layout.
- Source syntax and static/runtime contracts passed.
- Existing Chinese Lessons checks passed.
- Twelve typed-content/practice unit tests passed.
- The first focus regression run was blocked by the automatically displayed Lessons introduction overlay retaining focus on its Close button. The browser fixture now closes that automatic overlay before exercising keyboard controls; the application tab controls themselves preserve focus by retaining their DOM nodes.
- Cloudflare Pages deployed the exact clean verification head `95b19e6` successfully to `https://9758762c.swiftdictionary.pages.dev`; stable branch preview: `https://u3-4-development.swiftdictionary.pages.dev/`.
- The retired Workers Builds integration continues to report an unrelated build in progress/failure; it is not an active hosting path. Cloudflare Pages is the active preview and passed.
- No Supabase schema, data, RLS, RPC or configuration changes were made. No Staging data changed. No Production deployment occurred. README and What's New remain deferred until the final U3.4 release.

## Next work

Continue Phase 4 from `u3.4-development` at the latest branch head. Do not create another phase branch or merge any partial U3.4 work to `main`. Open one consolidated U3.4 release PR only after all phases and release gates are complete.
