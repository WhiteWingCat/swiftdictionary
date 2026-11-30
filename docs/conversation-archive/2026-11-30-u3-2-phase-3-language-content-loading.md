# SwiftDictionary Update 3.2 — Phase 3 language/content lazy loading

**Date:** 2026-11-30  
**Implementation branch:** `perf/u3.2-feature-splitting`  
**Checkpoint commit:** `cfacf50889f72410ec1c91c65ca58e352922208a`

## Owner direction

The owner approved simplifying Phase 0: retain a lightweight audit and initial measurements, stop spending time building or troubleshooting a sophisticated benchmarking framework, and proceed with performance implementation. Existing baseline measurements will be used for later before/after comparison.

## Work continued

The implementation branch now wires the shared content loader into Dictionary startup and route-specific feature activation. Feature runtimes remain on demand; language data and translation support assets are scoped to the active course and support language.

Key changes:
- English, Chinese and Malay dictionary content is loaded on demand.
- Lessons, Daily Learning, Quiz, Games, Collections and Hanzi Writer are loaded when their routes/actions need them.
- English/Malay dictionary category-filter scripts load after dictionary data is published to the shell's legacy handles, avoiding empty filter initialisation.
- Malay Daily Learning loads the Malay dictionary before building its dictionary-derived Discovery catalogue.
- Malay lesson, Quiz and Games support/override slices are loaded with their respective features.
- Lesson support-text indexing refreshes when any language Lessons package becomes ready, so Chinese content loaded after the Lessons runtime receives the Malay support index.
- The candidate no longer relies on the eager legacy content bootstrap; language packages are merged incrementally.
- The original English Lessons loading failure was traced to a same-language translation registration attempt (English source with English target). The loader now skips self-translation registration and selects the legacy translation map for the actual requested target.

## Validation checkpoint

GitHub Actions run [46415279572](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46415279572):
- Node architecture/content and Quiz typing/security regression job: **passed**.
- Chromium feature-loading and account-flow regression job: **in progress** at the time of this archive entry.
- Separate preview Lighthouse comparison and mobile layout-shift diagnostics were also running.

The candidate is **not yet declared regression-clean** until the Chromium suite finishes successfully. Any browser failure must be investigated and fixed; tests must not be weakened merely to hide a real regression.

## Safety and release state

All changes remain on `perf/u3.2-feature-splitting`. Production `main`, live Supabase data/schema, and deployment settings have not been modified. No staging preview is to be presented until implementation and full regression checks pass. No production merge or live Supabase change is authorized by this work session.


## Additional performance evidence

A 12-run Lighthouse preview comparison completed successfully in run [46415113735](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46415113735), using the same implementation code as the current branch (later commit `cfacf508...` changed tests only). The preview HTML confirmed build revision `u3.2-lesson-translation-target-fix-01`.

- Mobile p50/p75: Performance 96.5/97; LCP 2,630/2,643 ms; TBT 0/8 ms; byte weight 476,406/476,467 bytes; 24 requests.
- Desktop p50/p75: Performance 99/99; LCP 927/948 ms; TBT 0/0 ms; byte weight 476,467/476,551 bytes; 24 requests.
- Relative to the Phase 0 production baseline: approximately 73.7% less initial byte weight and 57.9% fewer requests. Mobile median LCP improved from about 5.12 s to 2.63 s; desktop from about 1.69 s to 0.93 s.
- The matching runtime diagnostic completed: cold transfer ~374 KB and post-GC JS heap ~3.9 MB on both profiles; warm repeat transfer 6.3 KB.
- The successful runtime diagnostic run [46415113853](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46415113853) contains the same-script layout trace: desktop CLS 0.000378 on preview versus 0.190911 on production; mobile CLS was zero in both samples. The separate mobile CLS workflow [46415113913](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46415113913) did not collect traces because its expected preview revision marker did not match the deployed candidate.
- No Cloudflare cache headers or policy were changed; sampled assets still use `max-age=0, must-revalidate`.

The full Chromium feature/account-flow browser regression in run [46415279572](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46415279572) was still in progress when this note was added. The Node architecture/content and Quiz typing/security job had passed. These strong Lighthouse results do not make the branch releasable until Chromium regression passes.


## Late Malay Daily Learning dependency correction

A further course-switch review found that Daily Learning may be loaded while English is active, with Malay Daily Learning data arriving only after the user switches to Malay. The Malay dictionary-ready event can therefore fire before the Malay Daily Learning catalogue exists. The feature runtime now refreshes the dictionary-derived Malay Discovery pool on both the Malay dictionary-ready and Malay dailyLearning-ready package events, once both datasets are present.

