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
