# SwiftDictionary Update 3.2 — Phase 0 expanded browser baseline

**Date:** 2026-11-30  
**Phase:** 0 — baseline and architecture audit  
**Status:** Complete; Phase 1 module-boundary design is also complete. Phase 2 feature extraction is next.  
**Production baseline:** main at fc542722c57678d5df5bde26c96713a4fdce29e1  
**Benchmark branch:** perf/u3.2-baseline-runner  
**Latest benchmark commit:** e3384112ed9d2ce4959e82081b5ebb59b6c9619a  
**Documentation branch:** docs/master-development-record

## Scope and safeguards

Expanded the earlier read-only Phase 0 source audit into repeatable desktop/mobile browser measurements. The owner was not asked to collect HAR files or traces. GitHub Actions ran Lighthouse and Playwright against the public production website using synthetic, unauthenticated browser sessions.

No application source, production main, Cloudflare Pages configuration, Supabase project, production data or deployment was changed. Playwright feature tests did not sign in or read/write account data. All tests used public GET requests and a disposable browser context. PR #26 remains closed and unmerged.

## 1. Twelve-run Lighthouse baseline

Four successful workflow runs each collected three mobile and three desktop cold navigations:

- [Run 46347049056](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46347049056)
- [Run 46349177383](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46349177383)
- [Run 46349964508](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46349964508)
- [Run 46350404168](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46350404168)

All twelve samples used the same deployed HTML SHA-256:
88ca1fdb67bfb14d15b59ec07d52310ce1f89f27870235238c061d68eb1f1b68.

**Environment:** Lighthouse CLI 12.8.2 on GitHub-hosted Ubuntu; HeadlessChrome 158. Mobile emulation used 412×823, Moto G Power 2022 user agent, 4× CPU slowdown, 150 ms RTT and approximately 1.47 Mbps download. Desktop emulation used 1350×940, 1× CPU slowdown, 40 ms RTT and 10 Mbps throughput. Each Lighthouse navigation cleared browser cache/storage. These are synthetic lab results, not the owner's hardware or CrUX field data.

| Metric | Mobile p50 | Mobile p75 | Desktop p50 | Desktop p75 |
|---|---:|---:|---:|---:|
| Lighthouse Performance score | 53 | 60 | 64.5 | 65 |
| First Contentful Paint | 4,173 ms | 4,312 ms | 1,388 ms | 1,500 ms |
| Largest Contentful Paint | 5,127 ms | 6,125 ms | 1,708 ms | 1,767 ms |
| Speed Index | 4,341 ms | 4,667 ms | 1,388 ms | 1,500 ms |
| Total Blocking Time | 721 ms | 777 ms | 32.5 ms | 35 ms |
| Time to Interactive | 12,717 ms | 12,893 ms | 1,761 ms | 1,881 ms |
| Cumulative Layout Shift | 0 | 0 | 0.77 | 0.77 |
| Total byte weight | 1,807,596 B | 1,808,369 B | 1,807,748 B | 1,807,958 B |
| Network requests | 57 | 57 | 57 | 57 |

The 12-run ranges were: mobile Performance 45–68, FCP 2,827–5,361 ms, LCP 3,052–6,549 ms, TBT 579–1,290 ms and TTI 10,491–13,299 ms; desktop Performance 61–67, FCP 1,257–1,659 ms, LCP 1,589–1,909 ms and TBT 26–55 ms.

**Priority finding:** desktop CLS is 0.77 in every run. Lighthouse identifies body > main.wrap as the dominant shifted element. The trace records a large main-content reflow; the exact initiating mutation still needs a targeted root-cause investigation before changing layout code. Mobile LCP is also slow; the hero banner is the LCP element. Lighthouse's render-blocking audit estimates about 1.09 seconds of mobile and 0.98 seconds of desktop savings. It estimates 114 KiB unused JavaScript and 18 KiB unused CSS in the landing-page scenario; these are audit estimates, not a dead-code removal list.

## 2. Initial payload and eager-loading evidence

The production landing page made 57 requests, including 51 script requests. Approximately 1.56 MB of the initial transferred payload was script data. The page transfers about 1.81 MB total and decodes substantially more source data.

Largest resources by median Lighthouse transfer / decoded size:

| Resource | Transfer | Decoded |
|---|---:|---:|
| Malay learning-support translations | 196.3 KiB | 965.7 KiB |
| English dictionary | 154.9 KiB | 747.7 KiB |
| Malay dictionary translations | 147.0 KiB | 1,323.7 KiB |
| Chinese Flashcards | 122.1 KiB | 943.0 KiB |
| English expansion | 110.8 KiB | 477.4 KiB |
| Malay dictionary | 103.0 KiB | 479.8 KiB |
| Malay learning-support overrides | 71.7 KiB | 396.0 KiB |
| Chinese character data | 70.9 KiB | 362.9 KiB |
| Daily Learning runtime | 63.5 KiB | 209.6 KiB |
| Supabase JS client | 47.7 KiB | 216.5 KiB |
| Malay Daily Learning | 44.5 KiB | 146.4 KiB |
| Chinese Lessons | 37.6 KiB | 183.3 KiB |
| English Lessons | 33.7 KiB | 102.7 KiB |
| Flashcards runtime | 31.8 KiB | 115.6 KiB |

