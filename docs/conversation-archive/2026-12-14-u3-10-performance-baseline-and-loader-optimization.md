# U3.10 Windows performance baseline and Dictionary asset-loading optimization

**Date:** 2026-12-14  
**Application branch:** `u3.10-japanese-preparation-performance`  
**Current implementation checkpoint:** focused language foundation regression passed on the current candidate; production/branch-local performance comparison is still running.

## Corrected Production baseline

Windows GitHub Actions run [#49246157464](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49246157464) completed successfully with the corrected Chrome/Edge collector. It measured the public Production site anonymously, without signing in or loading account data.

Runner: Windows x64, Node 22.23.5, viewport 1365×900.

| Metric | Chrome | Microsoft Edge |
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

Chrome's cold sample recorded approximately 1,967 ms of long-task duration, while Edge recorded none. The very large cold Chrome/Edge difference is not yet attributed to application code: these are hosted-runner measurements and browser startup/network variance needs repeated sampling. Warm reloads were much closer.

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
- The local branch comparison workflow [#49247308504](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49247308504) is still in progress at this checkpoint. It measures the same browser harness against live Production and an isolated local branch server with `swiftMock=1`; the local mode avoids Supabase API calls and does not create a public preview. No branch-vs-Production performance improvement is claimed until the artifact is collected and compared.
- Installed-PWA performance remains a distinct, unmeasured mode.

## Guardrails

No Supabase writes/migrations, Staging/Production changes, public preview, merge or deployment occurred. Japanese remains inactive and hidden. No third-party Japanese corpus or tokenizer dependency was added.
