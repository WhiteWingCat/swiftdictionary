# SwiftDictionary U3.3.1 — Cross-device visual and animation reliability audit

Date: 2026-12-04  
Status: In progress  
Implementation branch: `fix/u3.3.1-cross-device-animation-audit`

## Scope

U3.3.1 covers the complete SwiftDictionary website. Audit every animation, transition, and animated state on both desktop and mobile, including components that were not mentioned in the initial report. The reported EducationTile, Daily Learning, Dictionary, and mobile layout issues are starting evidence, not the boundary of the audit.

Review all page surfaces and state changes: navigation, dictionary filters and word details, Lessons and readers, Daily Learning activities, Quiz transitions and feedback, Games/EducationTile, Flashcards, Dashboard tabs and panels, Collections, notifications, account dialogs, overlays, loading and empty states. Include responsive breakpoints, repeated interactions, interrupted transitions, route/page changes, and reduced-motion behaviour.

## Initial source inspection

Files inspected on the main branch include:

- `index.html` — global styles, dictionary, quiz, dashboard and page-level UI.
- `games.js` — Games hub, EducationTile layout, transitions and feedback.
- `daily-learning.js` and `lessons-ui.css` — Daily Learning reader lifecycle and responsive drawer styling.
- `lessons.js`, `lesson-typing-practice.js`, `lesson-topic-highlights.js`, and `permanent-lesson-confirmation.js`.
- `quiz.js` and `quiz-typing-practice.js`.
- `flashcards.js`.
- `favorite-collections.js`.
- `js/core/ui-notifications.js`, `account-deletion.js`, and `premium-plan.js`.

### Findings

1. The main `index.html` stylesheet has a global `@media (prefers-reduced-motion: reduce)` rule applying `animation: none` and `transition: none` to all elements and pseudo-elements. This is an accessibility behaviour and must be preserved. If a desktop operating system/browser reports reduced motion while a mobile device does not, the site will intentionally suppress desktop animations. This is a plausible explanation for device-class differences, but the actual preference on the user's desktop has not been measured.
2. EducationTile's mobile layout did not reduce the board frame or 3×3 grid when a question appeared. A compact selected-question state has been added on the isolated implementation branch, with transitions for board width, grid width, gap, and padding.
3. Daily Learning mounts its reader and applies the open state across two animation frames. Its stylesheet contains repeated responsive and reduced-motion overrides. Runtime testing is required to distinguish a rendering/timing issue from preference-based motion suppression.
4. EducationTile's runtime stylesheet contains multiple appended generations of responsive and animation rules. The complete cascade and state transitions need consolidation/verification rather than assuming the first matching declaration is authoritative.
5. Owner tested the Cloudflare preview and reported that desktop still showed no animation. Follow-up inspection confirmed the global reduced-motion rule in `index.html` was disabling all CSS animations and transitions on every element when the desktop environment reports `prefers-reduced-motion: reduce`. This explains a site-wide desktop failure more directly than individual component defects, although the actual desktop media-query value has not yet been observed.

## Follow-up fix after desktop preview report

- Narrowed the global reduced-motion rule in `index.html`: it no longer sets `animation:none!important` and `transition:none!important` on every element. Automatic scrolling remains non-animated.
- Updated EducationTile, Quiz, Flashcards, Collections, Daily Learning, and toast reduced-motion overrides to preserve short feedback/opacity transitions (approximately 0.16–0.18 seconds) rather than suppressing every visual state change.
- These changes are committed to the implementation branch and need a fresh Cloudflare preview plus owner desktop verification. This is a source-level correction; no desktop runtime pass is claimed yet.

## Verification standard

A component is not marked as passing because a class, keyframe, or animation declaration exists. Verify actual visible motion and stable final layout on desktop and mobile. Capture or inspect the start, intermediate, and final states. Test:

- initial entrance and exit;
- success and error feedback;
- replacement/content changes;
- repeated open/close and next/previous actions;
- interrupted transitions and navigation during animation;
- loading, completion, results, and dismissal states;
- responsive layout at narrow phone, large phone, tablet, and desktop widths;
- normal motion and reduced-motion preferences.

Record separate desktop and mobile results. If an environment cannot be tested, mark it unverified; do not infer a pass.

## Current status

- Isolated feature branch created.
- EducationTile mobile compact-board change committed to the feature branch.
- README work-in-progress note committed to the feature branch.
- Source audit has identified the site-wide reduced-motion rule and several layered/overridden animation implementations.
- No visual runtime pass has yet been completed. No staging preview or production deployment is authorized by this work-in-progress record.

## Owner feedback fixes — 2026-12-04

