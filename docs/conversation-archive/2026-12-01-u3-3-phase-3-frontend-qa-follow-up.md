# SwiftDictionary U3.3 — Phase 3 frontend QA follow-up

Date: 2026-12-01  
Status: Phase 3 in progress; frontend interaction polish and browser-test coverage expanded  
Feature branch: u3.3-phase-3-frontend

## Authorization and release boundary

The owner explicitly authorized Phase 3 implementation. Work remains limited to the dedicated frontend branch and the already-authorized SwiftDictionary Indie Staging backend foundation. This checkpoint does not authorize a staging preview, Production migration, main merge or deployment.

## Frontend refinements

- EducationTile now opens with only the centered 3 × 3 board. The question panel is created only after a tile is selected; the previous idle placeholder panel has been removed.
- Added a mobile-specific downward entrance for the question panel while preserving the board dimensions. Long question panels are bounded and scrollable on desktop/mobile, prompts and answers wrap safely, and round/mistake counts are polite live regions.
- Reduced-motion styling continues to suppress board, panel and feedback animations.
- Added shared dialog keyboard handling for abandon, result and review prompts: initial focus, Tab/Shift+Tab containment, Escape handling where safe and focus restoration/return.
- Updated Dashboard allowance helper text to describe Games rather than Flashcards as the shared daily quota.
- Extended the test-only mock adapter to model completed wins/losses in Recent Games and one Games allowance use per terminal EducationTile session. No real database or allowance data was changed.
- Switching from an active EducationTile session into Flashcards now calls the uncharged abandonment RPC and clears pending replacement state; returning to Games no longer offers the abandoned session for resumption.
- Switching from an active Flashcards game into EducationTile now calls the Flashcards client abandonment API, stops local timers, clears the client game and stale notices, and refreshes Flashcards data before the EducationTile start RPC. An account-change guard prevents a delayed request from starting a game for a newly signed-in account; the backend reciprocal guard remains the fallback.

## Expanded tests authored

- Static runtime assertions cover board-only initial state, mobile panel animation and dialog focus management.
- Browser tests assert no question panel before selection, unchanged mobile board dimensions, and the desktop board's leftward transition without shrinking.
- A sign-out/account-switch test verifies that the client clears EducationTile state, a second account cannot access the first account's active session, and the owner can resume after signing back in.
- The simulated five-mistake loss flow now checks the Game Over/result summary, keyboard focus and activation, completed Recent Games entry and shared allowance settlement.
- A simulated ten-round victory flow checks the victory summary, completed Recent Games entry and shared allowance settlement.
- The workflow concurrency policy was changed to `cancel-in-progress: false` so later pushes do not cancel the longer browser regression run. Syntax checks cover games.js, flashcards.js and mock-testing.js.
- The current browser inventory is seven Games hub/gameplay scenarios and 41 Flashcards browser scenarios. The latest edited JavaScript/test sources passed an isolated syntax-parse check, which is not a substitute for a complete CI run.

## CI verification status

- CI run 46601746425 passed the initial JavaScript syntax/static checks and signed-out Games hub browser smoke test. It did not exercise the expanded gameplay suite.
- Expanded runs 46605332814 and 46607460547 were cancelled before the full workflow completed.
- Therefore the expanded gameplay tests and full existing Flashcards regression do not yet have a complete successful CI result. No cancelled run is reported as a pass.

## Environment and data safety

- Staging migration ledger remains at 120 entries, latest 20261201082220. This follow-up applied no Supabase migration and changed no staging data.
- The approved EducationTile question bank remains empty; no real learner content or answer keys were seeded.
- Production remains at 122 migrations, latest 20261129112340, untouched.
- Main, Cloudflare Pages and deployment remain untouched. No staging preview was created.

## Remaining Phase 3 work

1. Obtain one complete successful CI run covering the Games browser suite, U3.2 lifecycle regression and existing Flashcards regression.
2. Browser-test Flashcards/EducationTile switching and the reciprocal one-active-game guard, including pending replacement/timer lifecycle.
3. Verify Dashboard EducationTile and Flashcards review actions, account switching, sign-out, Delete Learning History and account deletion.
4. Complete desktop/mobile choreography, question-panel overflow, keyboard navigation, focus return, live announcements, reduced-motion and screen-reader checks.
5. Validate real staging JWT/API behaviour with a synthetic account and temporary test content only if a safe staging sign-in path is available. The current connector has no dedicated Auth-user/token administration action; do not claim real JWT validation has occurred.
6. Keep EducationTile disabled until each selected language pair/difficulty passes the approved content readiness gate. Phase 4 reviewed content remains outstanding.

## Recovery point

Latest frontend branch commit recorded at this checkpoint: `4fa4bf09802c260ac109d8d0584bf36db07afd04`.

Continue on `u3.3-phase-3-frontend`. Staging project `ivatvkfrtifgfheeaelj`; Production project `pzymiesazmpyvnfvsbsc` remains untouched.

**Authorization:** Phase 3 implementation is approved. Staging preview, Production migration, main merge and deployment remain separate approval gates.
