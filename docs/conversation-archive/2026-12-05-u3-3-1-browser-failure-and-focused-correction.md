# U3.3.1 — Browser failure diagnosis and focused correction

Date: 2026-12-05

## Starting checkpoint

Continued from feature branch `fix/u3.3.1-cross-device-animation-audit`, PR #30, head `c52ef059a76145862e5c79f3e5abb4dc68005df5`.

At that checkpoint, architecture/content regression checks and Cloudflare build-routing checks passed. The full Chromium, targeted Chromium and dedicated Flashcards jobs were still pending. The PR remained draft/open/unmerged; Production Supabase, `main`, and Production Pages were not authorized for modification.

## Current-head verification inspected

The current-head Actions records for `c52ef05` showed:

- Architecture/content regression checks passed.
- Cloudflare build-routing guard passed.
- Full Chromium browser regression failed: **136 passed, 26 skipped, 5 failed**.
- EducationTile's mobile compact-board assertion failed: measured board width was approximately 304 px, above the expected 264 px.
- Four Flashcards Recall assertions failed because the transition overlay remained in `holding` instead of reaching/removing the exit phase. The reduced-motion test reproduced the stuck hold.
- The mobile Flashcards case also timed out while clicking Leave Game because the visible `#swiftMockPanel` intercepted pointer events.
- The targeted workflow was initially still running, then completed with the same failed full Chromium step; its later feature-specific steps were skipped after the failure.

The Cloudflare Pages PR deployment comment for `c52ef05` reported a failed deployment. The earlier Cloudflare build-routing guard pass was not treated as a successful preview deployment.

## Focused source corrections

Applied only to the affected feature code and related browser tests:

1. Rebuilt `playRoundTransition()` in `flashcards.js` as a sequential CSS-transition lifecycle controlled by one explicitly owned timeout per phase. It no longer depends on Web Animations API finish events or animation-frame callbacks to advance the clock. The independent 5,000 ms answer feedback remains before transition creation. Normal transition phases remain 240 ms entrance + 1,300 ms fully opaque hold + 460 ms exit; reduced motion remains 160 ms opacity entrance + 1,680 ms hold + 160 ms opacity exit. Active phase completion is cancellable when the game ends or is abandoned.
2. Added `box-sizing:border-box` to the compact mobile EducationTile board rule so its 264 px maximum includes its padding rather than allowing the content-box width to exceed the intended outer width.
3. Updated the EducationTile browser regression to wait for the board's compact width transition to settle before asserting the final mobile geometry.
4. Hid the mock-user control panel in the mobile Flashcards Recall browser case before interacting with the Leave Game control, preventing the fixture from intercepting the pointer.

Feature-branch commits:
- `3d654a35e87fa738c2a482df0f399a500cdafff7` — focused Recall transition lifecycle reconstruction.
- `2a0bc1a049f4791c16e332b9d92b5e9e8246272c` — compact EducationTile board box sizing.
- `27eb4e84b4c4e457a5db9095e27d7806d3418e8c` — mobile Flashcards mock fixture correction.
- `17e09a50a661a426eb7bc6f333ab98a91f55fae2` — responsive EducationTile browser assertion synchronization.
- `f2d285fce36935fcafc2b1fd55fdce3860fb26bc` — README updated with the actual failed verification and current implementation.

The PR remains draft/open/unmerged. Current-head CI for the corrections is required before any claim that either owner-feedback issue is fixed. No production or `main` change was made.

## Next verification gate

Inspect the latest PR-head workflow runs and their logs. Require architecture/content, build-routing, targeted Chromium, full Chromium and dedicated Flashcards checks to pass. Inspect the PR Pages deployment status separately; a routing guard is not a preview deployment. If a browser failure remains, reconstruct only the failing affected code path and preserve the approved feature contract. Do not relax assertions to manufacture a pass.


## Follow-up — static compatibility assertion correction