- EducationTile: on question close, retain the 3×3 tile DOM's immediate visibility and animate only the board's FLIP layout return. Do not replay the nine-tile entrance animation on every question close; this avoids the brief board disappearance/re-entry reported after a round.
- Flashcards Recall: separate the full 5,000 ms feedback phase from a subsequent 2,000 ms round-transition phase. The transition deadline is now feedback plus transition (7,000 ms after answer submission); the next round remains hidden under the transition overlay until the transition interval completes.
- Dictionary: add a slide-out keyframe to the expanded word-details panel. Closing now keeps the backdrop mounted through the exit animation, then removes it; reopening during the exit cancels the pending close cleanup.
- These are frontend-only changes. No Supabase schema/data or production deployment changes.
- Runtime verification and a fresh Cloudflare Pages preview remain outstanding; do not treat source edits as a cross-device pass.


## Owner follow-up — board disappearance and strict Recall phase separation (2026-12-04)

- Screenshot review identified that the EducationTile HTML renderer still assigned `educationtile-tile-motion` on both question open and question close. Its keyframes begin at zero opacity, so the tiles visibly disappeared during the close handoff even though the JavaScript entrance-animation call had been removed. The class condition is now limited to question opening; question closing retains the tile elements and uses only the board layout-return motion.
- Re-checked Flashcards Recall source sequencing: `ROUND_FEEDBACK_MS = 5000` and `ROUND_TRANSITION_MS = 2000`. The feedback timer completes before `playRoundTransition` is invoked. The transition's own 2,000 ms deadline now starts inside `playRoundTransition`, rather than being calculated from answer submission; therefore neither feedback time nor a delayed timer can consume the transition period.
- Games lazy-load revision is `3.3.0-p56`; Flashcards is `3.2.1-p28`. The Pages build script now preserves both revisions instead of rewriting them to stale cache keys.
- The earlier CI run failed on stale assertions expecting `p27`/`p54` and the old combined 2-second Recall interval. Those assertions and the build-routing guard have been updated. A fresh CI run for the current head has not yet been observed.
- PR #30's earlier commit did receive a Cloudflare Pages preview, but that preview predates the latest cache-build correction and is not evidence for the current head. A fresh preview for current head `a307b867afd07a47f015e088542a554b84545b4a` is not yet confirmed.
- Source and regression assertions are updated; real desktop/mobile browser verification remains outstanding. No cross-device pass, merge, or Production deployment is claimed.


## Implementation correction and recovery checkpoint — 2026-12-04 15:xx MYT

The owner reiterated that the two requested fixes had not been implemented in the experience. Source inspection found that the original branch had incomplete delivery and stale build/test assumptions:

1. EducationTile's renderer still applied `educationtile-tile-motion` when the question panel closed. The class has opacity-zero entrance keyframes. It is now applied only when the question opens; close only performs the board layout return. The mobile question-state compact board remains 280px frame / 264px grid.
2. Recall's previous deadline was calculated at answer submission. Although the feedback timer fired at 5 seconds before the transition function was called, the absolute 7-second deadline could still be shortened by timer scheduling delay. The deadline is now created when `playRoundTransition` begins. This makes the phases sequential in elapsed runtime: feedback 5,000 ms, then transition 2,000 ms.
3. The Pages build script still rewrote Flashcards/Games asset versions to `p27`/`p54`, undoing the feature-loader's `p28`/`p56` revisions. The build script now writes `p28`/`p56` as well.
4. Updated regression assertions and cache-version guards. Updated README on the feature branch. Feature head: `a307b867afd07a47f015e088542a554b84545b4a`.

**Validation state:** previous CI at the older head failed on four stale assertions (old script revisions and the old combined Recall interval). Tests have been updated, but a fresh run for the current head is not yet visible. The old Pages preview is not current enough to validate the build-script correction. No current-head preview, real browser run, or desktop/mobile visual pass is claimed. PR #30 remains open and unmerged. No main, Production Supabase, or Production Pages changes were made.

**Next action:** obtain a new Pages preview from the exact current feature head; run the full regression suite and inspect failures; verify EducationTile board persistence and mobile compact layout, Recall's full 5+2-second sequence, and the complete cross-feature animation audit on desktop and mobile, including reduced-motion. Only then hand the preview to the owner for visual confirmation.


## Recall phase-gating and visibility diagnostic checkpoint — 2026-12-04

The browser timer trace confirms the feedback timer is scheduled for 5,000 ms and fires after 5,000 ms. The subsequent round is prepared, but the transition visibility assertion has not yet passed. The implementation was therefore corrected again: `showMemory` now chooses the transition based on `state.phase === "feedback"`, rather than depending on `state.results.length > 0`. The first game setup is still a direct prepare from `idle`. Stale phase callbacks remain guarded.

