# U3.4 — Dictionary and Lessons full owner correction

**Date:** 2026-12-06  
**Implementation branch:** `u3.4-development`  
**Application head:** `7d5666969e36673a2f557d90b5131e17496260c3`  
**Branch distance:** 310 commits ahead, 0 behind `main`  
**Production baseline:** `main` at `87a8b864350001a6a5ecad364b4f9e715fc3a402`

## Owner correction and plan audit

The owner reported six incomplete or incorrect requirements. The finalized U3.4 plan and the latest explicit owner example are the source of truth:

1. Dictionary filter controls must be four compact **horizontal pills in one row**, in this order: `Topic`, `All Categories`, `Alphabet`, `Saved Words`. Chinese has no Topic filter, so it shows the remaining three in one row. The earlier interpretation of "column" as a vertical stack was incorrect and is superseded.
2. Daily Learning allowance must be numeric only. No gauge, progress bar, track, meter or other visual progress indicator.
3. Daily Learning tabs remain collapsible and accessible, but no plus/minus expand/collapse icons.
4. Restore the original compact Daily Activity panel geometry: full-width single-column activity cards, original panel padding, unframed compact heading and original card padding.
5. Lessons must use a consistent blue-to-dark-blue/navy gradient across all panels, controls, buttons and prompts. No purple, violet, magenta, green or brown activity-theme gradient stops.
6. Dictionary banner must use the plan-approved general, language-neutral copy. The current branch source is:
   - Heading: `Dictionary`
   - Eyebrow: `WORD EXPLORER`
   - Description: `Explore words, discover meanings and examples, and build your vocabulary.`

## Root cause

- The prior vertical filter implementation did not match the owner's explicit visual example. It has been corrected to a horizontal pill row, not defended as an interpretation of the earlier wording.
- More importantly, the Cloudflare Pages build cache rewrite was inconsistent with the checked-in feature loader. Before correction, the loader requested Lessons CSS `p12` and Daily Learning JS `p9`, while `build.sh` rewrote those assets to CSS `p9` and JS `p12`. A preview build could therefore request previously-used cache keys and keep presenting stale UI even when source and fresh-context tests were newer.
- The Daily Learning source already lacked the old gauge markup, but the mismatched build-time cache version could still serve a cached script. The same stale-CSS path could preserve older activity layout and theme colours.
- The Dictionary banner source already contained the plan-approved generic copy and passed its browser assertion; the stale preview path explains why the owner could still see the old banner copy. The copy was not arbitrarily rewritten to a different phrase.

## Corrections

### Dictionary
- `index.html` explicitly constrains `#dictionaryFilterColumn` to four equal columns in one horizontal row, and three when the Topic wrapper is hidden for Chinese.
- Default pill values are `Topic`, `All Categories`, `Alphabet` and `Saved Words`. Malay uses the localized `Topik` and `Semua kategori` values. Chinese retains the requested `All Categories` pill label and its Pinyin initial selector.
- Mobile sizing keeps the four pills in one row at narrow widths; labels remain accessible and the filter sheet remains usable.
- The banner heading and general description are present in source and verified in the browser test.

### Lessons
- `daily-learning.js` now emits a single-column card layout regardless of plan tier and removes any stale legacy toggle icon nodes when synchronizing Daily Learning tabs.
- No allowance gauge markup is emitted. The obsolete allowance-track styling was removed; the numeric remaining/limit display and explanatory text remain.
- `lessons-ui.css` restores the compact original Daily Activity geometry: 25px desktop panel padding, 15px mobile padding, compact unframed heading, 16px card padding and a single full-width activity-card column.
- All Lessons surfaces and controls now use the blue-to-dark-navy palette. Purple/violet and green/brown activity theme gradients were removed from the Lessons stylesheet. Explicit styling covers the banner, content panels, Permanent Lessons, difficulty tabs, topic selector, library/cards/statuses, allowances, Daily Learning tabs/panels/cards/preferences, lesson reader/practice/questions/answer states, Help & tips dialog, lesson-start confirmation prompt and Daily Activity/discovery modals.
- Root-level design tokens are shared with routed readers and dialogs outside the `#lessonsPage` subtree; this prevents those prompts from losing their gradient when opened.

### Cache/build integrity
- `index.html` feature loader URL: `feature-loader.js?v=3.2.1-p72`.
- `js/core/feature-loader.js` and the Cloudflare Pages build rewrite now both request:
  - `lessons-ui.css?v=3.4.0-p13`
  - `daily-learning.js?v=3.4.0-p13`
- Added a Phase 3 CI step that runs `build.sh` in a temporary Cloudflare preview/staging environment and checks the rewritten asset URLs. This verifies the actual build rewrite rather than only comparing source strings.

## Verification

- Phase 3 Lessons workflow [#47646763008](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47646763008): passed static/runtime/content contracts, the real Cloudflare preview asset-rewrite exercise and **14/14 focused Playwright browser tests**.
  - Browser logs confirm HTTP 200 for `lessons-ui.css?v=3.4.0-p13` and `daily-learning.js?v=3.4.0-p13`.
  - Runtime assertions verify horizontal filter geometry across English, Malay and Chinese; no allowance gauge; no plus/minus icons; single-column activity cards; original compact panel/card geometry; and blue-navy gradients on the relevant panels, buttons and prompts.
- Phase 2 Dictionary workflow [#47647033016](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47647033016): **21/21** Dictionary/English/Chinese tests and **7/7** favourites/collections tests passed. The new test checks exact pill labels and horizontal row geometry on desktop/mobile and across English, Malay and Chinese.
- Intermediate test failures were investigated and corrected rather than ignored:
  - A CSS shorthand assertion was changed to check each panel corner independently; mobile radius specificity was corrected.
  - Routed readers/dialogs received root-level gradient tokens after computed-style testing exposed an undefined scoped variable.
  - The new Chinese pill test was corrected to expect the owner's requested `All Categories` placeholder, rather than the hidden caption `Character category`.
  - The Cloudflare cache-rewrite mismatch is now exercised by CI.
- No Full Chromium or unrelated historical regression was run.

## Current state and release boundary

- Current `u3.4-development` head: `7d5666969e36673a2f557d90b5131e17496260c3`, 310 commits ahead and 0 behind `main`.
- `main` remains unchanged at `87a8b864350001a6a5ecad364b4f9e715fc3a402`. No main merge, PR, new branch, Production Pages deployment or Supabase change was made.
- The preview build rewrite was exercised successfully in CI, but the actual Cloudflare Pages deployment for this exact branch head has not been independently confirmed through the available GitHub checks. Do not state that the live branch preview is refreshed until verified.
- Phase 4 remains blocked. Owner desktop/mobile visual acceptance is still required before proceeding.