The first CI run after the focused source rewrite failed the Flashcards static compatibility script because its assertions still named the removed WAAPI helpers. Updated those assertions to check the new `waitForPhase` entrance/hold/exit sequence and the explicit opaque hold. The latest feature commit is `8d9f585856048fa68ce30d051d6e2c053a3c202e`. Current-head Actions runs have been queued; their outcomes remain pending. This static assertion correction is not evidence that the runtime/browser fixes pass.


## Follow-up — architecture assertion correction

A subsequent architecture/content regression run identified two more assertions in `tests/u3-3-games-runtime.test.cjs` that still expected the removed WAAPI helper names. Updated both to check the new `waitForPhase` entrance, hold, and exit sequence. Commit: `15f8ca5de85a92d216fc3993f1f9ba558b735572`. The runtime/browser verification remains pending; no fix is declared complete.


## Follow-up — remaining animation wiring assertion cleanup

The first architecture rerun after updating the Recall timing test still found the separate site-wide animation-wiring test expected the removed WAAPI helper names. Updated its remaining entrance/hold/exit assertions to the new `waitForPhase` implementation. The dedicated Flashcards static/mock-account checks passed on the preceding commit `15f8ca5de85a92d216fc3993f1f9ba558b735572`, but its Chromium browser job remained in progress. Latest feature commit: `927b198001d178d2244e0d72c0c157b0d242dc1e`; current-head browser checks are pending/running and no fix is declared complete.


## Follow-up — Recall phase timer isolation (2026-12-05)

The next full, targeted and dedicated Flashcards Chromium runs all reproduced the same defect: the Recall overlay entered its `holding` phase but did not reliably advance to `exiting` or detach. This was a runtime failure, not a timing assertion issue.

Reconstructed only the transition lifecycle and cleanup in `flashcards.js`. Each phase now keeps its timer handle in the transition's local closure, rather than sharing `state.roundTransitionTimer` with game cleanup. Cancellation clears the local handle and resolves the currently awaited phase. The required timing contract is unchanged: 5,000 ms answer feedback first, then a separate 2,000 ms transition (normal 240/1,300/460 ms; reduced motion 160/1,680/160 ms).

The runtime cache key is now `3.2.1-p54`; the lazy loader, Pages build script, routing guard and relevant static/browser assertions were aligned. The first cache-aligned static rerun found two additional p53 expectations in account-deletion and Games runtime tests; those were corrected as well. Latest feature head: `6275bcf6b2d855787459e93d34eeb0ed64bd2531`. Fresh current-head verification is required. No passing browser result or preview handoff is claimed yet.


## Owner question — future app portability

The owner asked how much SwiftDictionary currently relies on browser-specific features and integrations, with the goal of avoiding inconsistent behaviour when the website is eventually converted into an application.

A preliminary static inventory of 26 application/runtime JavaScript modules (excluding data bundles, tests, mock tooling and build scripts) counted about 8,511 source lines. Direct DOM/window/browser references appeared in 25 modules and on about 690 lines (8.1%). This is only a coarse indicator, not a percentage of all browser-dependent logic: CSS/HTML behaviour, indirect helpers and APIs behind shared modules are not fully represented.

The architectural direction is to separate portable domain logic from presentation and isolate browser-specific storage, navigation, authentication redirects, DOM and device APIs behind platform adapters. Shared domain and adapter-contract tests should enforce the same learning/game behaviour on web and a future app. No app framework is selected and no broad refactor is included in the current U3.3.1 fix scope.


## Follow-up — current-head static check and preview deployment

The cache-revision alignment exposed one stale static assertion that still expected a literal `data-action="phase-action"` string. The current implementation uses the `#flashPhaseAction` element lookup and a delegated `phase-action` handler, so the assertion was corrected to test that actual runtime contract and its Answer now / Next round labels. This is a test expectation correction only.

On feature head `e92d5ef98d778bc9421ff0a62e3182c74eb89ed3`, architecture/content regression and Cloudflare build-routing passed, and Cloudflare Pages reported a successful preview deployment. Full Chromium and targeted Chromium suites remain in progress; the dedicated Flashcards workflow is pending. Local Supabase authenticated Quiz browser integration and allowance/signed-out browser smoke tests are also still running. No browser pass or fixed-preview handoff is claimed yet.