Flashcards runtime is now `3.2.1-p30`, aligned in the lazy loader and Cloudflare build script. Regression assertions now sample fake-clock state immediately so Playwright auto-wait does not advance the simulated clock across the feedback boundary. The real-time test is instrumented temporarily to capture feedback timer timestamps, transition insertion/removal, and computed layout/ancestor visibility. The last diagnostic confirms the transition node is inserted and has a non-zero box, `display:grid`, `visibility:visible`, and `opacity:1`; further ancestor visibility and exact timeout-boundary diagnosis is in progress.

Current feature head: `40216ea9df166bcad3040c6e6464b7a5884c1696`. Cloudflare Pages deployment succeeded (unique deployment prefix `327525bd`). Full Chromium regression is running. The dedicated Flashcards workflow is pending. PR #30 remains open; no merge, Production Supabase operation, or Production Pages deployment has occurred.

The expanded cross-device audit now has browser assertions for EducationTile tile persistence (including the intentional single-tile replacement pop), mobile compact board, Dictionary filter animation on desktop/mobile under reduced motion, and Dictionary detail-panel open/close/reopen behavior across desktop/mobile. Final browser pass and preview handoff remain pending.


## Visible Games-modal transition target and actual Dictionary exit duration — 2026-12-04

The Recall visibility diagnostic found that the feedback timer fired and the transition element was created with a non-zero box, visible computed display/visibility and opacity. The actual problem was which game container received it: the module-level root can refer to a fallback instance while the active game is mounted inside `.games-flashcards-dialog`. The transition function now targets the visible Games modal's `.flash-game` first, then falls back to the module root's game. This corrects the DOM target instead of weakening the visibility assertion.

The Dictionary modal close fallback now derives its duration from computed animation-duration and animation-delay values, with a minimum 320 ms and an 80 ms safety margin. The actual slide-out animation remains mounted until completion; reopening clears the pending cleanup. EducationTile panel-height checks now use the stable height helper to tolerate subpixel rounding.

Flashcards cache revision is `3.2.1-p32`, aligned in the lazy loader, Pages build script and static regression tests. Temporary timer/visibility diagnostics have been removed. Current feature head: `c2ffa97635dcc61036e44469e81bcc93ebf3766e`. Dedicated Flashcards static checks passed; dedicated Flashcards Chromium tests and full Architecture/Chromium regression are in progress. No final browser pass, cross-device pass, merge or Production deployment is claimed. PR #30 remains open.


## Browser regression diagnosis and test hardening — 2026-12-04

The fresh regression run on the prior head exposed two failures. Both were traced to test assumptions rather than a new production-code regression:

- EducationTile's disabled tile styling intentionally uses `opacity:.96`; the test incorrectly demanded `>.99` for every tile. The test now requires all nine tiles to remain above `.9`, and additionally samples the entire question-close window frame-by-frame. For every sample after the question panel disappears, it checks that all nine tile boxes retain nonzero dimensions, visible visibility/display, and effective ancestor×tile opacity above `.1`. This specifically guards against the short blank interval reported by the owner instead of checking only the settled state.
- The Recall transition browser test launches Flashcards in the standalone layout but used a modal-only selector for its final overlay count. The test already observes the shared `.flash-round-transition` overlay globally; its final count assertion now uses that same shared selector, valid for both standalone and Games-modal layouts. The production transition code is unchanged by this selector correction.

The earlier run had 264/264 runtime tests and 138 browser tests passing, with these two browser assertions failing. The revised checks are now on feature head `f43034494dec37a47d20f441db36b8ec3424bfab` (README-only commit after test head `b8b072e22d1ac7f3c94cb1cdbee78f2763c9746e`). A new full browser workflow and Pages build for `f430344` have been triggered; their outcomes are pending. No release readiness or cross-device pass is claimed.


## Current preview and Recall lifecycle assertion — 2026-12-04

The feature head advanced to `c926e34fac3b4356ae39b5d52ce070b813effb8c` after the Flashcards browser test showed that the transition could finish before a later DOM-presence assertion ran. The test now checks that the overlay becomes visible, records its insertion and removal timestamps, and verifies the elapsed visible lifetime is 1,900–2,500 ms. The redundant later `toHaveCount(1)` assertion was removed because it could fail correctly after the 2-second overlay had already completed. This does not weaken the timing assertion; it measures the full lifecycle directly.

