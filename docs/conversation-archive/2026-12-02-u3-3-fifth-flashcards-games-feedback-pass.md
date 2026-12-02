# U3.3 Flashcards and Games feedback pass 5

Date: 2026-12-02
Application branch: `u3.3-phase-4-content-pipeline`
PR: #29 (draft/open)
Scope: staging-only frontend and navigation corrections; no database migration.

## Owner feedback

1. Leaving Flashcards returned to the legacy unused page rather than the Games hub.
2. Remove the generic dark banner/card background from the recall-mode prompt and gameplay surface.
3. Weak Memory selected-item description remains invisible.
4. The end-of-session "Time's Up!" overlay disappeared.
5. Every round transition needs a fade-in/fade-out.
6. Completed Flashcards sessions did not refresh daily Games allowance or Recent Games.
7. Widen Flashcards How to Play.
8. Replace default browser-looking scrollbars in Games prompts with the website's themed scrollbar treatment.
9. Show a loading prompt after starting either Flashcards or EducationTile.

## Root-cause findings and implementation

- The old Leave Game handler only abandoned the Flashcards RPC session and rerendered the Flashcards app inside the Games modal. It did not close the modal or restore the Games hub. Added a Games-owned `returnToGames` action that abandons the active Flashcards session, removes the Flashcards dialog, reparents the app to the Games page, and reloads Games overview/recent data.
- The Flashcards dialog explicitly overrode the hidden generic banner and hidden generic recall heading, then restored dark banner/section styles. Removed those overrides; the modal shell is transparent and its inner Flashcards section no longer paints a separate card. The active `.flash-game` surface is transparent.
- Weak Memory detail now explicitly unhides the detail panel and renders a visible description span with a fallback message, in addition to the existing course/translation-aware description resolver.
- `finishGame()` wrote the "Time's Up!" overlay into `flashOverlayRoot` after setup had hidden that overlay. It now unhides the root before rendering the announcement.
- The round transition implementation retains animated opacity/scale/blur entrance and exit and is used by the shared round-progression path.
- The completed-game event previously arrived while Games was in Flashcards modal mode, so Games recent/allowance data was not reloaded. Closing the Flashcards dialog now calls `loadHub({resumeActive:false})`, refreshing allowance and Recent Games after a completed session.
- Flashcards How to Play width increased to 850px (responsive), with a bounded viewport height.
- Added themed scrollbar styling and contained scrolling for How to Play, Flashcards dialogs, Weak Memory list/detail and EducationTile overlays.
- Added a shared Games session-loading overlay. Flashcards displays it while its deck/session is prepared; EducationTile displays it while the server session starts and its start sequence runs.

## Files changed on the application branch

- `flashcards.js`: Weak Memory detail visibility, Time's Up overlay visibility, leave-game delegation, Flashcards loading prompt, transparent gameplay surface; cache `3.2.1-p16`.
- `games.js`: proper Games return path, completed-session refresh, transparent recall prompt, wider How to Play, themed scrollbars, shared loading overlay; style guard `games-styles-p31`, runtime cache `3.3.0-p42`.
- `js/core/feature-loader.js`, `index.html`, `build.sh`: aligned cache revisions.
- `tests/browser/update-2-5-0-flashcards.spec.js`: regressions for return navigation, completed-session refresh, Weak Memory description, Time's Up, prompt styling and Flashcards loading.
- `tests/browser/u3-3-games-hub.spec.js`: EducationTile loading prompt assertion and updated style guard.
- `tests/u3-3-games-runtime.test.cjs`, `tests/cloudflare-build-routing.sh`: runtime and cache/routing assertions.

## Verification and current recovery point

- `node --check games.js`, `node --check flashcards.js`, and `node --check mock-testing.js` passed in the latest observed CI attempt.
- Earlier CI attempts exposed stale test expectations for cache revisions and the build script's own cache rewrite; these have been corrected.
- Latest branch head at archive time: `0e8bdb67f66514c71678642206e2d828f96f7da9`. CI must be checked again for this head; do not claim the full suite passed based on earlier partial checks.
- Cloudflare Pages deployment for the latest feedback pass has not yet been verified. Do not give the owner a preview URL until the latest head is deployed and the regression suite passes.
- Weak Memory detail, session-loading UX, completed-session refresh and authenticated staging gameplay still require browser regression/manual verification.

## Release boundary

- All application commits remain on `u3.3-phase-4-content-pipeline`.
- PR #29 remains draft/open.
- No `main` merge, Production Pages deployment, Production Supabase operation or database migration.
- Staging Supabase remains the approved project `ivatvkfrtifgfheeaelj`; no data/schema writes were required by this UI/navigation pass.
