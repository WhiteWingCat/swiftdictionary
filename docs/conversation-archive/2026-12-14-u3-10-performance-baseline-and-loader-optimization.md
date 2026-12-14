# U3.10 Windows performance baseline and Dictionary asset-loading optimization

**Date:** 2026-12-14  
**Application branch:** `u3.10-japanese-preparation-performance`  
**Current implementation checkpoint:** focused language foundation regression passed; controlled main-vs-branch browser A/B completed.

## Corrected Production baseline

Windows GitHub Actions run [#49246157464](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49246157464) completed successfully with the corrected Playwright Chromium/Edge collector. It measured the public Production site anonymously, without signing in or loading account data.

Runner: Windows x64, Node 22.23.5, viewport 1365×900.

| Metric | Playwright Chromium | Microsoft Edge |
|---|---:|---:|
| Cold useful-control readiness | 4,993 ms | 811 ms |
| Cold navigation load event | 5,785 ms | 1,324 ms |
| Warm useful-control readiness | 220–301 ms | 229–273 ms |
| First Dictionary search interaction | 430 ms | 422 ms |
| Cold transfer bytes | 556,106 | 556,090 |
| Decoded resource bytes | 3,199,400 | 3,199,400 |
| JavaScript resources | 40 | 40 |
| Stylesheets | 2 | 2 |
| DOM elements | 1,262 | 1,262 |

Playwright Chromium's cold sample recorded approximately 1,967 ms of long-task duration, while Edge recorded none. The very large cold Playwright Chromium/Edge difference is not yet attributed to application code: these are hosted-runner measurements and browser startup/network variance needs repeated sampling. Warm reloads were much closer.

The search interaction returned three result cards for the test query `water` in both browsers. It includes Playwright automation overhead and should not be interpreted as a pure keystroke-to-paint latency.

## Largest decoded resources

The corrected resource-detail artifact identifies the main startup payload contributors:

| Resource | Decoded bytes | Cold transfer bytes |
|---|---:|---:|
| English base Dictionary | 768,339 | 159,101 |
| English expansion | 489,054 | 113,222 |
| U3.6 English Dictionary tranche 10 | 266,887 | 21,159 |
| Supabase JS client | 223,103 | 49,088 |
| U3.6 tranche 15 | 207,112 | 16,674 |
| U3.6 tranche 13 | 183,544 | 15,143 |
| U3.6 tranche 14 | 168,819 | 15,155 |
| U3.6 tranche 11 | 148,242 | 15,109 |
| U3.6 tranche 16 | 120,030 | 16,077 |
| U3.6 tranche 17 | 89,398 | 11,857 |

The app requests 40 JavaScript resources on the Dictionary landing path. The 17 English expansion tranches and other data assets are independent global assignments; the base dictionary must be available before the remaining group is merged into the content package.

## Implemented optimization

In `js/core/content-loader.js`:
- Added `loadConcurrent(sources)`, which requests a group through `Promise.all`.
- Retained `script.async = false` before insertion, preserving the browser's ordered execution queue while allowing the independent resources to download concurrently.
- English Dictionary loading keeps the base dictionary as the first dependency, then appends the independent expansion, batch, category, detail and translation resources as a concurrent group.
- The package merge still waits for the complete group. The legacy English category-filter script remains loaded after package merge because it closes over initialized shell state.
- Other language/feature paths remain sequential for now; no unverified broad loader rewrite was made.

A focused test verifies that the base loads first, the independent group is appended with `async=false`, the package is not merged before all assets finish, and the post-package category filter is loaded afterward.

## Validation evidence

- U3.10 focused language/Japanese regression run [#49247475124](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49247475124): **24 passed, 0 failed, 0 cancelled**. This includes Japanese registry inactive gate, Unicode normalization, kana/reading/romaji search, Intl.Segmenter segmentation, Japanese package translation IDs, IME composition handling, inactive content-loader rejection and concurrent Dictionary asset loading.
- U3.7 Malay content validation [#49247474971](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49247474971): passed after making the Japanese adapter conditional on registry availability and preserving the legacy three-language fallback.
- An old `tests/content-loader.test.cjs` suite was intentionally excluded from the focused U3.10 run: its expectations still reference obsolete asset versions and the pre-U3.7 loader asset list (11 stale assertions failed, while 23 other tests passed in that exploratory run). The new U3.10 concurrency test covers the current English Dictionary loading path. The stale suite remains technical debt and should be refreshed before it is used as a release gate.
- The first local branch-vs-Production run [#49247308504](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49247308504) completed, but was not an apples-to-apples comparison because the local Python server and mock mode differed from Cloudflare Production compression. It was not used to claim a performance gain.

A controlled A/B run [#49247930987](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49247930987) compared the exact main base `626328436fb761da271a4dce11d0f78a7bd4840d` with the U3.10 branch, each served locally with the same `swiftMock=1` mode and synthetic network profile (50 ms latency, 10 Mbps down, 5 Mbps up). No public preview or Supabase API calls were used.

The strongest verified result is request scheduling, not a definitive whole-page speedup:
- Main Playwright Chromium inserted the English base dictionary at about 3,307 ms, the expansion at 3,983 ms, tranche 10 at 5,302 ms and tranche 15 at 6,302 ms.
- U3.10 Playwright Chromium inserted the base at about 617 ms; expansion and its independent batch assets were inserted together around 1,333–1,336 ms. This confirms that the sequential asset-insertion waterfall was removed after the base dependency.
- Warm readiness remained similar: Playwright Chromium main 125–176 ms vs branch 177–199 ms; Edge main 147–255 ms vs branch 161–213 ms. First search interaction was 420 ms vs 415 ms in Playwright Chromium and 437 ms vs 423 ms in Edge.
- Cold whole-page timings varied in opposite directions by browser (Playwright Chromium main 3,407 ms vs branch 784 ms; Edge main 751 ms vs branch 1,231 ms). The runner/browser variance and shared external CDN conditions make these cold totals unsuitable for a general speedup claim. No overall startup improvement is claimed.
- Transfer and decoded sizes were nearly identical; branch adds only a few KB of preparation code. Both versions rendered three result cards for the test query.

The optimization is therefore validated at the network request scheduling layer, with no measured warm-search regression, but broader physical-device and installed-PWA measurements remain outstanding.
- Installed-PWA performance remains a distinct, unmeasured mode.

## Guardrails

No Supabase writes/migrations, Staging/Production changes, public preview, merge or deployment occurred. Japanese remains inactive and hidden. No third-party Japanese corpus or tokenizer dependency was added.


## Schema-v2 controlled A/B — full Dictionary readiness

Windows comparison [#49252716968](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49252716968) completed successfully. Artifact: `u3-10-windows-browser-ab-comparison` (artifact ID `16735330417`). This run used the exact main base and U3.10 branch with identical local static servers, mock mode and a 50 ms / 10 Mbps down / 5 Mbps up profile. The v2 collector waits for the base dictionary, expansion and all 17 English batches, and measures search input-to-result mutation plus two animation frames without a fixed sleep.

| Browser | Version | Search control ready | Full Dictionary ready | Result paint since navigation | Input-to-paint |
|---|---|---:|---:|---:|---:|
| Playwright Chromium | main | 3,380 ms | 7,082 ms | 498.3 ms | 173.0 ms |
| Playwright Chromium | U3.10 | 735 ms | 3,208 ms | 342.1 ms | 96.4 ms |
| Edge | main | 1,066 ms | 4,522 ms | 285.5 ms | 111.4 ms |
| Edge | U3.10 | 1,416 ms | 3,759 ms | 372.6 ms | 146.5 ms |

In this single cold sample per browser, full Dictionary readiness improved by approximately **54.7% in Playwright Chromium** and **16.9% in Edge**. This is useful evidence that the English Dictionary asset-loading waterfall is reduced, but it is not enough to claim a general startup-speedup. The actual search input-to-paint time improved in Playwright Chromium (173.0→96.4 ms) but regressed in Edge (111.4→146.5 ms). The absolute result-paint time since navigation also reflects the different control/dictionary readiness points, so it should not be confused with input latency.

Three warm reloads were collected per browser/version. Median full Dictionary readiness was 323 ms on main vs 245 ms on U3.10 in Playwright Chromium, but 196 ms on main vs 237 ms on U3.10 in Edge; warm results are therefore mixed, not a consistent cross-browser improvement.

Both versions loaded 45 resources (41 JavaScript resources and 2 stylesheets), with approximately 3.18 MB transferred and 3.34 MB decoded. CLS was 0.0094 in all four cold samples. Playwright Chromium long-task duration was 2,272 ms on main and 105 ms on U3.10; Edge recorded no long tasks in either sample. These runtime values are also sensitive to hosted-runner scheduling and should be repeated before attribution.

**Interpretation:** the strongest evidence is the measured earlier completion of the complete English Dictionary data set in both browsers under the controlled local profile. Search latency is mixed, resource bytes are essentially unchanged, and installed-PWA performance remains unmeasured. Do not describe this as a verified improvement to all startup or navigation performance, and do not generalize the synthetic runner results to the owner's physical Windows device.


## Anonymous Windows Production baseline — schema v2

Production measurement [#49253802396](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49253802396) completed successfully against `https://swiftdictionary.pages.dev/`, with no sign-in or account data. Artifact ID `16733614116`; normal browser mode, unthrottled network, a fresh context for the cold sample and three warm reloads per browser.

| Metric | Playwright Chromium | Microsoft Edge |
|---|---:|---:|
| Cold search-control readiness | 4,802 ms | 776 ms |
| Cold full Dictionary readiness | 5,796 ms | 1,580 ms |
| Warm search-control readiness | 222–283 ms | 302–403 ms |
| Warm full Dictionary readiness | 248–325 ms | 325–428 ms |
| Search input-to-paint | 180.0 ms | 80.6 ms |
| Cold transfer | 556,187 bytes | 556,741 bytes |
| Decoded resource bodies | 3,199,400 bytes | 3,200,035 bytes |
| Resources / JavaScript / stylesheets | 44 / 40 / 2 | 45 / 40 / 2 |
| CLS | 0.0119 | 0.0119 |
| Long-task duration | 1,800 ms | 50 ms |
| DOM elements | 1,262 | 1,262 |

The Playwright Chromium cold sample included a 1,683 ms long task with no script URL attribution and a long-animation-frame entry whose script attribution was empty. Edge did not show a comparable task. This reinforces the need for a separate CPU-profile diagnostic before attributing the Playwright Chromium delay to a specific application script. The largest decoded resources remained the English base Dictionary (768 KB), English expansion (489 KB), U3.6 tranche 10 (267 KB) and Supabase JS (223 KB). Warm reloads were substantially faster in both browsers.

The large cold Playwright Chromium/Edge difference is a hosted-runner result, not a claim about the owner's physical PC. This baseline is **not** an installed-PWA measurement. The installed-app path needs its own valid test and must not be inferred from these normal-browser figures.


## Schema-v2 anonymous Production baseline

Windows Production run [#49253802396](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49253802396) completed successfully. Artifact: `u3-10-windows-production-baseline` (artifact ID `16733614116`). It visited the public Production hostname without signing in or using account data.

| Browser | Search control ready | Full Dictionary ready | Search input-to-paint | Cold long-task total |
|---|---:|---:|---:|---:|
| Playwright Chromium | 4,802 ms | 5,796 ms | 180 ms | 1,800 ms |
| Edge | 776 ms | 1,580 ms | 80.6 ms | 50 ms |

- Cold resource totals were 44–45 resources, 40 JavaScript resources, 2 stylesheets, about 556 KB transferred and 3.20 MB decoded. Playwright Chromium's cold CLS was 0.0119.
- Largest decoded assets were the English base Dictionary (768 KB / 159 KB transferred), English expansion (489 KB / 113 KB transferred), U3.6 tranche 10 (267 KB / 21 KB transferred), and Supabase JS (223 KB / 49 KB transferred).
- Playwright Chromium resource timings show the Dictionary base request beginning around 4,645 ms, English expansion around 4,770 ms, tranche 10 around 5,335 ms and tranche 17 around 5,589 ms. This confirms the current Production main branch still has the sequential asset-insertion waterfall that U3.10 is addressing.
- Playwright Chromium's Supabase JS resource started around 2,865 ms and completed around 2,967 ms. A long task began around 2,930 ms and lasted about 1,683 ms; Long Animation Frame script attribution was empty, so its exact source cannot be assigned from this run.
- Warm full-Dictionary readiness medians were 256 ms in Playwright Chromium and 346 ms in Edge. The warm runs transferred only about 909 bytes of resource metadata/cache traffic; decoded resources remained around 3.20 MB.
- The single cold sample per browser shows substantial browser/runner variance. These figures are a reproducible baseline snapshot, not an estimate of the owner's physical PC performance.

The Production baseline is separate from the local main-vs-U3.10 A/B. Production remains on main and has not received the U3.10 optimization.


## Operational correction — diagnostic branch target

During creation of the CPU-profile diagnostic, the first GitHub file-create call omitted its branch argument and briefly committed only `tests/performance/u3-10-windows-cpu-profile.mjs` to `main` as `e63c776b53fadc43fd941afa97bf9765921a5e52`. The file was immediately copied to the U3.10 feature branch and deleted from `main` as `54291ec731aabacec05dd4bbf42e6699d17987dc`.

Verification after correction:
- `main` points to `54291ec731aabacec05dd4bbf42e6699d17987dc`.
- The diagnostic script path is absent from `main` and present only on `u3.10-japanese-preparation-performance`.
- The two temporary main commits changed only that test/diagnostic script; no application source, release notes, build configuration, Supabase migration or deployment configuration was changed.
- GitHub Actions workflow-run lookup and combined commit-status lookup returned no runs/statuses for either temporary main commit.
- Cloudflare Pages' external deployment state for those commits was not independently available from this session; do not claim that no external build/deployment occurred. The published application source/output was not changed by the temporary test-only file.

This was an operator error, corrected by restoring the main branch tree immediately. No force-push or history rewrite was performed.


## First CPU-profile findings

The first diagnostic profile [#49255835020](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49255835020) completed successfully and produced artifact `u3-10-windows-cpu-profile` (ID `16734589986`). It sampled Playwright Chromium and Edge from navigation start until the complete English Dictionary catalogue was loaded.

- Playwright Chromium reached full Dictionary readiness in 5,992 ms; the top-level `(program)` node accounted for approximately 1,849 ms of sampled CPU time. `openNotes` in `release-notes.js` accounted for approximately 91 ms. Supabase JS and other attributed external scripts were comparatively small.
- Edge reached full Dictionary readiness in 1,475 ms; its top-level `(program)` node accounted for approximately 264 ms and `openNotes` approximately 57 ms.
- The first profile grouped all inline/native script samples together and did not expose a useful inline script URL/line. It supports focusing the next diagnostic on HTML inline-script execution, but it does not yet identify a specific function or line.
- A second diagnostic revision now records CDP script IDs, parsed-script metadata and inline source lengths for the highest sampled scripts. Run [#49256589546](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49256589546) is collecting that profile. Profiling adds overhead and must not be compared with the unprofiled timing baseline.


## CPU-profile v2 attribution result

The script-ID/source-size profile [#49256589546](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49256589546) completed successfully; artifact ID `16735233291`.

- Playwright Chromium profiled full Dictionary readiness at 5,121 ms; Edge at 1,402 ms. These are profiled diagnostic timings, not baseline timings.
- The unattributed top-level V8 `(program)` frame accounted for about 1,552 ms Playwright Chromium / 323 ms Edge. `openNotes` in `release-notes.js` accounted for about 90 ms / 41 ms.
- The main inline application script at the page URL was identified as 251,750 characters / 3,153 lines, but only about 7–8 ms of sampled self-time was attributed to that script. The large `(program)` sample has script ID `0` and could not be mapped to that inline script. Therefore the profile **does not support attributing the long Playwright Chromium task to the large inline application script**.
- The trace is still inconclusive about the Playwright Chromium long task's exact source. A Playwright Chromium main-thread trace with `devtools.timeline` / parser / layout events is the next diagnostic if further performance work is pursued. Do not refactor the inline application script on the basis of this profile alone.


## Playwright Chromium main-thread trace — layout identified as the dominant event

Main-thread trace [#49257537579](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49257537579) completed successfully; artifact ID `16736726624`. It traced anonymous Production navigation through all 17 English Dictionary batches.

- **Playwright Chromium:** one 1,220 ms main-thread long task; its nested `Layout` event lasted approximately **1,155 ms**, with `UpdateLayoutTree` approximately 56 ms and the largest attributed `EvaluateScript` event approximately 42 ms. The Long Animation Frame lasted about 1,316 ms and reported no script attribution.
- **Edge:** no comparable 1-second task. Its longest main-thread task was about 231 ms, with `UpdateLayoutTree` about 112 ms and `Layout` about 113 ms. The largest long-animation frame was about 261 ms.
- The Playwright Chromium sample had 939 DOM elements and Edge 1,262; this difference and the single-run browser variance require a repeat before attributing the discrepancy to application code.
- This trace changes the performance hypothesis: the dominant Playwright Chromium event is **layout**, not the 251 KB inline script or the release-notes callback. Do not optimize JavaScript or rewrite the inline script based on the earlier CPU profile.
- The trace summary currently does not retain enough layout-root/invalidation metadata to explain why the Playwright Chromium layout is so expensive. The next diagnostic should capture layout event arguments and style/layout invalidation tracking, then repeat before selecting a code/CSS fix.

Trace timings include instrumentation overhead and are diagnostic only; they are not comparable to the untraced Production baseline or the owner's physical Windows PC.


## Browser-channel methodology correction — 2026-12-14

A final audit of the measurement harness found that its original `Chrome` entry used Playwright's bundled Chromium (`chromium.launch()` with no channel), not branded Google Chrome Stable. The earlier reports therefore compared **Playwright Chromium** with installed Microsoft Edge, despite labelling the first browser Chrome.

Consequences:
- The initial Production baseline, local main-vs-U3.10 A/B comparison, CPU profiles and main-thread traces are valid observations for the exact Playwright Chromium build used, but they are **not Google Chrome Stable measurements**.
- In particular, the 1.62-second Chromium layout event versus Edge's ~72 ms event cannot be treated as a Chrome-vs-Edge difference or used to justify an application CSS change. The trace showed 162 dirty/total layout objects and a document-root layout; the recorded invalidations were mostly initial DOM insertion. No specific costly selector or layout root has been established.
- Updated all three measurement scripts to launch branded Google Chrome Stable via Playwright `channel: "chrome"`, while retaining installed Edge via `channel: "msedge"`. Updated the A/B, Production baseline, CPU-profile and trace workflows to install branded `chrome` and `msedge`.
- Fresh branded Chrome Stable + Edge measurements are now required before drawing cross-browser performance conclusions or selecting another performance fix. The earlier ordered asset-loading improvement remains functionally tested, but its timing comparison must also be repeated with the correct browser channel.