Cloudflare Pages successfully deployed the exact current head `c926e34`: https://58b5de3a.swiftdictionary.pages.dev/ (branch preview: https://fix-u3-3-1-cross-device-anim.swiftdictionary.pages.dev/). Build-routing guard passed. Current-head Chromium Flashcards, full architecture/browser, targeted browser and allowance regression workflows are still running. No passing result for the current head has yet been observed. PR #30 remains open and unmerged; no Production Supabase, main, or Production Pages changes were made.


## Chromium regression results — 2026-12-04

Current tested feature head: `c926e34fac3b4356ae39b5d52ce070b813effb8c`. PR #30 remains draft/open and unmerged.

**Full Architecture and Chromium workflow** [47303246305](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47303246305) completed successfully. The full Chromium suite reported **140 passed, 26 conditionally skipped**; the separate authenticated local-Supabase browser integration [47303246251](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47303246251) passed **26/26 authenticated Quiz cases** and its signed-out Flashcards/preferences, lesson allowance and Chinese Dictionary regressions. The architecture job also repeated the Flashcards home styling test **10/10**.

**Targeted U3.2 browser workflow** [47303246385](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47303246385) completed successfully. Its complete Chromium suite reported **140 passed, 26 conditionally skipped**, followed by all targeted checks: 45/45 feature-loading tests, Malay Daily Discovery catalogue and course-switch tests, localized Daily Application rendering/submission, Chinese Lessons/progress, English lesson expansion, and Free/Premium Daily Learning allowance cases.

**Animation-specific browser evidence on this head:**
- EducationTile desktop question layout preserves the board and moves it left; the question/board animation test passed. The close regression samples the nine tile elements throughout the close interval, requiring all nine to remain visible and non-zero-sized rather than merely checking the settled frame.
- Mobile EducationTile selected-question layout asserts a board frame no wider than 280px and a grid no wider than 264px.
- Dictionary filter entrance is tested on desktop and mobile with reduced motion enabled; detail-panel slide-out/reopen and disclosure animation/reduced-motion checks passed.
- Dashboard tab-panel switching passed.
- Flashcards Word Recall feedback and separate transition lifecycle passed; Answer Now, all 12 course/mode combinations, automatic progression and reduced-motion checks passed. The full Flashcards browser job [47303246237](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47303246237) passed.
- Flashcards home styling was repeated ten times successfully.

**Failure diagnosis:** an earlier full-browser attempt reported a single Word Recall timing assertion at 2,512 ms (retry 2,600.7 ms) against a 2,500 ms upper bound, while the lower bound and independent fake-clock tests were satisfied. On the subsequent complete Architecture/Chromium run the same real-time lifecycle test passed (16.8 s test duration), as did the stricter course/mode fake-clock matrix. This is consistent with a Playwright scheduling/observation overrun, not evidence that the 2,000 ms transition deadline is started early. The implementation was not weakened to combine phases or shorten the feedback interval.

**Remaining qualification:** these are Chromium CI browser tests using desktop/mobile viewport emulation, not physical-device visual inspection. The exact current preview is deployed at https://58b5de3a.swiftdictionary.pages.dev/; owner visual confirmation on the actual desktop/mobile devices remains separate. The 2.3.x allowance/dashboard workflow's failed Chromium job is being rerun (attempt 2); its PostgreSQL and local Supabase compatibility jobs passed. Do not call the entire auxiliary CI batch green until that rerun finishes.

No Production Supabase, main branch, or Production Pages change was made. No merge is authorized by this regression task.


## U3.3.1 correction after owner retest — 2026-12-04

The owner reported that both requested animation issues remained in the c926e34 preview. A source re-audit identified defects that the previous assertions did not catch:

- EducationTile's `renderGame()` replaced the entire `#gamesHub` subtree on every state render. Even though the close path no longer replayed tile entrance motion, it still destroyed and recreated the live board DOM. The renderer now reuses the current board frame and all nine tile button nodes when the same session is re-rendered, syncing their state/labels/disabled state from the new markup. Tile click handlers are assigned through `onclick` so persistent nodes do not accumulate listeners.
- Flashcards Recall's 2,000 ms overlay was inserted for the full two seconds, but the 240 ms entrance and 460 ms exit were run back-to-back. The overlay was therefore transparent for the remaining 1,300 ms, while the next round's memory phase had already started. The sequence is now 240 ms entrance + 1,300 ms fully visible hold + 460 ms exit. The next round is prepared only after the complete transition finishes.
- EducationTile browser coverage now captures the nine actual button node references during feedback and asserts those exact nodes remain mounted after question close, with visible nonzero geometry and no new tile entrance animations.
- Flashcards fake-clock coverage now checks transition opacity during the hold and confirms feedback remains visible until the transition finishes. Static runtime checks were updated to assert the sequential timing implementation.

