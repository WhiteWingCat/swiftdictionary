# U3.4 — Dictionary and Lessons owner follow-up, plan audit and verified corrections

**Date:** 2026-12-06  
**Application branch:** `u3.4-development`  
**Verified application head:** `89a28d2f2093e4de57a9230f97dcd393694e33b2`  
**Production baseline:** `main` at `87a8b864350001a6a5ecad364b4f9e715fc3a402`

## Owner feedback

The owner reported that the prior Dictionary/Lessons pass still missed six explicit requirements:

1. Dictionary filters must look like four compact pill controls in one horizontal row: `[Topic] [All Categories] [Alphabet] [Saved Words]`. Chinese has no Topic pill and therefore shows three.
2. Daily Learning allowance must be numeric only, without a gauge or progress meter.
3. Remove the plus/minus expand/collapse icons from Daily Learning activity tabs.
4. Restore the original compact Daily Learning activity panel geometry.
5. Apply the blue-to-dark-blue gradient system consistently to all Lessons UI surfaces, buttons, selectors, reader states and prompts. Purple/magenta is not allowed in Lessons.
6. Update the Dictionary banner heading and description to the approved general copy.

The owner also requested a complete re-read of the finalized U3.4 plan so no Dictionary or Lessons requirement is silently omitted.

## Plan audit — complete Dictionary requirements

The approved Dictionary specification was checked against the source and focused browser tests:

- Banner eyebrow: `WORD EXPLORER`.
- Banner heading: `Dictionary`.
- Banner description: `Explore words, discover meanings and examples, and build your vocabulary.`
- English and Malay show the four exact horizontal pills; Chinese shows Category, Pinyin initial and Saved Words in the same horizontal row.
- Pills are custom keyboard-accessible website controls, not native select popups. On narrow mobile widths they remain one row inside the filter sheet and can scroll horizontally instead of becoming full-width stacked selectors.
- Filter choices remain course-aware; selected values, Saved Words state, apply/reset and clear-all behaviour remain connected to the existing filtering logic.
- Existing word-grid, detail navigation, previous/next boundaries, filter persistence, favourites, collections, Chinese character/Pinyin behaviour and mobile filter sheet are preserved and included in the focused regression scope.

## Plan audit — complete Lessons requirements

- Keep the original question-mark Help & tips control inside the Lessons banner, with the short localized banner introduction. Detailed Daily Learning and Permanent Lessons explanations belong in Help & tips.
- Daily Learning starts collapsed. Selecting a tab opens its panel; selecting the same tab closes it; selecting another tab switches to that activity. Keyboard focus and ARIA state remain intact.
- Remove visible plus/minus icons and pseudo-icons; the tab's accessible expanded state remains.
- Allowance is server-derived numeric remaining/limit information with reset explanation only. No gauge, track, progress bar, `progress`, or `meter` element is rendered.
- Restore the original compact horizontal activity-tab row, original panel/header spacing, full-width single-column activity cards and 16px card padding. Do not add a second framed heading panel or enlarge cards into two columns.
- Use the blue-to-dark-blue gradient system across the Lessons banner, content panels, Permanent Lessons, difficulty controls, topic selector, library/cards/statuses, allowance, Daily Learning tabs/panel/cards/preferences, reader, explanations, examples, practice questions, answer/feedback/completion states, Help & tips dialog, lesson-start confirmation, activity drawer and discovery modal. Purple, magenta, violet, green or brown theme gradients are not used for Lessons.
- All Lessons buttons and dropdown controls use the blue gradient and matching border/shadow treatment. On mobile, Start Activity and Review completed content actions move beneath the relevant activity content instead of remaining on the right; desktop placement remains unchanged.
- Existing Lessons content, allowances, resume/progress, translations, Chinese pinyin and activity behaviour are preserved.

## Root causes and corrections

### Dictionary pills

