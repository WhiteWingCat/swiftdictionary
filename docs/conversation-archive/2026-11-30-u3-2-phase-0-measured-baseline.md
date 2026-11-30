# Update 3.2 — Phase 0 measured browser baseline and lazy-loading regression checkpoint

**Date:** 2026-11-30  
**Phase:** Phase 0 complete; Phase 2/3 implementation review in progress  
**Documentation branch:** `docs/master-development-record`  
**Production baseline:** `main` at `fc542722c57678d5df5bde26c96713a4fdce29e1`  
**Preview candidate:** `perf/u3.2-feature-splitting` at `04bf8bb921343fdc5429d249c677023dda5d772e`

## Owner direction

The owner asked the assistant to continue the approved U3.2 performance proposal without repeatedly reporting investigation findings. The owner specifically asked for a status update after several hours, then asked the assistant to continue. Do not ask the owner to collect HAR or browser traces unless a specific access/permission gate is proven necessary. Keep working independently and only interrupt when owner action is genuinely required.

## Scope and safeguards

- Phase 0 remains read-only against production. All live requests in this checkpoint were ordinary public GET requests.
- The application candidate stays isolated on `perf/u3.2-feature-splitting`.
- No production `main`, production Supabase, production data, Cloudflare cache configuration or deployment settings were changed.
- The earlier `perf/u3.2-baseline-runner` experiment and PR #26 remain isolated/closed without merge.
- Do not provide the feature preview to the owner until the implementation and regression checks are actually working.

## Verified Lighthouse baseline and preview comparison

Artifacts were downloaded from successful GitHub Actions runs and inspected directly.

- Production baseline: run [46383371733](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46383371733), production `main` commit `fc542722c57678d5df5bde26c96713a4fdce29e1`.
- Preview comparison: run [46401853218](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46401853218), candidate commit `04bf8bb921343fdc5429d249c677023dda5d772e`.
- Lighthouse CLI 12.8.2, HeadlessChrome 158.0.0.0; 12 cold runs per profile.
- Mobile: 412×823, Moto G Power 2022 emulation, 4× CPU slowdown, simulated 150 ms RTT and ~1.47 Mbps download.
- Desktop: 1350×940, 1× CPU slowdown, simulated 40 ms RTT and 10 Mbps download.
- Cache/storage reset on each Lighthouse cold run. Synthetic lab results, not real-user field data.

| Metric | Production mobile p50 / p75 | Preview mobile p50 / p75 | Production desktop p50 / p75 | Preview desktop p50 / p75 |
|---|---:|---:|---:|---:|
| Performance score | 56 / 62.25 | 92 / 93 | 65 / 65 | 98 / 98 |
| FCP | 4,145 / 4,246 ms | 2,546 / 2,589 ms | 1,377 / 1,438 ms | 680 / 698 ms |
| LCP | 5,123 / 5,219 ms | 2,726 / 2,770 ms | 1,685 / 1,714 ms | 1,064 / 1,175 ms |
| Speed Index | 4,145 / 4,284 ms | 2,546 / 2,589 ms | 1,377 / 1,438 ms | 680 / 698 ms |
| TBT | 647 / 707 ms | 75 / 84 ms | 27 / 30 ms | 0 / 0 ms |
| TTI | 12,674 / 12,745 ms | 4,998 / 5,033 ms | 1,764 / 1,793 ms | 1,064 / 1,175 ms |
| Total byte weight | 1.81 / 1.81 MB | 0.476 / 0.476 MB | 1.81 / 1.81 MB | 0.476 / 0.476 MB |
| Requests | 57 / 57 | 24 / 24 | 57 / 57 | 24 / 24 |

The candidate comparison shows approximately 73.7% lower total byte weight and 57.9% fewer requests. Mobile median LCP fell ~46.8%, TBT ~88.5%; desktop median LCP fell ~36.8%, with TBT at zero. The Performance score moved from 56 to 92 on mobile and 65 to 98 on desktop. Different run windows and Cloudflare edge locations mean these are directional lab comparisons, not guaranteed field-user gains.