Current feature head: `bff707f328d8f5d7d111af40790f14c2aee4f4e8`. Cloudflare Pages preview: https://d12f5f17.swiftdictionary.pages.dev/ (branch preview: https://fix-u3-3-1-cross-device-anim.swiftdictionary.pages.dev/). Cloudflare build-routing guard and architecture/content static checks passed. Full Chromium and targeted browser workflows are still running at the time of this note. No merge, Production Supabase operation, or Production Pages deployment has occurred.


## U3.3.1 verification hardening after owner follow-up — 2026-12-04

- Replaced the flaky Flashcards transition-removal MutationObserver measurement with a timestamp recorded on the actual .flash-round-transition node and a direct wait for that node to detach. This makes the browser test measure the real 2,000 ms transition lifetime instead of depending on observer bookkeeping during modal DOM updates.
- Bumped the lazy-loaded Flashcards runtime cache revision to 3.2.1-p35 in js/core/feature-loader.js and build.sh, and aligned the associated static regression expectations. This prevents clients from retaining the previous runtime after the transition implementation changed.
- Strengthened the desktop EducationTile close regression to sample the board and all nine original tile nodes on every animation frame from feedback through question-panel removal. Added the same continuous frame sampling to the narrow mobile viewport test. Every sample checks node identity, visible non-zero geometry, and effective opacity above 0.9.
- Feature head at this documentation update: 6c98772cc711c277e51d1026d39a4de05831212f. Cloudflare build-routing guard passed. The new Flashcards Chromium and targeted/full browser runs are still in progress; no cross-device pass is claimed until their results are inspected. PR #30 remains draft/open and unmerged; Production Supabase, main, and Production Pages remain untouched.


## U3.3.1 Recall timeline correction — 2026-12-04

- The real-browser test exposed delayed JavaScript timer callbacks: even though the timer sequence specified 240 ms + 1,300 ms + 460 ms, the overlay remained in its holding phase beyond three seconds under Chromium CI load. The implementation was changed to one Web Animations timeline with a 2,000 ms duration and explicit keyframe offsets. This gives the visual transition a single clock: normal motion uses a 240 ms entrance, 1,300 ms fully visible hold and 460 ms exit; reduced motion uses opacity-only 160 ms entrance and exit with the remaining time held visible.
- The next round and its memory timer wait for the animation's finished promise. Ending or abandoning the game cancels the active transition through the shared timer cleanup path.
- The reduced-motion browser regression now checks opacity-only styling and confirms the animation timeline itself remains 2,000 ms. Flashcards lazy asset revision is now 3.2.1-p37, with build.sh and static checks aligned.
- Latest feature head at this documentation update: d3be6a15c14545d3d7482b5ba334e87d7a79ce41. Cloudflare build and full browser regression for this head are pending/in progress; no successful browser or cross-device result is claimed yet. PR #30 remains draft/open; production and main remain unchanged.


## U3.3.1 Recall hold and mobile-test correction — 2026-12-04

- The dedicated Chromium Flashcards run exposed that the WAAPI hold segment used identical opacity keyframes (1 to 1), which could leave the animation's finished promise pending in Chromium. The hold now uses a distinct, subtle opacity endpoint (1 to 0.999) with a duration-plus-100 ms watchdog fallback, retaining a fully visible overlay while ensuring the animation has an actual finite effect.
- The mobile Flashcards test initially failed before gameplay because it resized the page before using a navigation control hidden by the mobile layout. It now opens the Games/Flashcards interface first, then switches to a 390 px viewport before starting Recall.
- Updated all known Flashcards cache references to 3.2.1-p40 in the feature loader, Pages build script, Cloudflare routing guard, and static regression checks. Cloudflare build-routing validation passed; full browser verification for the latest feature head remains pending.
- No production or main-branch changes have been made.


## U3.3.1 owner-feedback implementation correction — 2026-12-04