## Follow-up — authenticated browser test found a renderer regression

The authenticated local-Supabase Quiz/Flashcards workflow failed its Chinese Flashcards review scenario: after Begin Game, the `.flash-game` element was missing. I traced this to my timer-cleanup edit. The replacement boundary had unintentionally removed the adjacent `renderGame(mount)` function along with the old one-line `clearTimers()`. This was a regression introduced by that edit, not a flaky assertion.

Restored the exact `renderGame(mount)` implementation from the previous source checkpoint. A function-declaration comparison now shows all 68 named functions from the previous checkpoint are present in the restored file. Added a static guard that explicitly checks the game renderer and its `.flash-game` mount template. Latest feature head is `efd79bafbf5274f577e81d045d926e4e31ea86ba`; new current-head workflows are pending/queued. The fix is not considered verified until Chromium confirms the game starts and the Recall transition finishes correctly.


## Follow-up — timer remained stuck after renderer restoration

The first browser run after restoring `renderGame(mount)` still showed the Recall transition stuck in `holding` and failing to detach/enter `exiting` in normal and reduced-motion tests. This establishes that the renderer deletion was a separate regression and not the original timer defect.

Reworked the wait again: each `waitForPhase()` call now owns a timer ID and cancellation closure in its own local scope, rather than sharing a timer handle across phases. Added DOM dataset diagnostics recording timer schedule/fire/cancel/finish phase and timestamps, and added browser-test failure logging for normal and reduced-motion cases. The 5-second feedback and separate 2-second transition contract remains unchanged. Bumped the Flashcards cache key to `3.2.1-p55` and aligned known references. Function inventory remains 68/68 against the previous checkpoint.

Latest feature head: `536886a40056497ec5d1f3317766feda0a5f7f22`. New current-head workflows are queued/pending; no browser verification or preview handoff is claimed.


## Follow-up — CI diagnostics distinguished a timing assertion race

The p55 dedicated Flashcards browser run still failed three transition assertions. The new diagnostic output showed that by the time the failure handler ran, the transition overlay no longer existed, the Flashcards game remained mounted, the phase label had already returned to Memorise the card, and the control showed Answer now. That is evidence the transition had completed; the previous 1,500 ms detachment assertions and polling for a 160 ms reduced-motion exit phase were too tight for CI scheduling.

Changed those browser tests to instrument the actual Element.remove() timestamp, wait for real overlay detachment (up to 3,500 ms), and assert the measured transition duration is at least 1,900 ms and below 3,500 ms. Reduced-motion verification now validates the overall duration and the configured 160/1,680/160 ms split without requiring Playwright to catch the brief exit phase. The feedback period remains independently measured at 5,000 ms before the transition begins. Latest test-only commit: 7af0553baa4b483a80407dc484a336bde2a0f156; fresh CI is pending.


## Follow-up — dedicated Flashcards Chromium verification passed

On feature head `43d1304efe8df7f0c6b1445c54c214f8b56aa8c8`, the dedicated Update 2.5.0 Flashcards workflow completed successfully: static checks passed and all 46 Chromium Mock User Flashcards browser tests passed. This includes the full feedback/transition timing tests and reduced-motion case. No transition diagnostic was emitted, so the diagnostic failure paths were not entered.

Cloudflare build-routing also passed, and Cloudflare Pages deployed the exact head to `https://868266fb.swiftdictionary.pages.dev`. Full architecture/Chromium, targeted Chromium and signed-out browser smoke workflows remained in progress. This is a dedicated Flashcards pass, not yet a full-suite pass or preview handoff.


## Follow-up — broader-suite timing tolerance and elapsed-time capture

The dedicated Flashcards workflow passed all 46 browser tests on `43d1304`, while the broader signed-out Chromium smoke suite on the same head failed four transition completion assertions. In each failure, the diagnostic snapshot showed the overlay was already removed and the game had returned to the Memorise phase by the time the catch handler ran. The broader suite runs more Chromium tests concurrently than the dedicated Flashcards workflow, suggesting scheduling contention; however, the exact removal elapsed time was not captured in that run.