Latest code/test commit: `c425fa37f496318401db7c7fe07552d0e4b6a493`. New full regression run: [46416894577](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46416894577), pending at the time of this update. The previous browser run was cancelled by this follow-up change and is not considered final validation.


## Feature-loading regression fixes and performance comparison

The full Chromium suite exposed integration cases beyond the isolated lazy-loading test. The feature branch now:
- Preserves difficulty metadata when flattening grouped English, Chinese and Malay lesson data.
- Synchronises active language globals after account preference hydration and reloads the selected dictionary through the normal sequenced path.
- Ensures Daily Learning content using the language in persisted preferences, and loads the original language package for Dashboard activity replay.
- Awaits the active course/translation Flashcards package before creating a game deck.
- Updates browser fixtures to wait for on-demand language/feature packages instead of assuming all content globals are eager.

Node architecture/content and Quiz typing/security tests passed in [run 46423930612](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46423930612). The full Chromium suite for that run was still executing when this archive entry was written.

The latest completed 12-run preview comparison at this checkpoint is [run 46420734887](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46420734887). It reported mobile p50/p75 Performance 93/93, LCP 2,721/2,738 ms, TBT 14/22.5 ms, CLS 0/0, 476,428/476,577 bytes and 24/24 requests. Desktop p50/p75 Performance 98/98, LCP 1,064/1,117 ms, TBT 0/0 ms, CLS 0/0, 476,148/476,311 bytes and 24/24 requests. Initial byte weight remains approximately 74% below Phase 0 production and request count approximately 58% lower. A newer candidate comparison was still running. No production, main-branch or Supabase changes were made.


## Newer completed Lighthouse comparison

The newer candidate comparison [run 46423632058](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46423632058) has now completed 12 successful cold runs per profile. Updated p50/p75 results:

| Metric | Mobile p50 / p75 | Desktop p50 / p75 |
|---|---:|---:|
| Performance score | 95 / 96 | 99 / 99 |
| First Contentful Paint | 1,719 / 2,311 ms | 650 / 663 ms |
| Largest Contentful Paint | 2,618 / 2,661 ms | 895 / 938 ms |
| Speed Index | 1,719 / 2,311 ms | 650 / 663 ms |
| Total Blocking Time | 0 / 3 ms | 0 / 0 ms |
| Cumulative Layout Shift | 0 / 0 | 0 / 0 |
| Time to Interactive | 2,661 / 3,759 ms | 895 / 938 ms |
| Total byte weight | 476,315 / 476,459 bytes | 476,644 / 476,777 bytes |
| Network requests | 24 / 24 | 24 / 24 |

This latest completed run improves on the prior completed comparison: mobile p50 Performance 95 and LCP about 2.62 s; desktop p50 Performance 99 and LCP about 0.895 s. Relative to the Phase 0 baseline, LCP is down about 49% on mobile and 47% on desktop, with roughly 74% less transferred initial byte weight and 58% fewer requests. CLS remained zero on both profiles.


## Malay feature-slice support and readiness correction

The next Chromium run after the language preference and review fixes had 110 passing tests and five remaining failures, all in Malay support / Flashcards paths. Root cause:
- `malay-learning-support-overrides.js` was loaded once and returned early when Quiz data was absent, so Lessons/Flashcards-first sessions did not receive their corrections.
- `SwiftDictionaryContentLoader.isLoaded()` reported an in-flight request as loaded because it checked the promise map rather than successful package completion.

The override script is now idempotent and re-applied after each Malay support feature slice is loaded. Package readiness uses a separate completed-package set and only becomes true after loading and package construction finish. New Node regression coverage checks this distinction. Full validation run [46425315318](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46425315318) was queued at this checkpoint.


## Newer candidate Lighthouse sample

The newer 12-run preview comparison [46425286659](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46425286659) completed with these p50/p75 results:

| Metric | Mobile p50 / p75 | Desktop p50 / p75 |
|---|---:|---:|
| Performance score | 92 / 92 | 97 / 98 |
| First Contentful Paint | 2,593 / 2,646 ms | 737 / 760 ms |
| Largest Contentful Paint | 2,796 / 2,814 ms | 1,090 / 1,198 ms |
| Speed Index | 2,593 / 2,646 ms | 737 / 760 ms |
| Total Blocking Time | 40 / 51 ms | 0 / 0 ms |
| Cumulative Layout Shift | 0 / 0 | 0 / 0 |
| Time to Interactive | 4,615 / 4,777 ms | 1,090 / 1,198 ms |
| Total byte weight | 476,727 / 476,808 bytes | 476,748 / 476,958 bytes |
| Network requests | 24 / 24 | 24 / 24 |

