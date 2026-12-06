# U3.4 visual corrections — Dictionary, Lessons, shared background and navigation

**Date:** 2026-12-06  
**Implementation branch:** `u3.4-development`  
**Application head at checkpoint:** `69cc1ba7aa27bc755c4a58519006b7dde3afc554`  
**Production baseline:** `main` at `87a8b864350001a6a5ecad364b4f9e715fc3a402`

## Owner feedback and decisions

The owner reported that the Dictionary redesign still omitted requested older details and that Lessons did not appear to have received the expected UI redesign. They specifically requested:
- Complete Lessons visual treatment rather than a hero-only or partial update.
- Matching English and Malaysian Standard Malay word-grid presentation with the Chinese word grid.
- Restore the Past, Present and Future tense cards in the Dictionary's gradient visual language.
- Restore visual treatment for Chinese Stroke Order and Character Structure.
- Change all Dictionary descriptive copy that remains grey to white, with a subtle semi-transparent text shadow where legible.
- Redesign Dictionary, Lessons, Quiz and Games navigation as part of U3.4, not defer it without a reason.
- Change the overall blue-to-purple background from horizontal/vertical treatment to a diagonal gradient and extend the treatment behind the SwiftDictionary title/header.

Navigation is confirmed as part of the current U3.4 global shell scope. Quiz and Games retain their own page identities; navigation receives coordinated section-specific treatments.

## Implementation

All application changes remain on the single cumulative `u3.4-development` branch. No phase branch, PR, main merge, Production deployment or Supabase change was made.

- `index.html`
  - Replaced the vertical/flat global page atmosphere with a fixed diagonal blue-to-purple gradient and subtle blue/purple radial lighting.
  - Extended the gradient through the sticky header behind the brand/title and account controls.
  - Added section-specific Dictionary, Lessons, Quiz and Games navigation gradients, active states, outlines, layered shadows and mobile four-column layout.
  - Strengthened English/Malay word-grid card and grid-container gradients without changing the Chinese character-grid layout.
  - Restyled Dictionary detail sections, tense cards, Chinese visual/structure panels, stroke controls and drawing surround.
  - Changed Dictionary descriptive text targets to white with a restrained translucent dark text shadow. The Chinese stroke drawing canvas remains light for contrast and stroke legibility.
- `lessons-ui.css`
  - Strengthened the Lessons identity from blue-to-dark-blue to a more visible blue-to-indigo-to-purple gradient across the hero, Permanent Lessons, allowance, library/cards, Daily Learning, activity panels, lesson reader, practice/questions, activity reader and action surfaces.
  - Increased outline and layered-shadow contrast and made supporting copy white with a restrained shadow.
- `js/core/feature-loader.js`, `build.sh`
  - Bumped the Lessons stylesheet cache revision from `3.4.0-p4` to `3.4.0-p5`.
- `tests/browser/u3-4-lessons.spec.js`
  - Added focused computed-style assertions for diagonal global/header gradients, all four navigation gradients, English/Malay grid treatment and Lessons page surfaces.
- `tests/update-2-7-0/check-lessons-ui.mjs`
  - Updated the stylesheet cache revision contract to p5.

## Verification and failures

- Source edits were made through the GitHub repository API; no local browser session was available in this task.
- Workflow `47632871474` on intermediate head `93426880f7bcf3278960b29750e8de87d5a042c6` **Failed** in the existing static Lessons contract check. The failure was a stale test assertion expecting `lessons-ui.css?v=3.4.0-p4` after the intentional cache bump to p5. Source syntax checks passed; browser tests were skipped because the static step stopped the job.
- Corrected the stale contract to p5. The next browser run exposed a test-fixture selector pointing to a lesson-card node that was not rendered in the signed-out mock; this was a test-only fixture error, not an application defect. The assertion was narrowed to always-rendered Lessons surfaces.
- Focused workflow `47633180356` passed source syntax, Lessons runtime/content contracts and **12/12 focused Playwright tests** on head `5225e3081239e581084cda515db4942c6ccee026`. The run includes the new diagonal shell, section navigation, English/Malay grid and Lessons surface checks.
- Latest-head Lessons/shared-shell workflow `47633197985` passed on exact current head `69cc1ba7aa27bc755c4a58519006b7dde3afc554`, including syntax, static/runtime/content contracts and focused Playwright tests. Dictionary/affected-language/favourites workflow `47633198010` also passed on exact current head `69cc1ba7aa27bc755c4a58519006b7dde3afc554`: the Dictionary, English-category and Chinese-filter suite passed **20/20**, and the focused favourites/collections suite passed **7/7**. Thus the latest-head Lessons and Dictionary targeted workflows both passed.
- New browser assertions cover the intended visual styles, but they do not substitute for the owner's visual review at desktop and narrow mobile sizes.
- No Full Chromium or unrelated historical regression was run; this is a focused CSS/global-shell change. No Supabase, data, RLS, RPC, account or Production behaviour was changed.

## Current state and recovery

- Branch: `u3.4-development`
- Head: `69cc1ba7aa27bc755c4a58519006b7dde3afc554`
- `main` remains unchanged at `87a8b864350001a6a5ecad364b4f9e715fc3a402`.
- Branch is 164 commits ahead and 0 behind main at this checkpoint.
- Do not merge partial U3.4 work or deploy to Production.
- Focused latest-head workflows passed: `47633197985` (12/12 Lessons/shared-shell browser tests plus source/content checks) and `47633198010` (20/20 Dictionary/language tests and 7/7 favourites/collections tests). Confirm Pages preview deployment for this exact head and inspect desktop/mobile rendering before asking the owner for visual acceptance.
- Phase 4 remains blocked until the owner accepts Dictionary and Lessons appearance. Continue on the same cumulative branch.
