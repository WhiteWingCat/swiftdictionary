# U3.4 — Lessons stylesheet cache correction and vertical Dictionary filters

> **Historical/interim record — superseded by [U3.4 Dictionary and Lessons full owner correction](2026-12-06-u3-4-dictionary-lessons-full-owner-correction.md).** The earlier interpretation that Dictionary filters should be a vertical stack was incorrect. The owner's explicit final example requires one horizontal row: Topic, All Categories, Alphabet, Saved Words (Chinese omits Topic). The p7/p66 cache checkpoint recorded here was also superseded by the later p13/p72 build/loader alignment.

**Date:** 2026-12-06  
**Implementation branch:** `u3.4-development`  
**Application head:** `4c7e94b0291a235e7b99dd29f62f47a1442cddc2`  
**Production baseline:** `main` at `87a8b864350001a6a5ecad364b4f9e715fc3a402`

## Owner correction

The owner reported that the Dictionary filter update was visible but the Lessons page still appeared unchanged. They also clarified that the Dictionary filter pills/controls must be arranged vertically as one column, not in horizontal rows. The owner correctly challenged the previous assumption that the Lessons redesign had been fully delivered merely because markup and CSS rules existed.

## Root-cause investigation

- The Lessons page markup and redesigned page-level rules were present in `index.html` and `lessons-ui.css`, but the stylesheet URL was still `lessons-ui.css?v=3.4.0-p6`. The feature loader itself was also still requested as `feature-loader.js?v=3.2.1-p65`.
- Reusing both cache keys meant a browser with the earlier p6 stylesheet/p65 loader cached could continue rendering the previous Lessons presentation even though the source file had changed. The previous browser checks used fresh contexts and did not model that existing-user cache condition. This explains why the automated checks passed while the owner's existing browser continued to show the old Lessons appearance.
- The Dictionary's visible Topic, Category, Alphabet and Saved words controls were already grouped in a grid container, but the legacy category-row rule still explicitly used horizontal wrapping flex layout. That rule did not meet the owner's stated single-column requirement for any filter pill/source row that is surfaced.

## Corrections

- `index.html`
  - Bumped the feature-loader URL to `js/core/feature-loader.js?v=3.2.1-p66`.
  - Made each visible Dictionary filter control occupy the full width of a single-column grid.
  - Changed category filter rows from horizontal wrapping flex layout to a one-column grid; each category button fills the row and is left-aligned.
  - Preserved the course-aware custom website dropdown controls and existing filter behaviour for English, Chinese and Malay.
- `js/core/feature-loader.js`
  - Bumped both Lessons and Daily Learning stylesheet requests to `lessons-ui.css?v=3.4.0-p7`.
- `build.sh`
  - Updated Cloudflare Pages cache-rewrite rules to retain feature-loader p66 and Lessons stylesheet p7 rather than rewriting them to stale URLs.
- `tests/browser/u3-4-lessons.spec.js`
  - Added runtime geometry assertions: Topic, Category, Alphabet and Saved words must be four full-width, left-aligned, vertically stacked controls.
  - Added an explicit assertion that Lessons loads the p7 stylesheet URL.
- `tests/update-2-7-0/check-lessons-ui.mjs`
  - Updated the static stylesheet revision contract to p7.

## Verification

- Workflow [#47638658281](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47638658281) completed successfully.
- Source syntax, static/runtime/content contracts and focused browser tests passed.
- Playwright result: **13/13 passed**.
- Inspected the job logs, not only the green summary. They show successful HTTP 200 requests for `feature-loader.js?v=3.2.1-p66` and `lessons-ui.css?v=3.4.0-p7`.
- The new browser assertions verified one-column computed grid layout and vertical, aligned geometry for all four Dictionary controls. The Lessons visual test verified the p7 stylesheet was actually requested and computed gradients were present.
- The Phase 2 Dictionary workflow [#47638616596](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47638616596), triggered by the filter-layout commit `e46ca6b1ee02a5b71fd657b0fc869653820a1792`, also passed **20/20** Dictionary/English/Chinese tests and **7/7** favourites/collections tests. The filter-layout application code was unchanged by later cache-version/test-only commits.
- No Full Chromium or unrelated historical regression was run. No Supabase schema/data/RLS/RPC/configuration, Production Pages deployment, main merge, PR or new branch was changed.

## Historical checkpoint status\n\nThis file preserves the interim investigation and its test evidence only. Do not use its vertical filter layout, p7/p66 asset versions or branch-head count as current implementation guidance. The later full owner-correction archive is the source of truth for the final Dictionary/Lessons design and verification.\n\n## Current state

- `u3.4-development` head: `4c7e94b0291a235e7b99dd29f62f47a1442cddc2`, 223 commits ahead and 0 behind `main`.
- Production `main` remains `87a8b864350001a6a5ecad364b4f9e715fc3a402`.
- The focused workflow is verified. The Cloudflare Pages deployment for this exact head has **not** yet been independently confirmed; do not describe the preview as refreshed until that deployment is checked.
- Phase 4 remains blocked. The owner must review the refreshed desktop and mobile preview and explicitly accept the Dictionary and Lessons appearance before proceeding.
