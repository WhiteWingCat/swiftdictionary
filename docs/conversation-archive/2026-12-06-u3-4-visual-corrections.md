# U3.4 visual corrections — Dictionary, Lessons, shared background and navigation

**Date:** 2026-12-06  
**Implementation branch:** `u3.4-development`  
**Application head at checkpoint:** `29b88b3ea0c8d52b596f9149a3f18a38e1afb8c7`  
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
- Corrected the stale contract to p5.
- Follow-up focused workflow runs `47632950927` and `47632978505` were queued/in progress at archive checkpoint; their outcomes must be checked before claiming automated validation complete.
- New browser assertions cover the intended visual styles, but they do not substitute for the owner's visual review at desktop and narrow mobile sizes.
- No Full Chromium or unrelated historical regression was run; this is a focused CSS/global-shell change. No Supabase, data, RLS, RPC, account or Production behaviour was changed.

## Current state and recovery

- Branch: `u3.4-development`
- Head: `29b88b3ea0c8d52b596f9149a3f18a38e1afb8c7`
- `main` remains unchanged at `87a8b864350001a6a5ecad364b4f9e715fc3a402`.
- Branch is 160 commits ahead and 0 behind main at this checkpoint.
- Do not merge partial U3.4 work or deploy to Production.
- Confirm the focused workflow results, Pages preview deployment for this exact head, and inspect desktop/mobile rendering before asking the owner for visual acceptance.
- Phase 4 remains blocked until the owner accepts Dictionary and Lessons appearance. Continue on the same cumulative branch.
