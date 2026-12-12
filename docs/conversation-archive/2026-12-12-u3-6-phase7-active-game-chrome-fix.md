# U3.6 Phase 7 — active-game chrome correction

Date: 2026-12-12

## Owner feedback

The owner found one remaining presentation issue during Staging bug acceptance:

1. While actively playing EducationTile or Flashcards, hide the global page navigation, course/translation selectors, account panel, Premium plan control, and SwiftDictionary title/icon.
2. Apply the same focused presentation while a Quiz test is active (the reported Quiz feedback item).

The owner reported no other issues and asked that the work be prepared for merge approval after implementation. No further Staging preview is requested for this update.

## Implementation

Application branch: `u3.6-phase6-games-expansion`

- Added activity-specific body state classes:
  - `educationtile-active-game` while EducationTile's active board is rendered.
  - `flashcards-active-game` while a Flashcards game session exists.
  - `quiz-test-active` while the Quiz test session is rendered.
- The global `body > header` is hidden only under those activity states. This removes the brand/title/icon, primary navigation, global course and translation selectors, Premium plan control and account menu together, without hiding activity-local headers or dialogs.
- EducationTile clears its state on return to the Games hub. Flashcards derives its state from the active game session, so completion/abandonment clears it. Quiz clears its state on return to Quiz home, results, deactivation, or account identity reset.
- Cache versions updated: `ui-polish.css?v=3.4.0-p11`, Flashcards `p58`, Games `p69`, Quiz `p8`. The Quiz frontend validator was updated to assert the new Quiz cache version.
- Added Playwright assertions to the Quiz runtime, Games hub and Flashcards browser suites. They verify that the global header is hidden during play and restored after exit/completion.
- Expanded the Quiz foundation workflow path filters so main-page, shared UI CSS and Quiz frontend validator changes trigger the focused workflow.

## Verification checkpoint

Latest application branch commit at this checkpoint: `4ad7ed35a4ce6ccca2af1f016267be86378cf961`.

- The first triggered run, [#48959099950](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48959099950), checked out earlier commit `d12596c112af8132ec37ba69c083496bf0b22941`. Its JavaScript/frontend validation stopped on the pre-existing hard-coded Quiz cache assertion expecting `quiz.js?v=3.4.0-p7` after the runtime reference had been advanced to `p8`. The validator was corrected to expect `p8`; the later browser assertions and workflow path-filter updates are also committed after that run.
- A passing exact-latest-head CI result has not yet been confirmed at the time this archive was written. Do not mark Phase 7 complete until the latest branch head passes the affected runtime/browser checks.
- No database operation, migration, Staging account write, Production operation, merge or deployment was performed.
- No language-accuracy review was performed; that review remains deferred until after the Production release, per the owner's instruction.
- No new Staging preview link is included, per the owner's request.

## Merge-approval preparation

Once the latest affected regressions pass, Phase 7 owner bug acceptance can be closed and the U3.6 change set can be prepared for merge approval. This does not authorize a Production migration, main merge or deployment. Those remain gated by explicit owner approval and the standing release checklist (including Production migration ordering, README and What's New updates).


## Follow-up verification and test-harness corrections (2026-12-12)

- Updated the Pages build script so it no longer rewrites the changed lazy runtimes back to stale cache versions: Flashcards `p58`, Games `p69`, Quiz `p8`, Lessons `p4`. The Cloudflare routing guard now distinguishes the source Lessons stylesheet version `p26` from the Pages-built version `p27`.
- Refreshed the corresponding stale cache expectations in the Flashcards, account-deletion and Cloudflare guard tests. Updated the Daily Discovery test's migration reference to the actual already-applied Staging migration filename `20261212034002_u36_stage_english_catalog.sql`.
- A first Games browser run timed out because its account-isolation test attempted to open the account menu during gameplay. This is now intentionally hidden by the feature. The test was adapted to call the mock Supabase auth sign-out API directly, then assert that the global header returns on sign-out and is hidden again when the owner's session resumes. This preserves the authentication-isolation coverage without exposing account controls during a game.
- Cloudflare build-routing guard [#48960281535](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48960281535) passed. Quiz frontend/static validation has passed in the latest run; the exact-head local Auth/RPC browser job, Games/Flashcards Chromium regression and U3.6 Flashcards browser regression are still running at this checkpoint.
- Draft PR [#50](https://github.com/WhiteWingCat/swiftdictionary/pull/50) was opened for review preparation only. It remains a draft; no merge, Production migration or deployment is authorized/performed.
- Latest application branch head: `cbfcf1ca90103049850d536270f75d6476644540`. Phase 7 remains open until the latest affected browser regressions complete successfully.


## Final affected-regression result — Phase 7 closed (2026-12-12)

Latest application head: `cbfcf1ca90103049850d536270f75d6476644540`.

Passing checks on that exact head:
- [U3.5 Phase 5 Flashcards and EducationTile Content #48960281600](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48960281600) — passed, including Chromium Games hub/EducationTile and Flashcards/Recall browser regressions. The updated account-isolation test successfully signs out through the mock auth API while the account menu is hidden, verifies header restoration, and verifies the owner's game session can be resumed.
- [U3.6 English Games content validation #48960281603](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48960281603) — passed, including focused English content tests and Flashcards browser regression.
- [Quiz database foundation #48960281580](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48960281580) — passed, including authenticated Chromium Quiz runtime, signed-out Flashcards/Preferences, Lessons allowance and Chinese Dictionary/course-switching regressions.
- [Cloudflare build routing guard #48960281535](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48960281535) — passed.
- [ACL drift regression #48960025140](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48960025140) — passed after the cache-contract update.

Phase 7 Staging bug acceptance is now complete. Both requested behaviours are implemented and the affected UI/runtime regressions pass. No further Staging preview was produced.

## Separate release-readiness blocker

The broader [U2.9 English dictionary QA workflow #48959944988](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48959944988), on earlier head `ea25fd8`, failed its category/translation audit because `scripts/dictionary/validate-english-phase3.mjs` reported: `index.html does not load the versioned language content loader.` The dictionary baseline and U3.6 translation checks in that job passed before the final loader assertion failed. This is outside the active-game chrome change and was not modified under the owner's scope instruction; language/content review remains deferred until after Production release. Keep PR #50 as draft until this separate gate and the remaining Phase 8 release checklist are resolved.

PR [#50](https://github.com/WhiteWingCat/swiftdictionary/pull/50) remains a draft review-preparation checkpoint. No Production migration, README/What's New release update, main merge or deployment was performed. Those remain part of Phase 8 and require the appropriate owner approval. No language-accuracy review was performed.