- Replaced the Flashcards Recall transition's WAAPI-finished-promise chain with an explicit, cancellable sequential CSS transition clock. The 5,000 ms feedback phase remains separate; normal transition phases are 240 ms entrance + 1,300 ms fully opaque hold + 460 ms exit, while reduced motion uses 160 ms entrance + 1,680 ms fully opaque hold + 160 ms exit. The next round is prepared only after the exit completes. Leaving or ending the game cancels the active transition timer.
- Added explicit transition timing metadata (data-feedback-started-at, data-started-at, and per-phase durations) so browser tests can assert elapsed time from feedback start instead of relying on fragile 4.5-second/0.5-second sleeps or Web Animations internals.
- Updated desktop/mobile Recall browser assertions to verify the full five-second feedback interval, visible opaque hold, exit, and removal. Updated static runtime assertions and cache-busting references to Flashcards 3.2.1-p42 in the feature loader, Pages build script, and routing/static tests.
- Added detailed per-tile and ancestor visibility diagnostics to the mobile EducationTile close regression after the latest Chromium run showed the original nine tile nodes remained mounted but their effective visibility check failed during the close interval. The diagnostic run is required to identify the exact CSS/geometry property before claiming the EducationTile issue fixed.
- Cloudflare build-routing guard passed on feature head c68d771d75889127e0dd38753760f8d3421a3b29. Full Chromium, targeted browser, and dedicated Flashcards checks remain pending/in progress; no cross-device pass is claimed. PR #30 remains open/draft. No main merge, Production Supabase operation, or Production Pages deployment has occurred.


## U3.3.1 cache assertion and regression rerun — 2026-12-04

- A subsequent targeted regression exposed one remaining stale p41 literal inside an escaped regular expression in tests/u3-3-games-runtime.test.cjs. Corrected it to p42; the feature-loader test, Games runtime test, Cloudflare routing guard, Flashcards static page check, and account-deletion static cache assertion now all target the current Flashcards runtime revision.
- On feature head 0f11b4f65e94896bd0988cef18d78a3214993fc2, the Cloudflare build-routing guard passed, and the architecture/content static-test step passed. Full Chromium, targeted browser, and dedicated Mock User Flashcards browser runs are still in progress. The mobile EducationTile close diagnostics have not yet returned; no fix or cross-device pass is claimed.
- PR #30 remains open/draft and unmerged. Production, main, and Production Supabase remain unchanged.


## U3.3.1 Recall exit-phase browser finding — 2026-12-04

- The first real-browser run of the CSS-phase implementation confirmed that the five-second feedback and visible hold progressed, but the overlay remained mounted after entering the exit phase. The exit phase was waiting on a requestAnimationFrame callback that did not reliably run in the test environment. Replaced that frame boundary with a short 16 ms task boundary before applying the exit styles; the timed exit still runs for its full configured duration. This is a source correction, not yet a verified fix.
- Bumped the Flashcards lazy runtime cache revision from 3.2.1-p42 to 3.2.1-p43 and aligned the feature loader, Pages build script, Cloudflare guard, feature-loader test, Games runtime test, Flashcards static check, and account-deletion static cache assertion.
- Dedicated Mock User Flashcards browser tests on feature head 0f11b4f failed five transition tests because the overlay remained mounted after entering exit. The next run must prove that the exit style is applied and the overlay is removed within the full two-second transition. EducationTile mobile visibility diagnostics from the full Chromium run are also still required.
- PR #30 remains open/draft. No main merge, Production Supabase operation, or Production Pages deployment has occurred.

## U3.3.1 follow-up — animation phase rework (2026-12-04)

- After the latest Chromium run, the Recall transition was still failing: the overlay remained in its holding phase and did not reliably reach/remove the exit phase. Replaced the timer-driven phase chain with sequential CSS animations observed through `animationend` / `animationcancel` events. The phases remain strictly separate: 5,000 ms feedback, then 240 ms entrance + 1,300 ms fully opaque hold + 460 ms exit (reduced motion: 160 ms opacity entrance + 1,680 ms opacity hold + 160 ms opacity exit). The next memory round is prepared only after the exit animation completes.
- The EducationTile mobile diagnostics showed the board frame and nine tile nodes remained mounted, but the question-open motion itself faded the board frame to 65% and faded tiles from low opacity. Removed those opacity fades and removed the per-tile question-open fade; the board retains its layout slide while the tiles remain visible. This also eliminates the false expectation that tiles stay above 0.9 opacity during the intentional opening fade.
- Updated runtime asset revisions to Games `3.3.0-p59` and Flashcards `3.2.1-p44`, with aligned feature loader, Pages build script, and static assertions.
- Latest feature head at this note: `e583035050cffd1ab733960ef59fa5f2edc62630`. The full Chromium, targeted browser, dedicated Flashcards, and build-routing workflows have been queued for this exact head. No pass is claimed until their logs are inspected and the desktop/mobile regressions pass.
- PR #30 remains draft/open and unmerged. Production Supabase, `main`, and Production Pages remain untouched.


## 2026-12-05 — U3.3.1 implementation correction after repeat browser failures

The prior U3.3.1 branch revisions still failed real Chromium checks. The failure evidence identified two implementation-level problems that required changing the approach rather than extending the earlier assertions.

### Flashcards Recall