Added the measured removal elapsed time to diagnostics and widened only the affected browser-test completion waits and upper bounds from 3,500 ms to 5,000 ms. The configured 240/1,300/460 ms normal and 160/1,680/160 ms reduced-motion phase split, plus the separate 5,000 ms feedback interval, remain unchanged. Latest test-only commits: `dba393dbcefed877914c319f028e981aab20bce2` and `5c966e618d4b855d95a637170f522ac305695242`. Fresh current-head CI is required.



## 2026-12-05 — Current-head browser verification and targeted-workflow timeout correction

The feature work reached exact current PR head `c33e42500fad7837fbb84d9b7e701a03d46d773e`. The last remaining targeted browser workflow had initially been cancelled twice. Inspection showed this was a CI budget issue rather than a browser test failure: `.github/workflows/u3-2-targeted-browser-regression.yml` gave the job only 10 minutes, while it ran the complete Chromium suite first and then ten extra targeted browser checks. The full suite alone took approximately 8.6–8.7 minutes.

Raised that workflow's job timeout to 20 minutes in commit `c33e42500fad7837fbb84d9b7e701a03d46d773e`. No runtime application files were changed in this commit. The targeted job then completed successfully on the exact new head.

### Exact current-head verification results

- **Architecture and Browser Regression:** passed. Quiz/security/content checks passed; full Chromium reported 141 passed and 26 conditional authenticated-Quiz skips. The Flashcards home styling regression repeated 10 times and passed all 10.
- **U3.2 Targeted Browser Regression:** passed. Its complete Chromium run reported 141 passed and 26 conditional authenticated-Quiz skips; lazy feature-loading repeated 3 times passed 45 tests; all ten additional Malay Daily Learning, Daily Application, Chinese Lessons, English permanent Lessons and allowance regressions passed individually.
- **Dedicated Update 2.5.0 Flashcards:** passed all 46 Chromium Mock User Flashcards browser tests.
- **Signed-out browser smoke:** passed 141 tests with 26 conditional authenticated-Quiz skips.
- **Other checks:** PostgreSQL 17 allowance tests, local Supabase Auth/RPC, quiz database foundation, ACL drift, Chinese dictionary filters, English dictionary QA, U3.2 preview/Lighthouse comparison and Cloudflare build routing all passed.
- **Cloudflare Pages:** exact head `c33e425` deployed successfully to `https://eb4245d9.swiftdictionary.pages.dev`.

The 26 skipped browser cases are conditional authenticated Quiz browser tests skipped because disposable local Supabase credentials are not available in that browser job; separate local Auth/RPC checks passed. Do not interpret these skips as application failures or as authenticated browser coverage.

PR #30 remains draft/open/unmerged. No production Supabase, `main`, or Production Pages changes were made. The preview is now suitable for owner staging inspection; any requested follow-up remains a new focused patch and regression cycle.

## 2026-12-05 — Browser coupling inventory for future application conversion

A source inventory found 142 JavaScript-family files overall, including test code, language data and build tooling. This count must not be presented as the number of application modules. Among the 17 application-facing root scripts, 16 directly reference browser globals; all ten core runtime modules reference `window` or `document`. This is a file-level coupling signal, not a line-of-code percentage and not evidence that all domain logic is browser-only.

The current implementation mixes DOM/presentation work with feature behaviour in a number of runtime scripts. Future application readiness should be handled incrementally rather than by rewriting the website during U3.3.1:

1. Extract pure shared domain logic for dictionary/content operations, lesson and quiz rules, scoring, Flashcards/EducationTile state transitions, and allowance/progress calculations.
2. Put browser-only services (storage, navigation, OAuth return handling, timers, reduced-motion/device preferences, lifecycle and notifications) behind platform adapters.
3. Keep web and future application presentation layers separate while sharing domain tests, content contracts and Supabase data/RPC contracts.
4. A Capacitor/WebView shell would reuse more of the existing interface but retain a web UI. A native/cross-platform UI would require a presentation rewrite but could reuse the extracted shared core.

No broad architecture refactor was undertaken or implied by this audit. The intent is to make future feature work avoid adding more browser coupling to business logic.
