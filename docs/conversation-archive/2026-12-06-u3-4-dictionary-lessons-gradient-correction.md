# U3.4 — Dictionary and Lessons gradient correction

**Date:** 2026-12-06  
**Status:** Implementation complete; owner visual review pending  
**Implementation branch:** `u3.4-development`  
**Latest application head at archive creation:** `96ba35e3d4cd1a1e90d4d1cca7522c52f7779ab1`

## Owner direction

The owner reviewed the U3.4 Dictionary and Lessons work and said the implementation missed much of the original design vision. The owner explicitly emphasized that **the gradient is the most important part** and must not be lost during development.

Phase 4 is blocked until the Dictionary and Lessons pages are inspected and improved to meet the approved vision. No phase-specific branch is to be created; all application work remains on the cumulative `u3.4-development` branch. Do not merge partial U3.4 work into `main`, deploy to Production or change Supabase.

## Design requirements carried forward

### Dictionary

- The page identity is light-blue to purple, set against the subdued global blue-purple background.
- Gradients must be prominent and consistent across the search surface, filter panel and controls, word-grid container/cards, pagination and word-detail modal/sections.
- Major surfaces require visible colored outlines and layered shadows; isolated gradients on only the search input or a few cards are insufficient.
- Preserve mobile filter-sheet behaviour, desktop filter layout, existing word detail content, Previous/Next navigation, search state and free/unlimited dictionary search.
- Preserve English, Chinese and Malay course content, Chinese pinyin/stroke-order detail, favourites, collections, account isolation and translation refresh.

### Lessons

- The page identity is blue-to-dark-blue, applied consistently rather than only to the hero.
- Gradients must cover Permanent Lessons, difficulty tabs, library/cards/allowance, Daily Learning section/tabs/panels, routed lesson reader, practice/questions, activity drawer and action buttons.
- Pair gradient surfaces with visible colored outlines and layered shadows.
- Preserve the help-tip relocation, numeric server-derived allowances, collapsible Daily Learning controls, mobile action placement, lesson progress/resume/completion, English/Chinese/Malay support, same-language course/translation pairs and Chinese pinyin.

## Implementation performed

- `index.html`: added a cohesive Dictionary light-blue/blue/purple gradient system to the search hero, search input, filter button and filter controls, filter panel, alphabet controls, Explore Words container, word grid/cards, pagination, detail modal, detail sections, examples and modal actions.
- `lessons-ui.css`: added a cohesive blue-to-dark-blue gradient system across the Lessons hero, Permanent Lessons panel, difficulty tabs, library, allowance, lesson cards/status, Daily Learning tabs/panel/cards/preferences, routed lesson reader, key points/examples/practice/questions/typed input/completion, activity drawer and actions.
- Corrected the routed reader selectors to target `#lessonDetailPage`, because the lesson detail page is a separate routed section and is not nested inside `#lessonsPage`.
- Reworked the shared mobile shell so the brand and account control share one row, all four navigation destinations fit without horizontal scrolling, and Premium is inside the mobile account menu. The Premium action remains available in the desktop header.
- Moved Dictionary Previous/Next word controls into the modal header; on mobile the detail panel is anchored to the right edge. Dictionary pagination now scrolls back to the search field.
- Added a subdued global blue-purple background and retinted the Dictionary hero banner to match its light-blue/blue/purple identity.
- Moved the Lessons hero, Permanent Lessons and Daily Learning explanatory copy into localized English, Chinese and Malay Help & tips entries; removed redundant in-panel descriptions. Daily Learning sections now start collapsed. Keyboard focus is explicitly restored to the selected tab after updates.
- Cache revisions: `lessons-ui.css?v=3.4.0-p4`, `daily-learning.js?v=3.4.0-p8`, `premium-plan.js?v=2.9.0-p4`.
- `js/core/feature-loader.js`: unified both Lessons and Daily Learning stylesheet references at `lessons-ui.css?v=3.4.0-p4`; the old Lessons definition had still referenced `3.1.0-p4`.
- `build.sh`: updated the stylesheet cache revision and preserved the existing lesson typing script revision.
- `tests/update-2-7-0/check-lessons-ui.mjs`: added static gradient contract checks for the Dictionary and Lessons surfaces.
- `tests/browser/u3-4-lessons.spec.js`: added a browser test that inspects computed styles for the Dictionary and Lessons page-specific gradient surfaces.

## Verification

- Workflow `47629932651` passed source syntax, static/runtime/content checks, **11/11** focused Playwright browser tests, **18/18** typed-content/practice tests, and the Chinese Lessons checks (17 lessons and 112 bilingual pinyin-supported practice questions).
- Browser assertions inspect computed gradient backgrounds across Dictionary and Lessons, mobile nav fit and account placement, top-mounted word navigation, right-edge detail panel alignment, pagination return to search, initial collapsed Daily Learning sections and keyboard focus retention.
- The workflow confirmed the app requests `lessons-ui.css?v=3.4.0-p4` and `daily-learning.js?v=3.4.0-p8`.
- No full application regression was run; the changed scope is visual CSS and cache versioning. No Supabase schema/data/RLS/RPC/configuration or Production deployment change occurred.
- The latest Cloudflare Pages deployment for head `96ba35e3d4cd1a1e90d4d1cca7522c52f7779ab1` has not been independently confirmed. The previously used stable branch-preview URL may be stale; do not present it as verified until the deployment is checked.

## Completion gate

Automated implementation acceptance has passed. Do not start Phase 4 until:
1. The owner reviews the latest Pages preview at desktop and narrow mobile widths and confirms the intended gradients are visually prominent and balanced across every major surface.
2. Any remaining visual adjustments from the original design vision are reconciled against the phase acceptance criteria.
3. The latest Pages deployment is confirmed and the U3.4 plan/MDR reflect the owner-approved outcome, not merely the presence of CSS rules.

