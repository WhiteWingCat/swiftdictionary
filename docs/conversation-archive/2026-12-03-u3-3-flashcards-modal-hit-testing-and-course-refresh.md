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
