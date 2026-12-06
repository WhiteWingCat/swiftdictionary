# U3.4 — Dictionary and Lessons gradient correction

**Date:** 2026-12-06  
**Status:** Visual completion in progress  
**Implementation branch:** `u3.4-development`  
**Latest application head at archive creation:** `21685b1afbc128cb69cafe4a779a74780590fd0f`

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
- `js/core/feature-loader.js`: unified both Lessons and Daily Learning stylesheet references at `lessons-ui.css?v=3.4.0-p4`; the old Lessons definition had still referenced `3.1.0-p4`.
- `build.sh`: updated the stylesheet cache revision and preserved the existing lesson typing script revision.
- `tests/update-2-7-0/check-lessons-ui.mjs`: added static gradient contract checks for the Dictionary and Lessons surfaces.
- `tests/browser/u3-4-lessons.spec.js`: added a browser test that inspects computed styles for the Dictionary and Lessons page-specific gradient surfaces.

## Verification

- Workflow `47627464309` passed syntax, static/runtime/content checks and **7/7** existing focused browser tests. It confirmed the refreshed Lessons stylesheet was requested as `lessons-ui.css?v=3.4.0-p4`.
- Workflow `47627649139` was started with an additional rendered computed-style browser test for the gradient surfaces. Its final result is to be appended after completion.
- No full application regression was run; the changed scope is visual CSS and cache versioning. No Supabase schema/data/RLS/RPC/configuration or Production deployment change occurred.
- Cloudflare Pages preview deployment for the newest visual-correction head has not yet been confirmed in this archive.

## Completion gate

Do not start Phase 4 until:
1. The added computed-style browser test passes.
2. Dictionary and Lessons are checked at desktop and narrow mobile widths, with the intended gradients clearly visible across every major surface.
3. Any remaining non-gradient layout details from the original vision are reconciled against the phase acceptance criteria.
4. The U3.4 plan and MDR reflect the verified outcome, not merely the presence of CSS rules.