## Runtime, heap and memory snapshots

- Production diagnostic: run [46388533142](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46388533142).
- Preview diagnostic: run [46400901157](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46400901157).
- Same script SHA `1f986e252beb257b041130db8f4f2c4c720a0b43`, same Chromium 141.0.7390.37, same emulated desktop/mobile CPU/network profiles. One cold/warm pair per profile, not percentiles.

| Profile / metric | Production cold | Preview cold |
|---|---:|---:|
| Desktop transfer bytes | 1,561,059 | 373,627 |
| Desktop decoded resource bytes | 7,684,660 | 1,650,831 |
| Desktop JS heap after explicit GC | 9,662,108 | 3,870,712 |
| Desktop DOM nodes | 2,266 | 2,009 |
| Desktop DOM interactive | 1,690 ms | 306 ms |
| Desktop load event end | 1,701 ms | 748 ms |
| Mobile transfer bytes | 1,561,074 | 373,522 |
| Mobile decoded resource bytes | 7,684,660 | 1,650,831 |
| Mobile JS heap after explicit GC | 9,726,548 | 3,905,536 |
| Mobile DOM nodes | 2,260 | 2,009 |
| Mobile DOM interactive | 9,755 ms | 1,233 ms |
| Mobile load event end | 9,796 ms | 3,332 ms |

This one-pair diagnostic indicates ~76.1% less cold transfer, ~78.5% less decoded resource data and ~60% lower post-GC heap in the preview. Warm transfer was 6,300 bytes vs 15,900 bytes. Mobile long-task duration was 235 ms (3 tasks) vs 1,058 ms (4 tasks). TTFB is not used as a performance-gain claim because production and preview requests reached different Cloudflare edges (IAD and DFW).

## Cache headers and layout shift

- Production and preview HTML and sampled JS/CSS responses both returned `Cache-Control: public, max-age=0, must-revalidate`.
- Sampled responses exposed neither `Age` nor `CF-Cache-Status`.
- This only records observed response headers; it does not establish whether dashboard-level Cloudflare cache rules exist. No cache setting was changed.
- Desktop CLS: production 0.19091, preview 0.000378. Mobile CLS was zero in both captures; production mobile shift entries were marked as recent-input shifts, so no mobile improvement is claimed.
- Preview document/body overflow geometry differs from production and must remain under layout/accessibility regression review.

## Current implementation and regression state

The preview branch has a content loader and feature loader. The Lessons route requests the Lessons and Daily Learning content packages separately. Current candidate commit `04bf8bb921343fdc5429d249c677023dda5d772e` has an important failure:

- Full Chromium regression run [46401853288](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46401853288): 74 passed, 41 failed, 26 skipped.
- Several tests show the generic feature-load retry state on Lessons/Daily Learning and downstream empty lesson/Chinese catalogue content.
- The feature/memory diagnostic also timed out when opening Lessons after its requested content assets returned HTTP 200.
- The exact JavaScript rejection was not yet known at this checkpoint. Do not label these failures flaky, bypass the tests or hand off the preview.

Two isolated test/CI corrections were committed to the feature branch:
- `4a083f8830546d97fdd28272f11da529081bce68`: capture browser console and page errors when the Lessons lazy-load test fails.
- `c7a8e5e0350b345d530af17d8095bf58a67dc143`: remove the obsolete syntax check for retired `js/core/legacy-content-bootstrap.js`.

Actions runs [46409704211](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46409704211) and [46409708852](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46409708852) were pending/in progress when this archive was written. Inspect the latest run and its captured console/page errors before modifying the loader.

## Current phase gates

