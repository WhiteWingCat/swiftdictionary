# SwiftDictionary Update 3.2 — Phase 2 Feature-Level Code Splitting

**Date:** 2026-11-30  
**Status:** Phase 2 feature-level code splitting implemented and validated on an isolated feature branch. Phase 3 language/content lazy loading remains next.  
**Production baseline:** `main` at `fc542722c57678d5df5bde26c96713a4fdce29e1`  
**Feature branch:** `perf/u3.2-feature-splitting`  
**Feature branch revision:** `9d32f7256c72bdb2c062c92cc47c023dec3ce0a2`

## 1. Scope and safety

This phase moved feature engines behind a shared classic-script loader. The implementation remains isolated from production.

- No changes to `main`, production Supabase, production data, Pages project configuration or production deployment.
- No Supabase schema/RPC changes and no database migration.
- No PWA, service worker, offline support, app packaging or new paid services.
- The existing `perf/u3.2-baseline-runner` experiment was not merged; the feature implementation and repeatable diagnostics live on the isolated feature branch.
- The obsolete `swiftdictionary-testing` Workers Builds integration remains outside the active deployment workflow; Cloudflare Pages preview was used for branch verification.

## 2. Implementation delivered

- Added an idempotent feature loader with shared in-flight Promises, sequential dependencies, stylesheet reuse, failed-script cleanup, retry handling and inline accessible load-error UI.
- Added route-generation checks so a delayed feature cannot initialise after the learner navigates elsewhere.
- Moved Lessons, Daily Learning, Quiz, Flashcards/Games and Favorite Collections runtimes behind route/action requests.
- Deferred Hanzi Writer until a Chinese stroke-order interaction is opened.
- Extracted the Quiz and Lessons inline runtime blocks into their own classic scripts while retaining the shared global-script environment.
- Scoped feature stylesheets to feature loading and added a real favicon/explicit favicon link.
- Added a layout-stable initial Dictionary grid placeholder to reduce reflow while the dictionary is prepared.
- Added content-package and content-loader foundations with incremental package merges and retryable asset loading. These are preparation for Phase 3; the existing language data script tags and legacy content bootstrap are still eager at this phase and must not be described as lazy-loaded yet.

The cold Dictionary route no longer requests inactive Quiz, Lessons, Daily Learning, Games, Collections or Hanzi Writer runtime scripts. Feature navigation loads each engine only when needed.

## 3. Automated validation

All validation ran against the isolated Pages preview or local static test server.

- Chromium browser regression workflow: **115 passed, 26 skipped, 0 failed** (3.4 minutes).
- Node architecture/content regression suite: **191 passed, 0 failed, 0 skipped**.
- Lesson typing integration suite: **13 passed**.
- Quiz typing integration suite: **19 passed**.
- U3.1 Quiz typing/security/content regression workflow completed successfully.
- Browser coverage includes cold Dictionary loading, no inactive feature requests, one-time on-demand feature loads, retry after failed script, stale-route protection, direct hash navigation, Chinese stroke-order on-demand loading, signed-in/out route behaviour, account flows, Lessons/Daily Learning, Quiz, Flashcards, saved words, collections, allowances and multilingual regressions.
- The latest feature branch revision is `9d32f7256c72bdb2c062c92cc47c023dec3ce0a2`. The branch is not merged.

## 4. Repeated Lighthouse preview comparison

Workflow: [U3.2 Feature-Splitting Preview Comparison](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46397713569)  
Lighthouse: 12.8.2; 12 successful mobile runs and 12 successful desktop runs; report percentiles are p50/p75. Raw JSON and trace artifacts were retained for 30 days.

| Mobile metric | p50 | p75 |
|---|---:|---:|
| Performance score | 74 | 83 |
| First Contentful Paint | 1,747.59 ms | 2,362.59 ms |
| Largest Contentful Paint | 3,814.97 ms | 4,749.46 ms |
| Speed Index | 1,785.16 ms | 2,388.71 ms |
| Total Blocking Time | 362 ms | 415.5 ms |
| Cumulative Layout Shift | 0 | 0 |
| Time to Interactive | 10,357.04 ms | 10,619.52 ms |
| Total byte weight | 1,549,948 bytes | 1,550,043 bytes |
| Network requests | 50 | 50 |

| Desktop metric | p50 | p75 |
|---|---:|---:|
| Performance score | 93 | 94 |
| First Contentful Paint | 970.99 ms | 1,090.08 ms |
| Largest Contentful Paint | 1,469.42 ms | 1,574.5 ms |
| Speed Index | 970.99 ms | 1,090.08 ms |
| Total Blocking Time | 11 ms | 11 ms |
| Cumulative Layout Shift | 0 | 0 |
| Time to Interactive | 1,502.78 ms | 1,574.66 ms |
| Total byte weight | 1,550,020 bytes | 1,550,156 bytes |
| Network requests | 50 | 50 |

