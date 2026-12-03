# SwiftDictionary U3.3 — Four follow-up feedback fixes and regression

**Date:** 2026-12-03  
**Feature branch:** `u3.3-phase-4-content-pipeline`  
**PR:** #29 (draft/open; target `main`)  
**Latest feature head at archive creation:** `a92edd50cc99d51b513b51ac93005dd54d432e3f`  
**Scope:** Staging only. No production Supabase, production Pages, `main`, or merge operations.

## Owner feedback

1. Do not use an internal/browser scrollbar in the EducationTile question panel; use website/document scrolling.
2. Switching course and starting a game too quickly can leave the user stuck on the loading screen.
3. Some Malay Daily Application and Daily Revision content is rejected by the approved learning catalogue / Lessons daily schedule.
4. When a question panel is long, selecting or submitting an answer jumps the page to the top instead of retaining the user's position.

## Changes made

### EducationTile scrolling and viewport

- Removed the question panel's fixed maximum height and internal `overflow:auto`.
- The question panel now grows with its content (`max-height:none; overflow:visible`), allowing the website document to scroll.
- Capture and restore the document scroll coordinates across question re-renders, including option selection and answer submission.
- Added static regression contracts and a Playwright case for a short viewport, a long Chinese question, answer selection, and submission.

### Course-switch / loading race

- Added monotonically increasing Games hub request sequence IDs. Only the latest request for the current account may apply its overview, history, or active-session result; stale requests cannot overwrite the latest selected course.
- Disable starting EducationTile while a Games refresh is in progress.
- Close an already-open difficulty dialog when a course refresh starts.
- Track course preference revisions across asynchronous game startup. If the course changes during startup, do not present a session created for a stale preference; abandon it and show a recoverable message.
- Ensure the loading overlay is hidden on sign-out/no-account paths and after startup resolves.

### Malay Daily Application / Revision catalogue

Staging project: `ivatvkfrtifgfheeaelj` (`SwiftDictionary Indie Staging`).

- Inspected the 60 Malay Daily Application catalogue entries against `data/malay-daily-learning.js`.
- Found the staging catalogue's 30 older topic mappings did not match the runtime's final mappings. Applied the existing staging correction script `supabase/staging/phase3_malay_catalog_metadata_fix.sql` to align the topic IDs.
- Exercised the server approval predicate for every active Malay Daily Topic, Daily Application and a current-day adaptive Daily Revision identifier.
- Found two remaining Daily Revision rejections: the validator's lowercase-only ID expression rejected the case-sensitive topic ID `ms-affixes-meN`. Updated the staging-only function to accept uppercase characters while retaining exact, case-sensitive equality checks against the topic and content IDs.
- Recorded the function change in `supabase/staging-only/20261203_u33_staging_malay_daily_revision_case_sensitive_ids.sql`.

**Staging approval verification:** 60/60 Daily Topics, 60/60 Daily Applications and 60/60 corresponding Daily Revision candidates approved; zero rejected. No content rows were duplicated or added. This verifies the server approval predicate against the active catalogue; it is not a substitute for a signed-in end-to-end Lessons interaction.

## Automated regression

- Previous baseline on commit `6e25cca8798d9ec03b9b27b173798d6fd9a2a3a9`: 69/69 browser tests passed (Games hub 11/11, U3.2 lifecycle 15/15, Flashcards 43/43).
- A first new run caught an outdated static assertion that required the removed internal question scrollbar. Updated that assertion to the new document-scrolling contract.
- Current full workflow: [47078567527](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47078567527), triggered by commit `a92edd50cc99d51b513b51ac93005dd54d432e3f`. Static syntax, routing/artifact, and Games integration checks have passed; Playwright installation/browser suites were still running at the time this archive was written. Do not claim a complete regression pass until all three browser suites finish successfully.
- Added a Playwright test for long question document scrolling and scroll-position retention. The rapid-course-switch startup flow is covered by static contract assertions; real signed-in course-switch gameplay remains a manual staging acceptance check.

## Performance / health review

- Added latest-request-wins behavior to prevent redundant/stale Games refresh responses from replacing current state.
- Supabase staging performance checks returned no warning findings. Health checks returned no warning findings.
- Existing staging security warnings were not broadened or changed: leaked-password protection remains intentionally disabled per the owner's explicit prior instruction; an unrelated authenticated SECURITY DEFINER warning for `public.confirm_my_age_eligibility()` remains for separate review.