- Phase 0 — complete: static architecture audit, real Lighthouse baseline, runtime/memory diagnostics, cold/warm data, sampled deployed headers and repeatable browser profiles.
- Phase 1 — complete: application shell/module boundaries, lifecycle/error/retry and rollback design.
- Phase 2 — feature-level code splitting: implementation present; historical checkpoint at `9d32f7256c72bdb2c062c92cc47c023dec3ce0a2` passed 115 browser tests and 191 architecture/content tests. The later combined branch must still pass the full regression suite.
- Phase 3 — language/content lazy loading: implementation in progress; Lessons package/feature initialization is blocked by the current regression.
- Phase 4 — dictionary indexing/partitioning: not started.
- Phase 5 — differentiated caching and memory cleanup: not started; cache header evidence suggests an opportunity.
- Phase 6 — full before/after and regression verification: not complete.

## Recovery point

1. Check the current status and jobs for run #46409708852 first; do not re-run the same Actions route blindly.
2. If the run reports the Lessons error, inspect the captured console/page error and the exact asset/module stage that rejects. Compare the successful Quiz/Flashcards load paths.
3. Fix the root cause on `perf/u3.2-feature-splitting`, not on production `main`.
4. Re-run targeted Lessons/Chinese/Malay and full browser/architecture regressions. Do not skip existing feature tests.
5. Re-run the preview measurement and compare to the recorded baseline after functionality is restored.
6. Keep Phase 4/5 work behind the functional regression gate. No production main, Supabase, migration or deployment changes without explicit approval.


## Follow-up — Lessons translation registration root cause and fix (2026-11-30)

The browser console diagnostics from the preview runtime run [46410309072](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46410309072) identified the exact rejection on both desktop and mobile:

```
TypeError: Invalid translation record: translation.languages: source and target languages must differ
  at register (js/core/translation-registry.js)
  at registerLegacyMap (js/core/translation-registry.js)
  at createPackage (js/core/content-packages.js)
  at mergePackage (js/core/content-loader.js)
```

The default English course support language is English. However, the English lesson legacy map contains English→Chinese translations, and `content-packages.js` was trying to register that map with target language English when the selected support language was English. This violated the translation contract and caused the Lessons feature loader to reject before loading its runtime scripts. The previous static harness did not reproduce it because it did not install the real translation registry/contracts and the test only covered English→Malay.

A second related mapping issue was corrected at the same time: the content loader previously passed the English→Chinese map for every English lesson translation target, including Malay. The loader now selects:
- English→Chinese: `SWIFT_ENGLISH_LESSON_TRANSLATIONS`.
- English→Malay: `SWIFT_LESSON_TRANSLATIONS_MS.en`.
- Chinese→Malay: `SWIFT_LESSON_TRANSLATIONS_MS.zh`.
- Same-language or pairs whose translations are embedded directly in source lesson records: an empty legacy registry map.

Fix and regression-test commits on `perf/u3.2-feature-splitting`:
- `c274121459bde89acd2e1c197612e0206662bc9e` — prevent self-translation registration.
- `d60313a653bbb840fa0b07100d451953a5883b9b` — choose the correct lesson translation map for the selected target.
- `3ed9ad608bcf05a06209cbbd37808cfdddfd4cb5` — test same-language registration and later target change.
- `133f9e98066e6b37dd084bef0d05ff03dd8c32b6` — test target-specific English/Chinese→Malay lesson maps and English→English empty map.
- `dcfe8f8701386314bddce87e43ce7d006e13cd50` — update the typing static test to assert that typing translation data is lazy-loaded from the content loader rather than statically referenced by `index.html`.
- `69f2a2944da55832b74d2c524b6b8f9414ba32eb` — update the build-revision marker and both preview diagnostic workflows to require the new marker, avoiding accidental measurement of a stale Pages preview.

The fix is implemented but was not yet validated when this follow-up was written. Runs for the latest commit were queued/in progress:
- [U3.2 preview Lighthouse comparison #46411142283](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46411142283)
- [U3.2 runtime/layout-shift diagnostic #46411142259](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46411142259)
- [Chromium and architecture regression #46411142165](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46411142165)

The benchmark workflow now waits for the unique marker `u3.2-lesson-translation-target-fix-01`. Do not mark the blocker resolved until the latest CI is green and the preview diagnostics have completed against that marker.
