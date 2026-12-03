# SwiftDictionary U3.3 Flashcards regression follow-up — 2026-12-03

## Regression evidence
Workflow #636 passed the Games hub suite and U3.2 lifecycle suite, but the full 41-test Flashcards browser suite failed: 12 passed, 28 failed (12.7 minutes). The first course-switch test could not find the English Mixed Recall mode after selecting English. The subsequent failures included repeated 30-second timeouts. A representative Playwright action log showed the duration button was visible and stable, but its click was intercepted by the full-screen `#gamesFlashcardsDialog.games-flashcards-overlay` wrapper.

## Runtime fixes
1. Commit `0b2baa2ada0fc2b5a5d1a20ea20f2be74b608983`: moved the Games Flashcards overlay from inside `#flashcardsPage` to `document.body`, isolated its stacking context, and explicitly raised the inner dialog above the backdrop with pointer events enabled. This removes dependence on the hidden/page-panel stacking context and targets the observed click interception.
2. Commit `e1fe3c12ae90c0c4ec57e31496bc56ac0c14a9d6`: the Flashcards course-change listener now derives supported modes and warms the Weak Memory index from the same `languageCode` snapshot used for content loading, instead of reading the separate mutable `course` variable after an asynchronous await. This avoids using a stale course value when the language selection changes while the Games modal is open.

## Validation
- Workflow #637 tests commit `0b2baa2`; it is running.
- Workflow #638 tests commit `e1fe3c1`; it is pending behind the branch concurrency group.
- Both full runs include Games hub, U3.2 lifecycle, and all existing Flashcards browser tests.
- No staging preview handover until a complete green run and matching Cloudflare Pages deployment are verified.

## Safety
No merge to `main`, Production Pages deployment, or Production Supabase operation. Changes remain on `u3.3-phase-4-content-pipeline`.

## Portal style compatibility follow-up
After moving the modal portal to `document.body`, inspection showed the Flashcards runtime's base styles were scoped to `#flashcardsPage`. The app is now a descendant of `.games-flashcards-dialog` instead, so the style scope must include both locations. Commit `c072c7d33c42ed42d86c30ec9eb0a10ff763636a` updates the 149 page-scoped CSS selectors to use `:is(#flashcardsPage,.games-flashcards-dialog)`, preserving the same Flashcards presentation both on the legacy page and inside the Games modal.

Workflow #639 is queued to validate the complete feature branch including the modal portal, selected-language course refresh and restored CSS scope. Workflow #637 is still running its earlier commit; the intermediate #638 was superseded/cancelled by the newer branch commit. No preview handover or production changes.

## Modal portal event-delegation correction
Further tracing found that Flashcards click, submit, change and input handlers were delegated from `#flashcardsPage`. Once the app is portalled into the Games modal under `document.body`, those events no longer bubble through `#flashcardsPage`; the legacy overlay-root click listener also does not cover the app's home controls. Commit `e6d806663b5781487d6c1accb301c2be7ee42442` moves Flashcards event delegation to `document.body`, so both the legacy page and modal portal receive the same interactions without duplicate root listeners.

Workflow #640 is queued to validate this combined event-delegation change with the portal, CSS scope and selected-language refresh fixes.

## Static contract updated for the new portal style scope
The next CI attempt stopped before browser tests because the Games integration contract still expected the legacy literal selector `#flashcardsPage .flash-game`. The runtime now intentionally scopes styles to both the legacy page and portal using `:is(#flashcardsPage,.games-flashcards-dialog)`. Updated the contract assertion to accept either selector while retaining the required `max-width:980px` rule. Commit `90a25db919587a9dbafd244cefb0415f962ac6e2`. Workflow #641 validates this latest state.

## Backdrop and dialog hit-testing separated
The body-level portal and body event delegation reduced the Games hub regression to three failures, two of which still showed modal actions not firing or the overlay not closing. The overlay wrapper itself was still the hit target in some click regions. Commit `df12352a1695f43114fd8a33bcbc12e7f3c41437` separates the backdrop into its own full-screen child: the wrapper is `pointer-events:none`, the backdrop is a full-screen pointer-blocking layer, and the dialog is explicitly interactive above it. This preserves modal background blocking while ensuring dialog controls receive pointer events. Workflow #642 validates this change.

## Weak Memory warm-up call corrected
Tracing the remaining Recent Games Flashcard-review failure exposed an incorrect occurrence replacement in the course-refresh fix: the selected `languageCode` had been applied to `loadData()`, where that variable is out of scope, while the course-change listener still used the mutable `course`. This could throw after the mock/session data loaded and prevent `reviewGame()` from completing. Commit `efd4292dd8958f9504bc6adba952dea8492b8f03` restores `warmWeakMemoryReviewIndex(course)` inside `loadData()` and uses `warmWeakMemoryReviewIndex(languageCode)` only inside the course-change listener. Workflow #643 validates this correction along with the separated modal backdrop.

## Setup-prompt adapter scope corrected and mobile geometry instrumented
The same first-occurrence replacement issue also affected `openSetupPrompt()`: it referenced the course-change handler's local `languageCode`, so opening the setup modal could throw before rendering. Commit `bd1784d5dc33bb19611876b8d681cd872cf24abf` restores `adapterFor(course)` in `openSetupPrompt()` and uses `adapterFor(languageCode)` only in the course-change listener.

The latest Games run also exposed a 3.145 px mobile board-width delta when a question panel opens (the assertion requires <2 px). Added before/after measurements for the board, frame, layout, hub and body width/transform in commit `70eb67d8500553cb007ad4699b9366f98a25be05`. The next run will reveal whether this is a transform or an actual container-width change before adjusting layout or tolerance.

## EducationTile board-size change traced to slide scaling
The desktop width delta was not subpixel noise: `educationtile-board-slide-left/right` keyframes scaled the entire board frame during its horizontal slide (`.96/.97` scale), changing the measured board width while the question panel was opening. Commit `37c57d7e20024d5fbecd02c39e4c7511b24565c0` removes scale from both board slide keyframes while preserving opacity and horizontal translation. The strict desktop unchanged-width assertion is restored to <2 px in commit `f01a85b3e6d2b4d4f6cf15effab00a4d87bf19c0`. The mobile board metrics added in the preceding test commit remain, to identify any independent mobile container reflow.

## Flashcards selector helper adapted to the modal portal
Moving `#flashcardsApp` outside `#flashcardsPage` also changes the default query scope: the original `$` helper searched only within the page, so it could no longer find the portalled app or its child controls. Commit `66d32f371e919184e2f1fa92f4a2f0886949cbab` now resolves default Flashcards selectors from the current `#flashcardsApp` first (including the app root itself), then falls back to the legacy page root; explicit scope arguments remain unchanged. Workflow #648 validates this portal-aware query behaviour with the rest of the fixes.

## First full Games + U3.2 pass
Workflow #645 (commit `70eb67d`) passed the complete 9-test Games hub browser suite and 15-test U3.2 lifecycle browser regression. This is the first green run after the modal portal, body-level event delegation, CSS scope, modal backdrop, and corrected Flashcards language-variable scopes. The full 41-test Flashcards regression is now running. Workflow #648 is queued with the additional portal-aware selector helper and board-slide scale removal.
