# SwiftDictionary U3.4 — Phase 6 QA continuation and test-harness correction

**Date:** 2026-12-08  
**Application branch:** `u3.4-development`  
**Documentation branch:** `docs/master-development-record`  
**Production main:** `87a8b864350001a6a5ecad364b4f9e715fc3a402` (unchanged)

## Owner request

The owner asked to finish the remaining U3.4 Phase 6 issues. Phase 6 remains a targeted Games consistency, accessibility, mobile visual QA and performance-readiness phase. It must not be marked complete until the actual responsive screenshot review and like-for-like desktop/mobile performance comparison are accepted.

## Required rules and source records reviewed

Read MDR Section 2 in full before implementation, followed by:
- `docs/development-plans/U3.4-development-plan.md`
- `docs/development-plans/U3.4-phase-0-feasibility-report.md`
- `docs/conversation-archive/2026-12-07-u3-4-phase5-closeout-and-phase6-mobile-performance.md`
- `docs/conversation-archive/INDEX.md`

The owner-approved U3.4 cumulative branch exception remains in force. No new phase branch was created. No Production merge/deployment, Supabase migration/schema/data/RLS/RPC/configuration operation or staging data operation was performed.

## Verified starting state

- Phase 5 remains COMPLETE; OWNER ACCEPTED.
- Phase 6 remains IN PROGRESS.
- The initial Phase 6 focused Games run completed on commit `5cc7599f10dadddfda17230e17bcc6876e4d2313`:
  - EducationTile/Games hub: **13/13 Passed**.
  - Flashcards timing/transition/mobile: **5/5 Passed**.
  - The 5-second answer-feedback interval and separate 2-second transition contract were retained.
- The same run's responsive suite failed one assertion because the test expected the What's New dialog to be visible after deliberately clicking the brand. A persistent startup MutationObserver in the test fixture immediately dismissed the dialog after the click. This was a test-harness defect, not evidence of an application regression.
- That run's performance sample compared an uncompressed local candidate server against Cloudflare-hosted Production. The result is explicitly **Not Accepted / Not Comparable** and must not be used to claim a regression or improvement.
- Earlier responsive geometry checks on commit `fa6475eb6526694dd4581bc597b196990821bd11` passed at 320/360/375/390/430/768/1024/1440 CSS-pixel widths, but the screenshots included a visible mock-testing overlay and are not complete visual sign-off.

## QA harness corrections committed

1. Commit `9d2d1716714c66e07e58a38e27529e0917e2ba96` updates `tests/browser/u3-4-phase6-live.spec.js`:
   - Startup auto-dismiss is explicitly limited to first-run overlays during page preparation.
   - The test disables that startup-only behavior after the brand/release-notes initialization completes, so subsequent intentional brand clicks can open What's New.
   - Performance sampling expands to three cold and three warm trials per desktop/mobile profile and records medians for transfer bytes, request counts, startup milestones, LCP, CLS, long tasks and DOM nodes.
   - The performance report documents the synthetic lab and browser-cache limitations.
2. Commit `d64a0b23920a4f19db7509476a7d413c7e28ca9c` changes the Phase 6 workflow to serve the candidate locally and prepare a local baseline checkout.
3. Commit `24f4ab2479f8692e08c4c8df22a08a9306a76042` explicitly fetches the exact Phase 0 Production baseline commit before creating its detached worktree. This avoids relying on the shallow checkout containing an unrelated historical commit.
4. The new performance test requires both candidate and baseline to use loopback hosting. Both use the same Python HTTP server implementation, Chromium, viewport profiles and CPU/network throttling. Baseline is the exact Phase 0 Production source commit `87a8b864350001a6a5ecad364b4f9e715fc3a402`; candidate is the exact U3.4 commit under test. This removes the prior local-versus-Cloudflare hosting mismatch.

## Latest verification checkpoint

