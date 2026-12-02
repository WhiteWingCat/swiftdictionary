# U3.3 Recent Games mock-panel click interception fix — 2026-12-02

## Finding

Workflow #601 ran against commit `1d7b5d5cf40350baf13bc36ef3dcb8e8f618efb8`. Runtime syntax, Cloudflare Pages routing/artifact checks and Games integration contracts passed. The Games hub browser suite again passed 8/9 tests, including EducationTile gameplay and the visible nine-tile/question-panel animation regression.

The diagnostic checkpoints isolated the remaining timeout to the Flashcards Review click in the account-scoped Recent Games test. The Review button existed, was visible and stable, and its locator resolved correctly. Playwright could not click it because the persistent `#swiftMockPanel` overlay (z-index 10000) intercepted pointer events. This is a test-fixture overlay interaction, not a missing Review button or broken review route.

## Change

On `u3.3-phase-4-content-pipeline`, updated `tests/browser/u3-3-games-hub.spec.js` to set `pointer-events: none` on the mock controls panel after verifying mock mode is ready. The panel remains visible and the mock app continues to function. Immediately before the account-switch step, pointer events are restored so the test can use the simulated-user selector normally.

Fix commit: `c74d1daee81a1d037e175908c72f800cfe269fbf`.

## Verification boundary

The fix is test-harness-only. A new workflow is triggered by the commit. Do not claim it is resolved until the Games hub browser suite passes and the downstream U3.2 lifecycle and existing Flashcards browser regression suites also pass. Confirm the Pages preview deployment corresponds to the validated commit before owner retesting.

No merge to `main`, Production Pages change, Production Supabase operation or Production database migration was made. The staging preview remains withheld.