- Replaced the previous equal-column grid treatment with an intrinsic-width, non-wrapping flex row.
- Applied explicit pill widths and no-wrap text so the requested labels remain readable. The mobile filter sheet keeps the pills on one horizontal row with horizontal scrolling when the viewport is too narrow.
- Chinese hides Topic and naturally lays out the remaining three pills in the same row.
- Added browser assertions for flex layout, no wrapping, left-to-right order, pill radius, exact labels and mobile row geometry.

### Daily Learning layout and controls

- Reconstructed the conflicting Daily Learning CSS rules so the final layout is a horizontal tab row, not a four-column tab grid.
- Removed the stale two-column activity-card declaration; cards are explicitly full-width and single-column.
- Restored the original panel padding (25px desktop / 15px mobile), unframed heading (zero padding/border/background, 17px bottom spacing), and 16px activity-card padding. The heading remains compact and horizontal on mobile.
- Kept the allowance numeric-only, marked it with `data-allowance-display="numeric-only"`, and confirmed there is no gauge markup. Legacy progress elements are defensively hidden if stale content exists.
- Removed tab icon markup and disabled any `::before`/`::after` icon content. ARIA expand/collapse behaviour is preserved.

### Lessons gradients and Dictionary banner

- Reconstructed the final Lessons theme block to use blue-to-dark-navy gradients for the page, panels, controls, buttons, reader content, drawers and prompts.
- Extended browser checks to every Daily Learning tab, visible Lessons buttons, reader action/question surfaces, Help & tips, confirmation prompt and activity/discovery drawer.
- The Dictionary banner copy was confirmed in source and is now asserted in the browser test. The source was already correct, but the previous preview review did not establish that the owner was seeing the current page build.

### Cache invalidation

- Previous assets still used feature-loader p72 and Lessons/Daily Learning p13. The earlier p13 script could remain cached with the old gauge/icon markup.
- Bumped the shared feature loader to `3.2.1-p73`, Lessons CSS to `3.4.0-p14`, and Daily Learning JS to `3.4.0-p14`.
- Updated `build.sh` and the Phase 3 workflow's Cloudflare build-rewrite assertions so Pages build output preserves exactly those revisions.

## Verification evidence

- Phase 3 workflow [#47649043303](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47649043303) passed syntax checks, Lessons static/runtime/content contracts, the actual `build.sh` preview-asset rewrite exercise and **14/14** focused Playwright tests. The final pass additionally asserts the Daily Learning tabs use the original compact horizontal row, activity-card spacing remains 12px, and mobile Start Activity/Review actions appear beneath the content.
- Phase 3 logs confirm HTTP 200 requests for `feature-loader.js?v=3.2.1-p73`, `lessons-ui.css?v=3.4.0-p14` and `daily-learning.js?v=3.4.0-p14`.
- Phase 2 workflow [#47648061962](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47648061962) passed **21/21** Dictionary/English/Chinese browser tests, including the horizontal pill row on desktop/mobile and all three courses, plus **7/7** favourites/collections tests.
- Intermediate CI failures were not ignored: logs identified stale static assertions that still expected grid-based filters, four-column Daily Learning tabs or two-column activity cards. Those assertions were corrected to test the approved flex-row and single-column requirements; the final current-head Phase 3 and focused Phase 2 runs passed.
- No Full Chromium or unrelated historical regression was run.

## Current state and release gate

- `u3.4-development` head: `89a28d2f2093e4de57a9230f97dcd393694e33b2`, 327 commits ahead and 0 behind `main`.
- Production `main` remains `87a8b864350001a6a5ecad364b4f9e715fc3a402`.
- No main merge, PR, new branch, Production deployment or Supabase change occurred.
- The GitHub Pages-build rewrite and browser asset requests are verified. The actual Cloudflare Pages deployment for this exact commit is **not independently confirmed**; do not claim the owner preview has refreshed until deployment is verified.
- Phase 4 remains blocked until the owner visually accepts Dictionary and Lessons on desktop and mobile.