This sample is slower than the preceding 12-run comparison [46423632058](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46423632058) (mobile LCP 2.62 s / desktop 0.895 s). Both show the same approximately 476 KB initial transfer, 24 requests and zero CLS. The latest sample still improves LCP over the Phase 0 baseline by approximately 45% on mobile and 36% on desktop. Preserve this variance in the report and do not claim the faster sample as a guaranteed result.

## Final Phase 3 regression and fixes (2026-11-30)

The latest browser pass found that the Flashcards runtime cached Malay support lookups before the lazily loaded support package was ready. The runtime now invalidates its Malay glossary and support lookup caches on the relevant `swiftdictionary:content-package-ready` events. Its QA `contentStats` object is also built lazily and invalidated when packages arrive, rather than freezing empty counts at script initialization.

A separate code review found the Flashcards stylesheet de-duplication guard queried inside the page root while the stylesheet element is appended to `document.head`. The guard now uses `document.getElementById("flashcardsStyles")`, avoiding repeated style-node injection on rerenders. The browser regression logs the computed panel styles for easier diagnosis.

Cache compatibility was aligned across the shared Malay support override package (`3.0.0-ms5`), the feature-loader/Daily Learning/Flashcards runtime versions, and Cloudflare's build-time rewrite rules. The legacy Flashcards static check was updated to validate the lazy content loader instead of eager HTML script tags and is now run by CI.

Final validation run [46429385990](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46429385990) succeeded: Node architecture/content/Quiz/security suite **199 passed, 0 failed**; Chromium feature-loading/account-flow suite **115 passed, 0 failed**. The Malay Flashcards lazy-support and panel-style checks both passed.

Phase 3 is complete on `perf/u3.2-feature-splitting`. No changes were made to `main`, production Cloudflare Pages or production Supabase. Next work is Phase 4 dictionary indexing/partitioning and runtime scalability.
## Phase 4 dictionary search benchmark and initial implementation (2026-11-30)

Using real English (1,316 entries), Chinese (725) and Malay (650) dictionary records with the actual language adapters, a V8 microbenchmark compared the current filter/normalize/sort-per-query algorithm against precomputed normalized fields and a one-time locale-sorted row index. Query result lists were identical for the tested English substring, Chinese character/pinyin and Malay morphology cases.

At current catalogue sizes, average query time was approximately 1.756 ms → 0.141 ms English (12.4×), 5.475 ms → 0.102 ms Chinese (53.9×), and 3.797 ms → 0.081 ms Malay (46.7×). One-time index construction measured 3–7 ms, with normalized text payload estimates of 6.7–19.1 KB. At a 20× synthetic row-count simulation, precomputed query averages remained about 1.5–2.6 ms, versus 35.7–113 ms for the original path.

A trigram index was faster but introduces additional posting Maps/Sets and unmeasured heap overhead; it is not justified at current/projected sizes. Network sharding is deferred because it adds request/manifest complexity and risks the existing substring-search contract. The chosen low-cost approach is an in-memory sorted index with pre-normalized English words, Chinese words/pinyin and Malay roots/derived forms; only revisit sharding when measured payload/parse/heap growth warrants it.

Latest Phase 3 12-run preview Lighthouse comparison [46429364511](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46429364511): mobile p50/p75 Performance 92.5/93.25, LCP 2,711/2,741 ms, TBT 13/22 ms, CLS 0, 476,886/476,902 bytes, 24 requests; desktop 98/99, LCP 991/1,100 ms, TBT 0, CLS 0, 476,642/476,845 bytes, 24 requests. Compared with Phase 0 production, payload is about 73.7% lower and requests 57.9% fewer; median LCP is about 47% lower on mobile and 41% lower on desktop.

The first Phase 4 index module and Dictionary UI integration are now on the isolated performance branch. Node/browser validation is pending; no production files or services have been changed.

## Phase 4 dictionary-index validation

The first precomputed dictionary search index and compatibility fallback passed the full validation gate on the isolated branch.

- Full Actions run [46438255766](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46438255766): Node architecture/content/security/Quiz **201 passed, 0 failed**; Chromium feature-loading/account-flow **116 passed, 0 failed**.
- Focused lazy feature-loading browser scenario repeated ten times: **10 passed** in browser job [141915263954](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46438052270).
- Search semantics remain covered for English substring, Chinese character/pinyin and Malay root/derived-form queries. The index uses precomputed normalized fields and sorted rows; the measured 20× catalogue simulation remained below roughly 3 ms/query. Trigram postings and network sharding remain deferred because their additional memory/request complexity is not justified by current measured catalogue sizes.

Phase 4 is complete on the isolated performance branch. Next is Phase 5 cache-policy differentiation and long-session runtime-memory profiling. No production code, Pages configuration or Supabase state was changed.
