# U3.3 regression resume and Flashcards return-refresh fix — 2026-12-03

## Scope and recovery point

Resumed U3.3 Phase 4 regression work on `u3.3-phase-4-content-pipeline`, PR #29. Latest tested feature-branch commit: `ab39dc94e9ebe2bdc0e81260ed1c08dd66b49aae`. PR #29 remains draft/open. No merge to `main`, Production Pages deployment, Production Supabase change, or staging migration was performed during this regression-resume work.

## Root causes fixed

1. **Cloudflare build-routing cache mismatch:** `index.html` still referenced an older feature-loader cache tag while the build/routing contract expected the current version. Aligned `index.html`, `js/core/feature-loader.js`, `build.sh`, `tests/cloudflare-build-routing.sh` and the runtime contract test. Final cache references: feature loader `3.2.1-p52`, Games `3.3.0-p52`; Flashcards remains `3.2.1-p20`.
2. **Flashcards modal-to-game handoff:** `enterFlashcardsGamePage()` returned early when the picker modal was already open, leaving the modal overlay in place instead of moving the active game to the dedicated gameplay page. Removed the incorrect early return and retained browser coverage that checks the overlay is absent and the dedicated game page is active.
3. **Stale legacy browser helper:** the 2.5 Flashcards browser helper still expected the Games overlay to remain visible during gameplay and required the English word “Recall” in the game heading. Updated it to assert the dedicated page lifecycle and a non-empty localized heading. Corrected the navigation fixture to use the actual `data-page="flashcards"` route, whose visible label is “Games”.
4. **Chinese Weak Memory fixture:** the review test built a Chinese dictionary card key before the Chinese course data had loaded, producing an invalid key. It now selects Chinese, waits for the bank, and seeds a real dictionary card.
5. **Games allowance/history refresh on return:** the dedicated Back to Games button used an old inline shortcut that abandoned the active game and called `showHub()` directly. That exposed the hub with stale allowance/recent data. Rewired it to `SwiftDictionaryGames.returnToGames()`, which performs the shared return flow and reloads the overview and recent sessions. Added a static contract to prevent the old shortcut from returning.

## Regression evidence

Final full validation workflow: [run 47051805182](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47051805182), job conclusion **success**, tested commit `ab39dc94e9ebe2bdc0e81260ed1c08dd66b49aae`.

- EducationTile/Games hub browser smoke suite: 9 passed.
- U3.2 feature lifecycle browser regression: 15 passed.
- Existing Flashcards browser regression: 40 passed.
- Runtime syntax checks: EducationTile, Flashcards and mock adapter passed.
- Cloudflare Pages routing/artifact-pruning contract passed.
- Games integration contract tests passed.
- Total browser tests passed: 64.

Earlier failed runs were inspected and corrected rather than waived. The remaining allowance-refresh failure was reproduced after a completed Flashcards session, verified against the mock's completed-session record and overview RPC, and traced to the stale Back to Games click handler. The final run passed the allowance and recent-history refresh assertion.

## Preview and remaining owner checks

Stable Cloudflare Pages branch preview alias: https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev/.

The GitHub regression workflow verifies source/build contracts and local Chromium behaviour. It does not itself report a Cloudflare Pages deployment SHA. The branch alias is provided for owner testing; independently confirm that Pages has finished publishing the latest branch commit before treating the served deployment as an exact-commit deployment. Hard-refresh after opening.

Real authenticated staging JWT/PostgREST gameplay and manual accessibility acceptance were not performed by this regression workflow. Human linguistic/pedagogical review of the 2,160 staging EducationTile preview questions remains an owner review task; all remain preview/pending and unapproved. No staging data or migration changes were made in this continuation.

## Next gates

- Owner hard-refresh and verify the current branch preview on desktop/mobile.
- Perform authenticated staging gameplay and accessibility review when safe staging-auth access is available.
- Continue human content review; do not promote preview questions automatically.
- Keep PR #29 unmerged and Production untouched until explicit owner approval and all required release gates are met.
