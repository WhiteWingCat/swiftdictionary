# U3.10 Windows performance baseline and Dictionary asset-loading optimization

**Date:** 2026-12-14  
**Application branch:** `u3.10-japanese-preparation-performance`  
**Current implementation checkpoint:** focused language foundation regression passed; controlled main-vs-branch browser A/B completed.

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
- The first local branch-vs-Production run [#49247308504](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49247308504) completed, but was not an apples-to-apples comparison because the local Python server and mock mode differed from Cloudflare Production compression. It was not used to claim a performance gain.

A controlled A/B run [#49247930987](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49247930987) compared the exact main base `626328436fb761da271a4dce11d0f78a7bd4840d` with the U3.10 branch, each served locally with the same `swiftMock=1` mode and synthetic network profile (50 ms latency, 10 Mbps down, 5 Mbps up). No public preview or Supabase API calls were used.

The strongest verified result is request scheduling, not a definitive whole-page speedup:
- Main Chrome inserted the English base dictionary at about 3,307 ms, the expansion at 3,983 ms, tranche 10 at 5,302 ms and tranche 15 at 6,302 ms.
- U3.10 Chrome inserted the base at about 617 ms; expansion and its independent batch assets were inserted together around 1,333–1,336 ms. This confirms that the sequential asset-insertion waterfall was removed after the base dependency.
- Warm readiness remained similar: Chrome main 125–176 ms vs branch 177–199 ms; Edge main 147–255 ms vs branch 161–213 ms. First search interaction was 420 ms vs 415 ms in Chrome and 437 ms vs 423 ms in Edge.
- Cold whole-page timings varied in opposite directions by browser (Chrome main 3,407 ms vs branch 784 ms; Edge main 751 ms vs branch 1,231 ms). The runner/browser variance and shared external CDN conditions make these cold totals unsuitable for a general speedup claim. No overall startup improvement is claimed.
- Transfer and decoded sizes were nearly identical; branch adds only a few KB of preparation code. Both versions rendered three result cards for the test query.

The optimization is therefore validated at the network request scheduling layer, with no measured warm-search regression, but broader physical-device and installed-PWA measurements remain outstanding.
- Installed-PWA performance remains a distinct, unmeasured mode.

## Guardrails

No Supabase writes/migrations, Staging/Production changes, public preview, merge or deployment occurred. Japanese remains inactive and hidden. No third-party Japanese corpus or tokenizer dependency was added.