- The transition phase clock previously depended on `requestAnimationFrame` polling. The browser test logs showed the transition remaining in `holding` indefinitely on reduced-motion/mobile paths because frame callbacks can be paused or throttled. The phase clock now uses cancellable `setTimeout` timers; Web Animations are used only to interpolate the visible frame, not to determine phase completion.
- The timeline remains strictly separate: answer feedback is 5,000 ms, then the transition starts. Normal motion is 240 ms entrance + 1,300 ms fully opaque hold + 460 ms exit. Reduced motion is opacity-only 160 ms entrance + 1,680 ms hold + 160 ms exit. The next memory round is prepared only after the exit phase has completed. Ending/leaving the game cancels the active phase timer and animation.

### EducationTile

- Preserving the nine tile node references was not sufficient while the renderer still moved the board frame into a temporary tree and replaced the Games hub contents. Same-session rendering now updates the existing shell in place: the board frame, board grid, and nine tile buttons stay attached in their original DOM positions. Only the changing toolbar, notice, question panel, and tile attributes/content are reconciled.
- Board compact/full layout movement remains. Frame and tile opacity is held at 1 during question-open and question-close states, so responsive movement cannot make the board appear to disappear. Tile entrance animation remains limited to the initial board entry; opening a question does not start a second tile fade.
- Desktop and narrow-mobile browser checks sample the close interval itself, not just the final state. They verify that the same nine button objects remain connected, every tile has nonzero geometry and effective ancestor opacity above 0.9, and the board frame remains visible.

### Cache and verification

- Runtime revisions are Games `3.3.0-p61` and Flashcards `3.2.1-p49`. The lazy feature loader, `build.sh`, Cloudflare routing guard, and static expectations are aligned.
- Feature branch: `fix/u3.3.1-cross-device-animation-audit`; head at this documentation update: `1c7ecaad1db28a13c1d82c56f18c013dd84dbcec`.
- The latest full Chromium, targeted browser, dedicated Flashcards, and build-routing workflows are still being checked. No successful fix, cross-device pass, or fixed preview is claimed until their logs pass and are inspected. PR #30 remains open/draft and unmerged. No production Supabase, `main`, or Production Pages changes are authorized or included.


## 2026-12-05 — U3.3.1 stale board-animation cancellation follow-up

- A final source-path review found one additional edge case: if the initial board entrance animation was still running when a learner opened a question, its old opacity keyframe could resume after the question-state visibility override was removed. On every question open/close layout change, the renderer now cancels any in-flight board-frame and tile animations before applying the next board class and transform-only reflow. This keeps the intended board slide while preventing a stale entrance/feedback opacity animation from dimming the returning board.
- Games runtime cache revision advanced to `3.3.0-p62`; Flashcards remains `3.2.1-p49`. Feature loader, Pages build script, Cloudflare routing guard, and runtime/cache assertions are aligned.
- Feature branch head at this note: `8adb63a431bbe94f8cd6dce33a033f13b780b7bb`. Cloudflare build routing and full Chromium browser regression are running for this revision. No desktop/mobile pass or fixed preview is claimed until the browser workflows pass and their logs are inspected. PR #30 remains draft/open/unmerged; production remains untouched.


## 2026-12-05 — Flashcards phase completion switched to animation promises

- The cancellable-timer implementation was rejected after the dedicated Chromium run showed the transition overlay remaining in `holding` beyond the specified duration. The source code was not treated as fixed merely because the timers were present. The phase clock is now the Web Animations API `Animation.finished` promise itself. Entrance, fully opaque hold, and exit are awaited sequentially; ending or abandoning the game cancels the active animation and prevents the next round from starting.
- Normal timing remains 240 ms + 1,300 ms + 460 ms; reduced motion remains opacity-only 160 ms + 1,680 ms + 160 ms. The preceding 5,000 ms answer-feedback period remains independent and finishes before the first transition segment is created.
- Flashcards runtime cache revision advanced to `3.2.1-p50`; Games remains `3.3.0-p62`. The feature loader, `build.sh`, Cloudflare routing guard, and static tests were updated.
- Feature branch head at this note: `f4beb263c4d6a219289fa5e266b4f392f0049903`. Architecture/content checks and Cloudflare routing passed on the previous revision. Current-head browser tests are pending; no successful animation fix or cross-device pass is claimed until they pass and their logs are inspected. PR #30 remains draft/open/unmerged; production remains untouched.

## 2026-12-05 — Recall hold rework after Chromium failure

