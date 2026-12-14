# U3.10 follow-up batch — measured baseline, concurrency experiment and provenance regression

**Date:** 2026-12-14  
**Application branch:** u3.10-japanese-preparation-performance  
**Checkpoint head:** 1671368b30b7e62c0c1654df4b11b4048e1207ad  
**Draft PR:** #58  
**Status:** Focused language/Japanese and cross-feature regression passed. Four-request asset A/B completed. Performance measurements require a UI-readiness correction before user-facing claims are accepted.

## Current branch reconciliation

The U3.10 application branch already contained substantial Japanese foundations, content contracts, backend migration impact design and performance diagnostics. This batch continued on that cumulative branch and created no phase branch.

- Application branch head: 1671368b30b7e62c0c1654df4b11b4048e1207ad.
- Draft PR #58 remains open.
- PR base: 626328436fb761da271a4dce11d0f78a7bd4840d.
- Main head after the documentation-only correction below: e70d974e09da6ab41b473e1c1ec7a6f45081537d. The PR base is now five commits behind main; reconcile before any eventual merge.
- No merge or release-candidate claim is made.

## Anonymous Windows Production baseline — provisional readiness metric

Run [#49260293542](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49260293542) completed against the public Production hostname, anonymously and without account data. Branded Google Chrome Stable and Microsoft Edge were used.

| Metric | Chrome Stable | Edge |
|---|---:|---:|
| Median time until English Dictionary data arrays exist | 1,970 ms | 1,155 ms |
| Search control visible | 1,064 ms | 457 ms |
| Warm data-array readiness, three samples | 303 / 239 / 213 ms | 309 / 250 / 247 ms |
| Cold transfer | 556,627 bytes | 557,087 bytes |
| Decoded resource bodies | 3,200,035 bytes | 3,200,035 bytes |

**Measurement correction:** The collector's waitForDictionary function checks the base dictionary, expansion and 17 English batch globals. It does not wait for the Dictionary package merge, search-index build, final render or the search control becoming enabled. The control-ready value records visibility, not enabled/interactive state. Therefore the readiness numbers above are data-asset/control-visibility proxies, not end-to-end interactive readiness. Treat them as provisional.

## Controlled A/B — six-request cap

Run [#49260293326](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49260293326) compared the exact main base and U3.10 branch with identical local static servers, anonymous mock mode and a 50 ms / 10 Mbps down / 5 Mbps up network profile.

| Metric | Chrome main | Chrome branch (6 cap) | Edge main | Edge branch (6 cap) |
|---|---:|---:|---:|---:|
| Median time until Dictionary data arrays exist | 4,195 ms | 3,301 ms | 4,146 ms | 3,316 ms |
| Median warm data-array readiness, reloads 1–3 | 131 / 138 / 128 ms | 162 / 142 / 150 ms | 162 / 138 / 131 ms | 181 / 149 / 150 ms |
| Median transfer | 3,177,758 bytes | 3,187,643 bytes | 3,177,758 bytes | 3,187,643 bytes |

The six-request setting shortened data-array availability by about 21.3% in Chrome and 20.0% in Edge in this synthetic run. Warm reloads were generally slower. The collector did not wait for the full interactive Dictionary UI, so this is not an accepted user-facing speedup claim.

## Controlled A/B — four-request cap

To reduce concurrency pressure, the loader cap was changed from six to four. The bounded-concurrency test was updated to assert no more than four in-flight independent assets while retaining base-first loading, dynamic script insertion with async=false, source-order execution, package-merge gating and post-merge category-filter loading.

Run [#49267364382](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49267364382) completed successfully. It used three fresh contexts per browser/version with the same local mock mode and synthetic network profile.

| Metric | Chrome main | Chrome branch (4 cap) | Edge main | Edge branch (4 cap) |
|---|---:|---:|---:|---:|
| Median time until Dictionary data arrays exist | 4,397 ms | 3,439 ms | 4,246 ms | 3,439 ms |
| Warm data-array readiness, reloads 1–3 | 200 / 200 / 183 ms | 283 / 212 / 222 ms | 227 / 228 / 170 ms | 286 / 222 / 244 ms |
| Median transfer | 3,177,758 bytes | 3,187,953 bytes | 3,177,758 bytes | 3,187,953 bytes |
| Median decoded bytes | 3,338,573 | 3,348,768 | 3,338,573 | 3,348,768 |

The four-request cap produced a similar ~21.8% Chrome / ~19.0% Edge reduction in time until the data arrays existed. Warm data-array readiness was slower in most comparisons. Search input-to-paint and heap values from this run are not accepted because the collector may have started the interaction before the complete Dictionary UI was enabled.

The four-request cap remains the current experimental setting, not a final performance acceptance decision. A corrected collector must wait until the Dictionary package has merged, the search index is built, the grid is rendered and the search control is enabled (for example, #search.disabled === false and #dictionaryPage aria-busy === false) before recording interactive readiness or search latency. Repeat cold/warm and interaction measurements after that correction.

## Branded Chrome CPU and main-thread diagnostics

The correct-channel CPU profile [#49259151405](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49259151405) and main-thread trace [#49259160480](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49259160480) completed successfully.

- CPU profile: Chrome Stable's unattributed top-level program sample was about 724 ms and release-notes openNotes about 46 ms; Edge's corresponding values were about 205 ms and 33 ms.
- Main-thread trace: Chrome recorded a 668.6 ms RunTask containing a 466.3 ms Layout and a 190.8 ms UpdateLayoutTree. Edge recorded a 1,220 ms RunTask but only about 73.8 ms Layout and 12 ms UpdateLayoutTree.
- Long Animation Frame attribution was incomplete. These single-run diagnostics disagree about which browser has the largest main-thread task and do not identify a stable application component or CSS selector as the cause.

No inline-script rewrite, CSS layout refactor or release-notes change is justified by these results alone. Repeat with UI-ready measurement and multiple samples before selecting another optimization.

## Japanese-connected example provenance correction

A code review found that normalized legacy Dictionary packages preserved top-level example translations only for Japanese entries. Non-Japanese legacy entries could lose top-level examples before Japanese-pair provenance checks ran.

Changes:
- Preserve top-level example objects for all language packages.
- Validate translated examples at entry level and under individual senses.
- Preserve the documented fallback where target-specific entry provenance applies if a more specific example provenance is absent.
- Add a nested-sense regression proving that missing Japanese-pair example provenance fails before any sense translation record is registered.

The first test fixture incorrectly expected failure while valid entry-level target provenance existed. The fixture was corrected to remove that fallback, matching the documented contract.

Latest U3.10 language foundation run [#49267527156](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49267527156) passed **65/65**.

## Latest cross-feature verification

On application head 1671368b30b7e62c0c1654df4b11b4048e1207ad:

- U3.10 language foundation: 65/65 passed.
- U3.7 targeted Chromium regression: 29/29 passed, including Japanese IME event-order handling.
- U3.5 Chinese Dictionary: passed.
- U3.6 English Dictionary/Lessons/Daily Learning and English Dictionary detail: passed.
- U3.7 Malay content: passed.
- U3.8 Premium foundation: passed.
- U3.9 PWA contract: passed.
- Cloudflare build routing: passed.
- U2.7 Chinese filters and U2.9 English Dictionary QA: passed.
- Quiz database foundation and its disposable local Supabase Auth/RPC integration: passed.

The PR also reports a failed check named Workers Builds: swiftdictionary-testing. This is the old, unused/disconnected Workers target, not the configured Cloudflare Pages project. It must not be used as the release deployment path. The Cloudflare Pages PR check completed successfully.

## Operational correction — internal archive briefly landed on main

The first attempt to create this archive omitted the branch argument and committed the internal archive to main as 86c4f248b45362be20a84b1656c041acbc639eee. This was immediately corrected by deleting the file from main in commit e70d974e09da6ab41b473e1c1ec7a6f45081537d. The archive is being stored on docs/master-development-record only.

The temporary main commits changed only this internal archive path; no application source, README, What's New, build script, migration or Supabase data was changed. However, they did trigger automated checks:
- The 86c4 commit's Workers Builds check succeeded for swiftdictionary-testing.
- Its Cloudflare Pages check reported a successful unique deployment URL.
- The e70d correction commit's Cloudflare Pages check was still in progress at this archive checkpoint.

Do not claim the external deployment state is harmless or that the canonical Production hostname was verified. These were unintended side effects of the documentation branch-target error. The exact main tree should be checked to confirm the internal archive is absent. No preview URL was opened or used for acceptance.

## Remaining work and gates

1. Correct the performance collector to wait for the actual interactive Dictionary UI before measuring readiness and search latency.
2. Repeat cold/warm A/B, heap, resource and interaction measurements with multiple branded Chrome/Edge samples.
3. Verify the main-branch Cloudflare check for the corrective documentation-only commit; do not infer canonical-host Production state from a unique deployment URL.
4. Reconcile the U3.10 PR base with current main before any eventual release candidate.
5. Complete the remaining content QA, licensing and backend migration impact work.
6. Measure installed-PWA performance separately; normal browser measurements do not satisfy this item.

No Staging/Production Supabase writes, migrations or configuration/data changes were performed. Japanese remains inactive and hidden pending U4.0. No Production merge or release was performed.