These are feature-branch Pages preview results, not production-release results. The Phase 0 production baseline was 57 requests and approximately 1.81 MB initial byte weight. The preview comparison therefore indicates about 7 fewer requests and 14% less initial byte weight. Mobile p50 LCP improved from 5.13 s to 3.81 s and p50 TBT from 721 ms to 362 ms; desktop p50 performance score increased from 64.5 to 93. Differences are lab medians from separate workflow runs, so treat them as directional rather than a guarantee of real-user improvement. The preview still includes preview-only test support and the language catalogues remain eager.

A separate production-parity build comparison also showed lower transfer and improved Lighthouse scores, but it used a local static artifact and is recorded separately from the live Pages preview results.

## 5. Layout-shift diagnostics

Workflow: [U3.2 Mobile CLS Trace Diagnostic](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46397713445) and [Runtime/Layout-Shift Diagnostics](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46397713556).

The same Playwright layout-shift capture script measured the production site and the exact feature preview revision:

- Production desktop CLS: 0.19091.
- Feature preview desktop CLS: 0.000349.
- Production mobile CLS: 0.
- Feature preview mobile CLS: 0.

This is a separate scripted trace from the Phase 0 Lighthouse CLS score and should not be numerically conflated with the original 0.77 Lighthouse baseline. The dominant visible production shift involved the top actions and dictionary pagination/grid becoming visible; the preview reserves the initial Dictionary geometry and reduced the captured desktop shift to a very small top-actions width movement.

## 6. Feature loading and memory diagnostics

The synthetic Chromium runtime diagnostic used a 1350×940 desktop profile (40 ms RTT, 1.28 MB/s download) and a 412×823 mobile profile (150 ms RTT, 204.8 KB/s download, 4× CPU slowdown). It used an unauthenticated disposable browser context, forced GC where available and made no account-data reads/writes.

- Cold Dictionary navigation on the preview: 48 resources, about 1.44 MB in the cold navigation Resource Timing total; the complete navigation-and-feature sequence was about 1.55 MB. The dictionary and language content are still eager, so this is not the eventual Phase 3 result.
- Mobile cold DOM-interactive: about 8.49 s; 3 long tasks totaling 526 ms.
- Feature readiness on the first measured navigation: Lessons + Daily Learning about 302/304 ms, Quiz about 122 ms, Flashcards about 120 ms. Warm repeated route activations were generally about 18–81 ms.
- Hanzi Writer and one character data request were made only when the stroke-order interaction was invoked; measured readiness was about 575 ms.
- Post-GC JS heap was approximately 9.2–9.4 MB immediately after cold navigation, then remained around 10.6–10.9 MB through repeated feature navigation. DOM-node counts varied with route content; no sustained heap growth was observed in this short synthetic sequence.
- These figures are Chromium lab diagnostics, not physical-device process memory or real-user telemetry.

## 7. Cache/delivery findings

HTML and scripts sampled on the preview still return `Cache-Control: public, max-age=0, must-revalidate`, Brotli encoding and ETags. No `Age` or `CF-Cache-Status` value was exposed in the captured resource responses. No cache policy was changed in Phase 2. Phase 5 must establish long-lived immutable caching only for correctly versioned public assets, keep HTML revalidated, and keep authenticated account data private.

## 8. Remaining work and next phase

Phase 2 confirms the feature engine boundaries and on-demand runtime loading. The biggest remaining cold-load cost is still language/content data: all English, Chinese and Malay dictionary/lesson/support/flashcard data scripts are referenced eagerly and the legacy bootstrap still wraps those already-loaded globals.

**Next: Phase 3 language/content lazy loading.**

- Load the selected course's dictionary package first, and only the translation overlay needed for the selected course/translation pair.
- Load permanent Lessons and Daily Learning content only when those features are opened; load Quiz support content only for Quiz; load Flashcards catalogues only for Games.
- Remove the eager language data script tags and the legacy bootstrap only after the new loader path, failure/retry behaviour and all course/translation combinations pass.
- Preserve saved-word course attribution, search/filter semantics, Chinese character metadata/pinyin, Malay translation coverage, Daily Learning resume/review, and all current browser regressions.
- Keep dictionary lookup free and unlimited; no full-catalogue download should be required for ordinary search beyond the selected dictionary package.

No production merge or deploy is authorised by this phase record. Phase 3 remains on the isolated feature branch.