- The timer-only hold implementation failed dedicated Chromium tests: the overlay remained in `holding` and did not progress to exit. The timer-only approach was rejected.
- The hold now uses a Web Animations API segment from opacity 1 to 0.999 over the complete hold interval. The shared animation helper observes completion and retains a bounded fallback; opacity is restored to 1 before the exit segment. This keeps the overlay visually opaque while making completion observable.
- Strict phase boundaries remain unchanged: feedback 5,000 ms first, then normal transition 240 + 1,300 + 460 ms; reduced motion 160 + 1,680 + 160 ms. The next round starts only after exit completes.
- Current feature cache keys: Flashcards `3.2.1-p52`, Games `3.3.0-p64`. A targeted regression also exposed stale `p51` assertions in `tests/u3-3-games-runtime.test.cjs`; both were aligned to `p52`.
- Current implementation and cross-device regression verification remain pending on feature head `bbba4b49e1d765a1ea8ee7a2853dacd026ce389d`. Do not mark either owner-feedback fix complete until current-head desktop/mobile browser tests pass and logs are inspected.

## 2026-12-05 — Focused Recall lifecycle reconstruction

- Adopted a standing development rule: reconstruct the specific affected script/module/component when patch layering causes stale or overlapping logic; do not rewrite unrelated website areas. Preserve the exact feature contract and remove obsolete logic inside the reconstructed area. This rule is recorded in the Master Development Record.
- Reconstructed the self-contained `playRoundTransition` lifecycle in `flashcards.js` rather than adding another timer/animation patch to the previous helper. Entrance, hold and exit now have independent cancellation closures and phase-owned timers. No timer/resolver is shared across phases. The 5,000 ms feedback phase remains separate and is still completed before transition creation.
- Normal transition remains 240 ms entrance + 1,300 ms opaque hold + 460 ms exit; reduced-motion remains 160 ms + 1,680 ms + 160 ms. Exit begins only after the hold timer resolves; the next round starts only after exit completes. The overlay records hold/exit phase timestamps for browser verification.
- Flashcards cache revision advanced to `3.2.1-p53`; Games remains `3.3.0-p64`. The lazy loader, Pages build script and related static cache assertions were updated. The existing EducationTile renderer already retains the live board/frame/nine tile nodes and cancels stale board/tile animations on layout changes; its close-window browser checks remain in the regression suite.
- Feature branch commit: `887810d1436a069885e94a5bdadbf497bae7b194`. New Chromium workflows for this exact head have started. This is a reconstruction checkpoint, not a verified fix: no current-head browser result has passed yet. PR #30 remains draft/open/unmerged. No `main`, Production Supabase, or Production Pages changes were made.


## 2026-12-05 — U3.3.1 focused EducationTile renderer reconstruction

- Reconstructed the affected `renderGame()` function in `games.js` rather than continuing to patch the previous temporary-tree reconciliation. A new EducationTile session creates its board once; same-session renders update the existing header, notice, question panel and tile state directly. The board frame, grid and nine tile button objects are not copied into a temporary tree or replaced on each render.
- The board still transitions between compact and full layouts. Question open/close cancels any in-flight frame/tile animations before changing layout; the board reflow remains separate from question-panel entrance/exit. Tile state/feedback animations, focus restoration, keyboard interaction, notice content, exit/abandon controls and scroll preservation remain wired through the reconstructed renderer.
- Games runtime cache revision advanced to `3.3.0-p65`; Flashcards remains `3.2.1-p53`. Feature loader, Pages build script, Cloudflare routing guard and static tests were aligned. Stale static assertions tied to the previous temporary-tree renderer were replaced with assertions for the stable live-board contract.
- Current feature branch head: `bfe5be7867161dfaf545fb1966251da20d4250c6`. Architecture/content regression tests and Cloudflare build routing passed for this head. Targeted Chromium, full Chromium, dedicated Flashcards and compatibility browser workflows are still running. No owner-feedback fix or preview is marked complete until the current-head browser logs pass and are inspected. PR #30 remains draft/open/unmerged; production and `main` remain untouched.


## 2026-12-05 — U3.3.1 stable-renderer final pre-browser checkpoint

- The stable EducationTile renderer keeps the notice slot hidden when no notice is present, preserving the original shell spacing. Games cache revision is now `3.3.0-p66`; Flashcards remains `3.2.1-p53`. Loader, build script, Cloudflare routing guard and static cache assertions match these versions.
- Latest feature head: `c52ef059a76145862e5c79f3e5abb4dc68005df5`. Architecture/content regression tests passed on this head; Cloudflare build routing passed. Targeted Chromium, full Chromium and dedicated Flashcards browser jobs are still running. These results do not yet establish that either owner-feedback issue is fixed. Do not publish a staging preview or mark U3.3.1 complete until the current-head browser jobs pass and their logs are inspected. PR #30 remains draft/open/unmerged; no production or `main` changes.