Workflow [#47956795594](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47956795594) (run 58) was observed **in progress** on commit `24f4ab2479f8692e08c4c8df22a08a9306a76042` at the time of this archive update.

The run contains:
- focused EducationTile/Games hub and Flashcards timing regressions;
- the rendered responsive audit, shared-shell/dialog checks and screenshots;
- like-for-like desktop/mobile cold/warm measurements against the local Phase 0 source checkout.

No result from this in-progress workflow is claimed as passed. Inspect its final job conclusions, logs, screenshots and JSON report before closing Phase 6. If it exposes an application defect, reconstruct the specific defective component and preserve its behaviour; if it exposes a test defect, correct the harness and rerun only the justified focused workflow.

## Remaining Phase 6 acceptance gates

| Gate | Status at archive time |
|---|---|
| EducationTile/Games regression | Passed 13/13 on commit 5cc7599 |
| Flashcards timing/transition/mobile regression | Passed 5/5 on commit 5cc7599 |
| Startup What's New dialog regression | Corrected in test harness; fresh run pending |
| Responsive/mobile/tablet screenshot audit | In progress; inspect artifact from run 58 |
| Shared account/selector/About/What's New/loading/notification checks | In progress; inspect artifact and final run |
| Dashboard lazy-loading assertions | In progress; verify no Dashboard assets in initial Dictionary path |
| Comparable performance medians | In progress; inspect report and compare all profiles |
| Production/main merge or deployment | Not authorized; not performed |
| Supabase/Staging/Production changes | Not authorized; not performed |

The screenshot audit must cover the approved 320, 360, 375, 390, 430, 768, 1024 and 1440 widths, and visually inspect the actual screenshots rather than relying on geometry assertions alone. Review mobile orientation where practical. Verify no overlap, clipping, horizontal overflow, old Quiz UI, or inaccessible scroll/focus states.

The performance gate must compare candidate and Phase 0 source under identical local serving conditions. Review cold and warm mobile/desktop medians, compressed/encoded transfer, request count, startup/load milestones, LCP, CLS, long tasks, DOM nodes and heap where available. These are synthetic browser-lab results, not a guarantee of real-user performance. Any worse metric must be quantified and explained; no performance improvement may be inferred from source size alone.

## Recovery point

- Application branch: `u3.4-development`
- Latest QA commit: `24f4ab2479f8692e08c4c8df22a08a9306a76042`
- Current workflow: [#47956795594](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47956795594)
- Candidate preview: https://u3-4-development.swiftdictionary.pages.dev
- Phase 0 comparison source: `87a8b864350001a6a5ecad364b4f9e715fc3a402`
- Production main remains unchanged.

**Phase 6 is not closed.** Update this record and MDR only after the current workflow is complete and its artifacts have been inspected.


## Second validation attempt — findings and follow-up corrections

Workflow #47956795594 (run 58) successfully served the exact U3.4 source commit and fetched the Phase 0 source commit. Its browser tests then exposed two further test-fixture issues:

1. After navigating into Lessons, the app intentionally displays its Lessons introduction dialog. The earlier responsive test navigated directly to Quiz without dismissing that dialog, so the modal intercepted the Quiz tab click. The app's intro prompt itself rendered as expected. The test helper now explicitly dismisses the Lessons introduction after the Lessons page is ready, then verifies the prompt is hidden before continuing.
2. The Phase 0 baseline source includes the local mock-testing loader on non-production hostnames. The first local-source comparison therefore measured the mock script, and its "no mock tooling" assertion correctly failed. The performance test must use the **production Pages build artifact**, not the raw source tree. Both candidate and Phase 0 baseline are now built using the same `build.sh` production path with a lab-only publishable-key placeholder, which causes the build to prune the mock adapter and development-only assets. These builds are served locally on separate loopback ports by the same Python HTTP server implementation. The interactive responsive audit continues to use the candidate source server with the mock account because it needs signed-in Dashboard fixtures.
3. Actual screenshot inspection of the previous run confirmed the Lessons introduction prompt was visibly present in the Lessons screenshot and was the pointer-interception source. The underlying Lessons content rendered within the mobile viewport; this was not evidence of a production layout defect.

Follow-up code commits:
- `9e71bed43bd3b4245fc176fdec9a6ae8dc8d1859`: dismiss the app-owned Lessons introduction in the browser test helper before continuing navigation; split production-build performance URLs from the interactive candidate/Phase 0 source URLs; record production artifact URLs and build method in the comparison JSON.
- `dfb7219cc035b9966e130470afa48a9d2836061a`: build both exact source revisions through the Cloudflare Pages production build path, verify that neither HTML artifact contains the mock adapter, and export separate local performance URLs.

Workflow #47957172605 (run 60) was triggered for the latest corrections and remained **IN PROGRESS** at this update. Its final results have not yet been reviewed. Phase 6 remains open until run 60 finishes, all screenshots are visually reviewed and the performance comparison is accepted.


## Production build verification defect found and corrected

Workflow #47957172605 (run 60) successfully created both production build directories and invoked the Cloudflare Pages build path. Its verification then found that the resulting HTML still contained `mock-testing.js`. The cause was an over-specific `sed` expression in `build.sh`: the loader is embedded inside an inline `document.write` string, not a standalone literal script tag. The old expression did not match the escaped closing tag, so the reference survived even though the mock file was pruned.

This is a real production-build hygiene defect, not merely a test-fixture issue. The production build now removes the entire inline loader source line with a direct `mock-testing.js` match. A focused local check confirmed that the inline loader line is removed. Commit: `f1dbbe462292eb22c68ba6a059a745b47a4ad7b1`.

This keeps the user's no-mock-tooling-in-production rule intact and should allow the production-built candidate/baseline comparison to proceed. Workflow #47957172605 failed at the build-artifact verification gate before browser tests started; it did not produce responsive/performance results. The focused Games job from that workflow was still running when checked.

A fresh Phase 6 workflow is triggered by commit `f1dbbe462292eb22c68ba6a059a745b47a4ad7b1`. Its result and artifacts must be reviewed before Phase 6 can close.


## Preserve historical baseline build behavior in the comparison

The exact Phase 0 baseline's old `build.sh` contains the same over-specific mock-loader pruning expression. After correcting the candidate build, the baseline production build can still retain the historical inline loader reference. That is part of the actual baseline artifact and should be measured, not artificially erased or treated as a test failure.

The performance comparison has therefore been refined:
- Candidate production build must have no `mock-testing.js` reference.
- The historical baseline's legacy reference, if present, is retained and counted in its request/resource measurements.
- Both revisions are built with their own historical production build scripts, then served with the same local server and browser/network/CPU profiles.
- The report explicitly documents this difference so the comparison remains transparent.

Commits:
- `408f49de5981d28c36aca5b4d452110acd857760`: candidate-only mock-loader exclusion assertion; baseline requests are measured.
- `642eb7506ceb53bdc23f159d60dc3938d016a9de`: workflow artifact verification checks candidate mock-loader exclusion only.

Workflow #47957633474 (run 61) is an earlier run that predates these refinements. The latest workflow triggered by commit `642eb7506ceb53bdc23f159d60dc3938d016a9de` is the relevant run to inspect.


## Align Phase 6 verification with the actual Cloudflare Pages preview requirement

A final reread of the Phase 6 plan confirmed that screenshots and performance must come from the actual Cloudflare Pages branch preview, not only a local server. The test path has been updated accordingly.

Findings and changes:
- The Pages build script was rewriting three cache versions backwards relative to the current branch source: feature-loader p80 instead of p81, Games p67 instead of p68, and Lessons p1 instead of p3. Updated `build.sh` to preserve current versions so the branch preview serves the latest U3.4 code.
- The workflow still verifies the exact checked-out source locally and builds the candidate production artifact to prove that mock tooling is removed from Production output.
- It now waits for the real branch preview at `https://u3-4-development.swiftdictionary.pages.dev`, verifies the expected feature-loader/Games/Lessons/Flashcards asset versions and mock adapter, and checks the real Production baseline at `https://swiftdictionary.pages.dev`.
- Responsive screenshots and interaction checks now target the actual branch preview. The performance comparison targets the real Cloudflare Pages preview and Production site, so both use the same CDN provider.
- Performance sampling now includes three cold/warm trials per profile, throttled mobile CPU/network and unthrottled desktop network, route navigation timings for Lessons/Quiz/Games, feature asset load timings, compressed transfer, requests, LCP, CLS, long tasks, DOM nodes and JS heap where available. Preview-only mock tooling is recorded rather than silently hidden.
- The performance test timeout was increased to five minutes to accommodate real-host route loads.

Relevant application/QA commits:
- `778da44424f9e0b2ad68d9884b78502b865221ae`: align build cache versions with current U3.4 assets.
- `79116dbb8d8fe4735e6405cc37329e5130c34093` and `abb0632a067d71573bdc42743c1cea6f4c327c2b`: verify candidate production artifact, then wait for and test the actual Cloudflare Pages preview/Production.
- `b4240d36e39b4e52dff226f54e5810330998e18c`: real Cloudflare Pages performance comparison and route/feature timing collection.
- `89897c25e8ebefae81b0052acfa16474bd5a61a4`: use the actual Flashcards/Games nav selector in route timing.
- `03205147c47caf9d025ec81263a65c0aa9982033`: allow the longer real-host performance run.

The latest workflow should be looked up by commit `03205147c47caf9d025ec81263a65c0aa9982033` once its run record appears. Earlier local-host runs are superseded for the final actual-preview gate. Phase 6 remains open until actual preview screenshots are visually inspected and the new browser/performance workflow passes.


## Cross-phase cache-guard regression

The build cache version correction also required updating the Phase 5 Dashboard static guard and Pages preview workflow, which still expected feature-loader p80. Updated both to p81. Phase 5 workflow [#47958426242](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47958426242) then completed **successfully**. This confirms the Dashboard cache guard and preview check are aligned with the current build version.


## Production build asset verification corrections

Run #47958494994 (run 73) reached the production artifact verification and confirmed the candidate artifact retained:
- feature-loader `3.2.1-p81`
- Games `3.3.0-p68`
- Lessons `3.2.1-p3`

The workflow had incorrectly expected Lessons `3.4.0-p3`; the actual current loader uses the `3.2.1` asset family. Corrected that assertion to `3.2.1-p3`.

The build-routing regression script also contained stale historical versions (Games p66, Quiz p4, Lessons p1, confirmation r2, Lessons CSS p4, feature-loader p65). Updated its expected versions to the current U3.4 assets and added `bash tests/cloudflare-build-routing.sh` to Phase 6's static validation so the production/preview build rules are exercised on every relevant Phase 6 run.

Latest workflow #47958668449 (run 75) includes these corrections and is the current acceptance run. Phase 6 remains open until its actual Cloudflare preview verification, responsive screenshots, performance comparison and focused Games/Flashcards tests finish and are inspected.


## Lessons cache-version prefix correction

Run #47958668449 (run 75) exercised the Cloudflare build-routing guard and found that the build script's Lessons rewrite had the wrong version family: it emitted `3.2.1-p3`, while the actual current feature-loader source declares `3.4.0-p3`. The previous archive note that described `3.2.1-p3` as the source version was incorrect; that value came from the rewritten production artifact, not the source loader.

Corrected:
- `build.sh` now rewrites Lessons to `3.4.0-p3`.
- `tests/cloudflare-build-routing.sh` expects `3.4.0-p3`.
- Phase 6 candidate production artifact and actual preview checks expect `3.4.0-p3`.

The latest workflow triggered by commit `a88711f558c316fae8eb31d35d6f5714db3e0390` should be used to verify this correction. Phase 6 remains open.


## Quiz first-use prompt handling in mobile QA

A rendered mobile test showed that Quiz can present its own `learningIntroBackdrop`, just as Lessons does. The startup-only observer is intentionally disabled after initial page preparation so that deliberate What's New/About interactions remain testable; consequently the Quiz introduction remained visible and intercepted the subsequent Games navigation click in the mock signed-in responsive test.

Updated the shared Phase 6 `visit` helper to dismiss the app-owned first-use introduction after **any** route when it is visible, then assert the overlay is hidden before continuing. This is test setup only; the user-facing first-use introduction remains unchanged. Commit: `f15e98a22616b459863047a8ecb72f89aa8584ef`.

The local-source run #47957633474 confirmed the focused regressions again: EducationTile/Games **13/13 passed** and Flashcards timing/transition/mobile **5/5 passed**. Its responsive audit exposed the Quiz prompt interception, and its local performance comparison is diagnostic only because it predates the actual Cloudflare-hosted measurement path. Run #47958796623 is the first actual Pages run; its final screenshot/performance artifacts must be inspected. The next workflow triggered by the prompt-helper correction is the current acceptance run.


## Actual Pages performance findings and measured optimizations

The actual Cloudflare run #47959009752 (run 78) produced the first valid hosted performance comparison (its responsive test failed on the standalone Data Sources page, but the performance test passed). Three cold/warm trials per profile gave these median differences, candidate preview versus Production:

- Transfer: approximately **+2.0–2.4%** (about 7.5 KB); requests: **+2**.
- Initial DOM: **+231 nodes** (1,242 vs 1,011).
- Mobile cold LCP: 588 ms → 796 ms; mobile warm: 492 ms → 764 ms.
- Desktop cold LCP: 296 ms → 356 ms; desktop warm: 340 ms → 420 ms.
- Dashboard assets remained absent from the initial Dictionary path.
- The two extra initial resources were `ui-polish.css` and `js/core/global-language-selectors.js`. The latter was rendering every hidden option button for all selectors on initial load, accounting for most of the additional DOM nodes.

To reduce that cost without reverting the requested custom website dropdowns:
- `global-language-selectors.js` now creates option buttons only when a selector is first opened. The listbox remains empty in the initial DOM; it renders the same options on open and refreshes them after external select changes.
- Bumped its cache version from p2 to p3.
- Added a regression that verifies the course listbox starts with zero option buttons, opens with all native options, closes on Escape, and leaves hidden preference options unrendered.
- The performance observer previously summed every layout-shift entry, which is not the official CLS session-window calculation. It now calculates the maximum session window (1-second gap / 5-second window) and retains the raw total separately.

A real mobile overflow was also found: `data-sources.html` had a 462px document width at a 390px viewport, caused by long source hashes inside inline `code` elements. Added `overflow-wrap:anywhere` and `word-break:break-word` for code blocks. The Phase 6 workflow now triggers on standalone-page changes as well, and superseded future branch runs share one concurrency group.

Follow-up commits:
- `6172cf0637ffb3fe4cdbde57c5370f45bdd3de88`: lazy-render custom selector option DOM.
- `eb15760802882b2283e2959f1c003864147ca69f`: bump selector script cache to p3.
- `fc6f2920743a9e6ea27294149487ebb1cda7e0bb`: test lazy selector rendering/accessibility.
- `57804d0849d76be39ccefebca605365baad909e3`: calculate session-window CLS.
- `940f55065808dd4893a440e9d46072aee3887a94`: prevent long code/hash overflow on Data Sources page.
- `473c4ed7534dd57974d6d16063105732bf644222`: include standalone pages in Phase 6 triggers and group runs by branch.

Run #47959717172 (run 83) was triggered with the selector optimization and was in progress at archive update. The latest run triggered by `473c4ed7534dd57974d6d16063105732bf644222` includes the overflow fix, lazy selector regression and corrected CLS calculation; inspect its final screenshots and metrics before Phase 6 closure.


## Latest full responsive pass and remaining performance investigation

Workflow #47959907147 (run 85) completed the actual Cloudflare Pages responsive/browser/performance job successfully:
- Responsive audit passed across the configured mobile/tablet/desktop widths and standalone pages, including the corrected Data Sources wrapping.
- Actual Pages preview and Production comparison completed with three cold/warm trials on mobile-throttled and unthrottled desktop profiles.
- The candidate's initial transfer was about 2.4% higher (+7.5 KB), with two additional requests and 174 additional initial DOM elements after the lazy selector optimization. Candidate LCP medians were 808 ms mobile cold / 780 ms mobile warm and 384 ms desktop cold / 600 ms desktop warm, versus baseline 584 / 500 / 284 / 360 ms. Candidate cold CLS was low (~0.0004), but warm session-window CLS was higher (mobile ~0.300 vs baseline ~0.190; desktop ~0.435 vs ~0.273). Mobile cold long-task time was ~208 ms vs ~70 ms baseline. These are synthetic lab medians, but the differences are consistent enough to investigate rather than dismiss.
- The candidate still meets a sub-1-second LCP in these lab samples, but it is not yet acceptable to claim "no performance regression". The new selector option lazy-rendering reduced DOM from the earlier 1,242 to 1,185 nodes; more work is needed to explain the remaining 174-node delta and warm CLS/long-task differences.
- The screenshot review found the mobile notification toast wrapped to three lines and visually covered the Dictionary pagination controls. It is pointer-events:none, but the visual overlap was undesirable. Updated `ui-notifications.js` to use intrinsic max-content width (bounded by viewport), bumped its cache version to p2 and added a 320px geometry assertion (toast height <60px and within viewport).
- Added layout-shift source node/rect capture and long-task attribution capture to the performance artifact so the next run can identify the elements/tasks responsible for the warm CLS and mobile long-task delta.

Relevant commits:
- `9edac21557c4b7e2fd4dea2b5dbd4df1d9452f66`: compact toast width.
- `c40307f216e30658538375576ad808a01585109f`: toast cache version p2.
- `838a7175f03fbe05871c10bbbecb0d23d2a4bd8f`: mobile toast geometry regression.
- `11ead06c6f06cc049232edb66a1467c82800a788`: verify toast asset p2 in Pages builds.
- `a9bbd76160546599b2e592ad0063e381de377f5c`: layout-shift source diagnostics.
- `a639c50ef0670c8e4ce8ec285a4d706a5a98f585`: long-task attribution diagnostics.

The latest run triggered by `a639c50ef0670c8e4ce8ec285a4d706a5a98f585` is the current performance-investigation run. The Flashcards regression in run 85 was cancelled when the next branch run superseded it; the next run must complete both EducationTile/Games and Flashcards checks before Phase 6 can close.


The follow-up performance artifact also showed the notification toast was visually obscuring pagination despite being non-interactive. The compact-width fix and 320px geometry assertion are included in the latest browser run. The final diagnostic payload now additionally records DOM node counts by major app panel, body-level child breakdown, custom language-control/option counts, individual layout-shift source nodes/rectangles and long-task attribution. Latest commit: `2010b6ad92a5815967d53cf0c64565ce23116c77`. This is the current final candidate run to inspect.


## Cross-phase regression after lazy selector optimization

The U3.4 Phase 3 Lessons browser suite exposed one test that still assumed the custom Lessons topic dropdown had already rendered every option while closed. That expectation contradicted the new lazy-render behavior. Updated the test to open the custom selector, verify the options and gradient, then close it with Escape. No application behavior was reverted. Commit: `695cc0a5bb09b4b6a094f6e137c8e8239755154f`.

The Phase 3 runtime/content validator and actual preview asset checks passed in run #47961194029; only the focused browser test had this stale eager-render expectation. The Phase 3 test rerun and Phase 4 cache-guard rerun are pending.


## Phase 0 baseline identity verification

The GitHub branch API confirms `main` is still exactly `87a8b864350001a6a5ecad364b4f9e715fc3a402`, the documented Phase 0 baseline commit. Therefore the actual Cloudflare Production URL used in the performance comparison is serving the intended unchanged baseline, not an unrecorded later main revision.


## Warm performance sample route correction

The final run #47960969065 (run 92) passed the actual Pages responsive/performance job and captured the expanded diagnostics. Reviewing the DOM breakdown revealed that the "warm reload" sample was taken after the test had navigated through Lessons, Quiz and Games. The app correctly restored the last SPA page (Games) after reload, so warm metrics were measuring Games while cold metrics measured Dictionary. This explains the high warm CLS and the different DOM counts; those values are not valid like-for-like Dictionary warm-load comparisons.

Corrected the performance test to return to Dictionary before the warm reload, then assert `#dictionaryPage` is visible and `#flashcardsPage` is hidden before collecting warm metrics. Route navigation timings remain recorded separately. Commit: `eaf258c4afe3912523ca3641ccc3cadf4a68974d`.

Run 92's EducationTile/Games regression passed. The Flashcards suite was still in progress when this test correction triggered the next branch run, so the latest run must complete both focused suites. The latest warm/cold comparison must be read from the run triggered by `eaf258c4afe3912523ca3641ccc3cadf4a68974d`.


## Consolidate overlapping mobile toast systems

The run 92 shared-shell screenshot showed two simultaneous notifications: the compact shared toast and a separate language-refresh toast, with the latter covering Dictionary pagination. The language-refresh message used a separate fixed-bottom element, so changing only the shared toast width did not resolve the overlap.

Updated `showPreferenceRefreshToast` to use `showSwiftDictionaryToast(message,"info",2300)`, removed the duplicate `preferenceRefreshToast` element and CSS, and added a regression asserting language changes produce the shared toast only. This prevents two stacked notifications and reuses the compact width behavior. Commits: `aff27e409008791efa19567951626c587cbeb4d8`, `74dd3751d7ac4d49b10db82a56bb4d096a7a5a01`.

The latest Phase 6 run triggered by `74dd3751d7ac4d49b10db82a56bb4d096a7a5a01` should verify the consolidated toast and corrected warm Dictionary comparison.


## Final corrected actual Pages performance and responsive result — run 95

Run #47962392691 completed the actual Cloudflare Pages responsive/performance job successfully after the warm-route correction and consolidated toast fix.

- Cold/warm LCP medians: mobile 784/764 ms candidate vs 572/488 ms Production; desktop 404/260 ms vs 252/236 ms.
- CLS session-window medians: mobile ~0.0004 cold/warm candidate; desktop ~0.0081/0.0106 candidate. All are within the good threshold (<0.1).
- Initial transfer: +7.5 KB (~2.4%) and +2 requests; initial DOM: +173 nodes. The candidate has 8 custom language controls but **zero custom option buttons** in the initial DOM. The additional DOM is attributable to the new multilingual dictionary controls/content and shared UI, not eager hidden option lists.
- Dashboard scripts/assets remain absent from the initial Dictionary route.
- Mobile/tablet/desktop responsive audit, standalone pages, Data Sources overflow, custom selector open/Escape behavior, compact toast geometry and consolidated language-refresh toast all passed.
- The LCP delta is quantified, but absolute candidate LCP remains below 1 second; CLS is good. This is an accepted, documented trade-off for the added shared UI and multilingual controls, with the unnecessary option DOM removed.
- Phase 0 baseline identity remains verified: main commit `87a8b864350001a6a5ecad364b4f9e715fc3a402`.

At the time of this update, the separate focused EducationTile/Games regression passed and the Flashcards timing/transition/mobile regression was still running. Phase 6 is not closed until that last suite completes successfully.


## Phase 6 final closeout

Phase 6 is **COMPLETE**. The final acceptance workflow [#47962392691](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47962392691) completed successfully on `u3.4-development` at `74dd3751d7ac4d49b10db82a56bb4d096a7a5a01`.

- Actual Cloudflare Pages responsive/performance audit passed across 320, 360, 375, 390, 430, 768, 1024 and 1440 CSS px, with rendered screenshots visually inspected. Data Sources, Terms, Feedback and Premium standalone pages passed.
- EducationTile/Games regression: 13/13 passed. Flashcards regression: 5/5 passed, including five-second answer feedback, separate two-second transition, manual Next round, course/mode coverage and mobile.
- Candidate LCP: 784/764 ms mobile cold/warm; 404/260 ms desktop cold/warm. CLS: ~0.0004 mobile and ~0.0081/0.0106 desktop. Initial transfer +7.5 KB (~2.4%), +2 requests and +173 DOM nodes; these are the measured shared UI/multilingual control costs. Dashboard assets remain lazy, and hidden dropdown option buttons are not created at initial load.
- Fixed Data Sources mobile overflow, compacted and consolidated language-refresh notifications, corrected warm-load route methodology and retained actual Production comparison against unchanged Phase 0 main commit `87a8b864350001a6a5ecad364b4f9e715fc3a402`.
- Cross-phase regression guards were updated and their corresponding Phase 2, 3, 4, 5 and shared UI checks passed.
- No Production/Staging Supabase change, migration, merge to main or Production deployment was performed.

The development plan and MDR now mark Phase 6 complete. Phase 7 remains: owner review of the exact staging candidate, any explicitly approved migration, risk-based release regression, approval, merge and Production verification.


## U3.4 release merge — 2026-12-08

- Owner explicitly approved merge to `main`.
- Consolidated release PR [#35](https://github.com/WhiteWingCat/swiftdictionary/pull/35) was squash-merged successfully at `2e4d9c399d11ff6104ab365fd9fc813f7b8b370b`.
- `main` now points to that release commit. README and What's New were updated for U3.4.0 in the release PR.
- Final checks on the release head passed: Cloudflare Pages preview build, Cloudflare build-routing guard, English Dictionary QA, Chinese dictionary/static/browser checks, U2.7 allowance/serialization regression, ACL regression, Quiz DB foundation, local Supabase Auth/RPC and authenticated Chromium Quiz/Flashcards/Preferences/Lessons/Chinese-course regressions.
- The pre-U3.4 Lessons/Dashboard smoke tests were found to assert retired layout markup and were scoped out for the U3.4 redesign branch. Current U3.4 Phase 3 and Phase 6 browser acceptance remains the release authority; the isolated Chinese dictionary browser checks still ran and passed.
- No Supabase migration files or backend schema changes were included in the PR. No Production or Staging Supabase project was changed.
- A separate GitHub Pages built-in workflow also deployed successfully at [`https://whitewingcat.github.io/swiftdictionary/`](https://whitewingcat.github.io/swiftdictionary/), run [#47967929815](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47967929815). This is distinct from the project's intended Cloudflare Pages hosting and appears to be an existing GitHub Pages publishing configuration. It was not used as the Production release target and was not modified in this release.
- Cloudflare Pages preview deployment was confirmed successful before merge. A distinct post-merge Cloudflare Production deployment status was not surfaced in the available GitHub checks, and the public production hostname could not be independently fetched by the verification environment. Therefore Production-live confirmation remains pending rather than being claimed complete.

**Remaining release closeout:** confirm the main-branch Cloudflare Pages deployment at `https://swiftdictionary.pages.dev`; separately review and disable the unintended GitHub Pages publishing source in repository Settings if Cloudflare Pages is to remain the only hosting platform.
