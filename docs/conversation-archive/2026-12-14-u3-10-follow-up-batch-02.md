# U3.10 follow-up batch — measured baseline, concurrency trade-off and provenance regression

**Date:** 2026-12-14  
**Application branch:** `u3.10-japanese-preparation-performance`  
**Checkpoint head:** `1671368b30b7e62c0c1654df4b11b4048e1207ad`  
**Draft PR:** #58  
**Status:** Focused language/Japanese tests pass; four-request performance comparison and some cross-feature checks remain in progress.

## Current branch reconciliation

The U3.10 branch is not the earlier kickoff-only state. The existing draft PR #58 and branch already contain substantial Japanese foundations, content contracts, database impact design and performance diagnostics. This batch continued from the current branch head and did not create another phase branch.

- Current application branch head: `1671368b30b7e62c0c1654df4b11b4048e1207ad`.
- PR #58 remains draft and mergeable; its base ref is still the original main base `626328436fb761da271a4dce11d0f78a7bd4840d`.
- Current main head at this checkpoint: `54291ec731aabacec05dd4bbf42e6699d17987dc`; it has three later diagnostic-only commits relative to the PR base. Reconcile this divergence before any eventual merge.
- No merge or release-candidate claim is made.

## Anonymous Windows Production baseline

Run [#49260293542](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49260293542) completed successfully against the public Production hostname. The collector used branded Google Chrome Stable and Microsoft Edge, a fresh browser context for cold navigation and three warm reloads. It did not sign in or access account data.

| Metric | Chrome Stable | Edge |
|---|---:|---:|
| Median cold search-control readiness | 1,064 ms | 457 ms |
| Median cold full Dictionary readiness | 1,970 ms | 1,155 ms |
| Warm full Dictionary readiness, three samples | 303 / 239 / 213 ms | 309 / 250 / 247 ms |
| Median first search interaction | 109.4 ms | 115.3 ms |
| Median cold transfer | 556,627 bytes | 557,087 bytes |
| Median decoded resource bodies | 3,200,035 bytes | 3,200,035 bytes |
| Median DOM elements | 1,262 | 1,262 |

These are Windows GitHub-hosted synthetic measurements, not the owner's physical PC. They represent normal browser mode, not an installed-PWA measurement.

## Controlled A/B result — six-request implementation

Run [#49260293326](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49260293326) completed successfully. It checked out the exact main base and the U3.10 branch, served each locally in the same anonymous mock mode, and applied the same 50 ms latency / 10 Mbps download / 5 Mbps upload profile. Three cold samples and three warm reloads were collected per browser/version.

| Metric | Chrome main | Chrome U3.10 (6 cap) | Edge main | Edge U3.10 (6 cap) |
|---|---:|---:|---:|---:|
| Median cold full Dictionary readiness | 4,195 ms | 3,301 ms | 4,146 ms | 3,316 ms |
| Median cold transfer | 3,177,758 bytes | 3,187,643 bytes | 3,177,758 bytes | 3,187,643 bytes |
| Median decoded bytes | 3,338,573 | 3,348,458 | 3,338,573 | 3,348,458 |
| Median DOM elements | 1,275 | 1,275 | 1,275 | 1,275 |
| Median JS heap | 11,020,524 bytes | 12,702,843 bytes | 11,483,697 bytes | 13,066,718 bytes |
| Median search interaction | 55.4 ms | 59.7 ms | 37.7 ms | 91.6 ms |

The six-request cap reduced cold full-Dictionary readiness by about 21.3% in Chrome and 20.0% in Edge in this controlled local sample. However, median heap rose about 15.3% in Chrome and 13.8% in Edge. Warm reloads were slower in most samples, and search latency was mixed with high Edge variance. Transfer/decoded bytes increased by about 9.9 KB; DOM count was unchanged.

**Interpretation:** cold readiness improved, but the six-request setting is not accepted as the final trade-off. Do not claim a general all-navigation performance improvement from this one synthetic A/B run.

## Four-request concurrency experiment

To test whether lower concurrency retains much of the cold-readiness gain while reducing memory pressure:

- Changed `MAX_CONCURRENT_ASSET_LOADS` from 6 to 4 in `js/core/content-loader.js`.
- Updated `tests/u3-10-content-loader-concurrency.test.cjs` to assert no more than four in-flight independent assets, preserving base-first loading, `async=false` ordered execution, package-merge gating and post-merge category-filter loading.
- Added `js/core/content-loader.js` to the path filter of the Windows A/B workflow so future loader changes rerun the controlled comparison.
- Four-cap U3.10 language foundation regression passed on the latest head as part of the 65-test focused suite.
- Four-cap A/B run [#49267364382](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49267364382) was still in the browser-automation installation step at this checkpoint. It has not produced measurements; no conclusion about the four-request trade-off is made yet.

## Japanese-connected example provenance correction

A focused code review found that the normalized legacy Dictionary package preserved top-level example translations only for Japanese entries. Non-Japanese legacy records could lose top-level examples before Japanese-pair provenance checks ran.

Changes:
- Preserve top-level example objects in the normalized Dictionary entry for every language.
- Validate translated examples at both entry level and under individual senses, while ignoring non-object legacy string examples for provenance validation.
- Preserve the existing rule that target-specific entry provenance may serve as the example fallback when no more specific example provenance is supplied.
- Add a nested-sense regression ensuring missing Japanese-pair example provenance fails before any sense translation record is registered.

The first version of the new test incorrectly expected an example to fail despite a valid entry-level Japanese-target provenance fallback. The fixture was corrected to remove that fallback, matching the documented contract. The latest focused regression [#49267527156](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49267527156) passed **65 tests, 0 failures**.

## Latest cross-feature checks

On latest head `1671368b30b7e62c0c1654df4b11b4048e1207ad`:
- U3.10 language foundation: passed, 65/65.
- U3.6 English Dictionary/Lessons/Daily Learning and English Dictionary detail: passed.
- U3.7 Malay content: passed.
- U3.8 Premium foundation: passed.
- U3.9 PWA contract: passed.
- Cloudflare build routing: passed.
- U2.7 Chinese filters and U2.9 English dictionary QA: passed.
- U3.5 Chinese Dictionary, U3.7 targeted integration regression and Quiz database foundation were still running at checkpoint time; check their latest exact-head status before claiming completion.

The earlier exact-head targeted browser regression [#49266992665](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49266992665) passed 29 browser tests, including the Japanese IME event-order test. That run preceded the four-request change; the latest-head browser rerun remains pending.

## Preview and database boundary correction

PR #58 was already open as a draft. Updating its head caused the connected Cloudflare Pages GitHub integration to run its PR check automatically; the check completed successfully. This was an automatic PR side effect, not an owner-requested preview. No preview URL was opened or used for acceptance. No Supabase Staging or Production writes, migrations, configuration changes or data changes occurred.

Do not use the automatic PR check as owner preview approval. No further preview review, Production merge or deployment is authorized by this checkpoint. Japanese remains inactive and hidden pending U4.0.

## Remaining work

1. Obtain the four-request A/B result and compare cold readiness, warm reloads, search input-to-paint, transfer/decoded bytes and heap against both main and the six-request sample.
2. Verify latest-head U3.5, U3.7, Quiz DB and targeted browser checks.
3. Reconcile the PR base with current main before eventual release-candidate work.
4. Continue the full language-pair dependency audit and Phase 2 measured bottleneck work.
5. Measure installed-PWA mode separately; current browser-mode results do not satisfy that acceptance item.
6. Complete deterministic content QA, source/licensing audit and backend migration/rollback readiness. No Staging/Production write is authorized.