## Release and preview gate

- Staging database changes only. Production project untouched.
- No merge to `main`, production deployment, or production migration.
- Do not provide a new staging preview until the latest browser workflow passes and the exact feature-branch Pages deployment is verified. Manual authenticated staging gameplay, desktop/mobile owner acceptance and EducationTile human editorial review remain separate checks.


## Final regression result — 2026-12-03

Latest feature head: `2f18c9830c57d03e5886a62d8743792adf18c86b`.

The first browser attempts exposed and were fixed: an older high-specificity mobile CSS rule still forced a 560px question-panel height and internal overflow; and a delayed preference refresh could remove an already-open difficulty dialog. The final implementation overrides the legacy height/overflow rules for active question panels, preserves document scroll, and keeps the difficulty dialog mounted while a course refresh is running. Its start/difficulty controls remain disabled until the latest refresh settles. The latest-request-wins guard and independent `hubRefreshing` flag also prevent an earlier start's cleanup from clearing a newer refresh's busy state.

**Final workflow:** [47080263523](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47080263523) completed successfully on the exact final head. Static checks passed (EducationTile/Flashcards/mock syntax, Pages routing and artifact pruning, Games integration contracts). Runtime unit tests: 44/44. Browser suites: Games hub 13/13 (including long-question page scrolling/viewport retention and rapid course switching/startup), U3.2 lifecycle 15/15, Flashcards 43/43 — 71 browser tests total. No failed or skipped suites.

Cloudflare Pages deployed the exact final head successfully. Immutable preview: https://dc53fe0c.swiftdictionary.pages.dev/ . Stable branch preview: https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev/ .

Staging approval verification remains 60/60 Daily Topics, 60/60 Daily Applications and 60/60 current-day Daily Revision candidates. Staging Supabase performance/health checks returned no warning findings. The only database changed is staging project `ivatvkfrtifgfheeaelj`.

PR #29 remains draft/open and targets `main`. No main merge, production Supabase migration, or production Pages deployment was performed. The automated regression and exact Pages deployment are complete; owner manual authenticated staging gameplay and desktop/mobile acceptance remain recommended before merge. Human editorial review of preview EducationTile content remains separate.


## Final polish and merge preparation — 2026-12-03

Final tested code tree: `908114934f4b00053d0765ddc8d63b640a8d4c84`.

Flashcards round timing now uses one absolute `ROUND_GAP_MS = 2000` deadline measured from answer submission through the next round reveal. The 1,300 ms answer feedback and transition animation share that deadline; entrance/exit waits consume only the remaining time, preventing course/mode-specific drift. New/finished sessions clear the deadline safely. The test matrix covers English (Word/Definition/Mixed/Sentence), Chinese (Word/Definition/Translation/Sentence), and Malay (Word/Definition/Mixed/Sentence).

Animation regression coverage now exercises actual runtime motion for Dictionary filter expansion, Lessons reader and drawer, Quiz screen/question transitions, Dashboard tab panels, Games board/question/feedback and Flashcards round transitions. Reduced-motion handling remains supported. Flashcards asset cache revision is `3.2.1-p25`; feature-loader cache revision is `3.2.1-p58`, aligned across index.html, Pages build and routing tests.

Successful workflow [47093639545](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47093639545): 46/46 runtime unit tests; 13/13 Games hub browser tests; 15/15 U3.2 lifecycle browser tests; 44/44 Flashcards browser tests — 72/72 browser tests total. All static checks passed. This run validates the code tree above.

Merge preparation: feature branch `u3.3-phase-4-content-pipeline` was updated with a merge commit `982d096255885545be2ab3e461e08b9015f42998` whose parents are the tested feature head and latest `main`. This changes only the feature branch, not `main`. The branch is now zero commits behind `main`; feature versions of the Games browser suite and staging seed were retained, and three main-only conversation archives were carried forward. PR #29 remains draft/open pending owner approval. Current PR-head checks on the merge-prepared commit are pending; no claim of those checks being complete is made here.

No production Supabase migration, `main` merge, or production Pages deployment has occurred. A staging preview is no longer required for this handoff.
