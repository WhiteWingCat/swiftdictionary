# U3.3 sixth Games feedback pass — Recent Games, Recall background and EducationTile playability (2026-12-02)

## Owner feedback

The owner reported three regressions in the latest staging preview:
1. Selecting a Flashcards entry in Recent Games opened the Recall setup prompt instead of the historical game review.
2. The Flashcards Recall prompt had lost its original background.
3. EducationTile could not be started. The owner explicitly clarified that the allowance was not the underlying EducationTile problem, while also requesting a larger staging Games allowance for testing.

## Findings and fixes

### Recent Games / Flashcards review overlay
- The Flashcards openGameReview() flow called closeOverlay(), which set #flashOverlayRoot.hidden=true, then replaced the overlay contents with the loading/review markup without unhiding the root.
- The Recall/home UI remained visible underneath, so the history action appeared to reopen Recall instead of showing the saved game review.
- Fixed by explicitly setting overlayRoot.hidden=false after clearing the previous overlay and before rendering the game-review loading state.
- Added a browser regression fixture with a completed Flashcards session and a test asserting that Recent Games opens .flash-game-review-modal while the Recall setup modal remains hidden.
- Recent-game records are normalized to preserve the game discriminator and fall back to game_type when present.

### Recall prompt background
- #flashOverlayRoot is appended directly to document.body, not nested inside .games-flashcards-dialog. The previous Games stylesheet override targeted .games-flashcards-dialog .flash-overlay-root .flash-modal, so it could never affect the body-level Recall prompt.
- Corrected the selector to .games-flashcards-active .flash-overlay-root .flash-modal, restoring the original dark-blue gradient, border and shadow while retaining the themed Games dialog controls.
- Added a browser assertion for the Recall setup modal background.
- Restored the Flashcards gameplay surface background when mounted inside the Games dialog as well.

### EducationTile diagnosis and staging Games allowance
- Authenticated staging RPC checks confirmed that the English/English preview bank contains 30 questions per Q/T/L/B type, all three difficulty levels plus Endless are ready, and the EducationTile start RPC creates a session successfully.
- Authenticated get_my_games_overview() reports playable=true, available=true, preview_only=true, 120 preview questions and difficulty_ready true for Beginner, Intermediate, Advanced and Endless.
- The backend playability issue is therefore not missing EducationTile content or a broken start RPC. The owner’s manual browser confirmation is still required.
- Added a staging-only Games QA allowance with a displayed daily limit of 9,999. The actual Games start functions bypass the daily counter for the staging allowlisted test account, so testing remains effectively unlimited.
- Kept the Games test allowlist separate from private.learning_limit_exemptions; the owner is not globally exempted from Lesson/Quiz limits by this Games-only change.
- Added supabase/staging-only/20261202_u33_staging_games_test_allowance.sql. The allowlist row is managed only in the staging database. No Production migration or entitlement change was made.

## Cache revisions and deployment

- Flashcards runtime: 3.2.1-p18
- Games runtime: 3.3.0-p44
- Feature loader: 3.2.1-p46
- Games stylesheet guard: u33-games-styles-p33
- Latest Cloudflare Pages PR preview deployed successfully at commit 65edc1f8cfa0078dbe84e2376e6776947ba97040: https://d40ce6eb.swiftdictionary.pages.dev/
- Branch preview alias: https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev/

## Verification status at archive time

- Staging authenticated RPC checks: EducationTile start, Flashcards start, Games allowance, Games-only exemption scope and course-pair readiness all passed.
- CI run 46887588309 passed syntax checks, Pages routing/artifact checks, Games integration contracts, Games hub browser smoke and U3.2 feature lifecycle regression. The existing Flashcards browser regression was still running.
- A newer CI run for the latest commit 65edc1f, including the Recent Games review and Recall-background browser regression, was queued behind the previous run. Do not claim the complete browser suite passed until that run finishes.
- Do not present the preview as ready for owner retesting until the latest full CI result is successful.
- PR #29 remains draft/open. No merge to main, no Production Pages deployment, and no Production Supabase changes.