The inline application script is approximately 288.8 KB raw source. Source inspection confirms that legacy-content-bootstrap.js adapts all three already-loaded language catalogues, daily-learning.js builds the Malay Discovery pool at script initialization, and flashcards.js constructs English and Chinese card audit sets at script initialization. The feature and language data are therefore not lazy-loaded today.

The automatic /favicon.ico request receives the HTML fallback (about 114.5 KiB transferred, text/html), duplicating nearly another copy of the HTML document. A real favicon asset and explicit link are a clear small fix.

## 3. Cold/warm, navigation, memory and dictionary-search diagnostic

Playwright diagnostic runs:
- [Feature/memory run 46350437708](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46350437708)
- [Throttled feature/search run 46350731340](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46350731340)
- [Response-header and feature run 46350911878](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46350911878)

The final run used Playwright Chromium 141.0.7390.37 and a fresh browser context for the first navigation, then reloaded in the same context for the warm sample. The desktop profile was 1350×940, 40 ms RTT, 1.28 MB/s download and 1× CPU. The constrained mobile profile was 412×823, device scale 1.75, 150 ms RTT, 204,800 B/s download, 84,375 B/s upload and 4× CPU.

| Measurement | Desktop | Constrained mobile |
|---|---:|---:|
| Cold DOM interactive | 1,715 ms | 9,582 ms |
| Warm DOM interactive | 452 ms | 2,108 ms |
| Cold transfer / decoded resources | 1.561 MB / 7.684 MB | 1.561 MB / 7.684 MB |
| Warm transfer | 15.9 KB | 15.9 KB |
| Warm response statuses | 52 × 304, 4 × 200 | 52 × 304, 4 × 200 |
| JS heap after forced GC | 29.4 MB | 31.2 MB |
| Cold long-task duration observed | 191 ms | 940 ms |

The Playwright cold/warm timings are not Lighthouse metrics; they use a different browser version and a direct CDP emulation profile. They are retained as a repeatable same-context comparison.

Three feature/course-switch cycles showed stable post-GC JS heap. DOM nodes increased from 1,097 to 1,103 and did not grow with each subsequent cycle. This is a Chromium JS-heap measurement, not whole-process memory or a real-device memory profile.

Opening Lessons, Quiz and Flashcards produced no additional resource requests; course and translation switching also produced no new requests. This confirms those runtimes and language data are all present before the user opens the features.

**Feature navigation time to visible page:**

| Action | Desktop | Constrained mobile |
|---|---:|---:|
| Lessons | 85 ms | 148 ms |
| Quiz | 78 ms | 126 ms |
| Flashcards | 62 ms | 123 ms |
| Switch to Chinese course | 30 ms | 123 ms |
| Switch to Malay course | 17 ms | 87 ms |
| Switch to English course | 17 ms | 63 ms |

**Dictionary search latency, three runs per language:**

| Query | Desktop range | Constrained mobile range |
|---|---:|---:|
| Chinese 水 | 15–19 ms | 56–83 ms |
| Malay air | 13–14 ms | 42–58 ms |
| English water | 10–11 ms | 37–42 ms |

The English query returned the matching entry “waterfall”; the Malay query returned five entries and the Chinese query returned one. Search remained entirely client-side in these tests, with no extra network request or subscription check.

These unauthenticated scenarios do not replace Phase 6's authenticated regression for Google sign-in, account isolation, saved words, collections, progress, allowances and private Quiz RPCs.

## 4. Cache and delivery evidence

The browser captured headers for all responses, including the largest language/content packages. Sampled large JS/data resources consistently returned:

- Cache-Control: public, max-age=0, must-revalidate
- ETag validators
- Content-Encoding: br (Brotli)

No Age or CF-Cache-Status header was exposed in these responses; no claim is made about Cloudflare's internal edge-cache state. A warm browser reload revalidated 52 resources with HTTP 304 and transferred about 15.9 KB, so browser caching works but still performs network revalidation on each navigation.

This supports a differentiated policy: keep HTML revalidated; give versioned immutable public application/content assets a long-lived immutable browser policy; keep account-specific Supabase data private and outside shared public caches. Query-versioning and unversioned content paths must be reconciled before enabling immutable caching.

## 5. Phase 0 outcome and next gate

Phase 0 is complete: static architecture inventory, twelve-run Lighthouse baseline, cold/warm browser load, feature/course/translation navigation, multilingual search latency, JS-heap retention and deployed content-cache headers are now recorded. Phase 1's application-shell/module-boundary design is already complete in docs/UPDATE-3.2-ARCHITECTURE-DESIGN.md.

**Next:** begin Phase 2 on a focused branch from the current production baseline, starting with a reversible classic-script-compatible feature-loader slice. Verify first-load request boundaries, idempotent loading, direct hash navigation, retry behavior and no regressions before extracting further engines. Keep main, production Supabase and deployment untouched pending explicit approval. No new language, PWA/native wrapper, recurring paid service or backend migration is part of this phase.
