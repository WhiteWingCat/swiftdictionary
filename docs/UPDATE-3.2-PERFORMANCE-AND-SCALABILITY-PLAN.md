# SwiftDictionary Update 3.2 — Performance and Scalability Plan

**Status:** Phase 0 and Phase 1 are complete. Phase 2 feature-level code splitting is implemented and validated on isolated branch `perf/u3.2-feature-splitting` (115 browser tests and 191 architecture/content tests passed; repeated mobile/desktop Lighthouse preview runs succeeded). Phase 3 language/content lazy loading is next.
**Date:** 2026-11-29  
**Documentation branch:** docs/master-development-record

## 1. Goal

Make SwiftDictionary faster and more scalable as dictionary catalogues, learning content and supported languages grow. Reduce unnecessary initial downloads, JavaScript parsing/execution and runtime memory while preserving current functionality and keeping dictionary search free and unlimited.

## 2. Owner-approved scope

- Feature-level code splitting: load feature engines on demand rather than eagerly at initial application load.
- Language/content-level lazy loading: load only the selected course's relevant language package and only the active feature's catalogues.
- Dictionary indexing/partitioning/sharding: ordinary searches should not require full-catalogue downloads as dictionaries grow.
- Cache and delivery policy: distinguish immutable versioned application assets, public language/content packages and private account data.
- Runtime memory optimization: profile long sessions and feature/language switching; avoid unnecessary retention and duplicate parsed structures.
- Reproducible performance baseline and before/after comparison across desktop/mobile and constrained network/CPU conditions.

## 3. Excluded scope

No PWA, service worker, offline-first implementation, install prompt, Google Play/App Store packaging, Capacitor/Tauri/Electron wrapper, native mobile app or desktop app in Update 3.2. Wordmine/Games expansion is postponed to a later update. No new language launch is part of U3.2; the architecture must prepare for future languages.

## 4. Proposed phases

### Phase 0 — Baseline and architecture audit
Read-only audit of production source, script loading, dependency/global initialization order, language data, cache headers, network requests, browser storage and runtime memory. Establish repeatable desktop/mobile test scenarios and record measured values. No production changes.

### Phase 1 — Application shell and module boundaries
Map shared dependencies, identify safe feature boundaries, define initialization lifecycle, loading/error/retry states and rollback plan.

### Phase 2 — Feature-level code splitting
Move feature-specific code behind dynamic imports or equivalent boundaries. Ensure opening Dictionary does not initialize Quiz/Lessons/Games unnecessarily.

### Phase 3 — Language/content-level lazy loading
Load selected language packages and feature-specific content on demand. Test course/translation switching, stale-state prevention, rapid switching, retries and network failures.

### Phase 4 — Dictionary indexing and partitioning
Benchmark indexed, prefix/range sharding or another suitable low-cost retrieval model against current search semantics and projected catalogue growth. Select based on measured trade-offs, not assumptions. Preserve unlimited free lookup.

### Phase 5 — Cache and memory optimization
Set cache policies by asset/data class; ensure changed releases invalidate safely and private account data is never put into shared public caches. Profile and reduce long-lived memory, duplicated data and unnecessary listeners/state.

### Phase 6 — Performance comparison and regression
Repeat baseline scenarios and compare cold/warm load, bytes transferred, request count, time-to-usable Dictionary, feature-navigation latency, JS work, long tasks and heap/memory where measurable. Run full regression for authentication, accounts, saved words, collections, progress, Daily Learning, Lessons, Quiz, Games/Flashcards, Chinese stroke order, translations, accessibility and all language courses.

### Phase 7 — Release preparation
Update README and What's New only for the actual release; update MDR/archive; assess migration need; obtain explicit approval before merge/deployment. Follow the existing Live Supabase migration-before-main rule if a migration is genuinely required.

## 5. Performance measurement principles

- Record browser/device, viewport, CPU/network throttling, browser version and cache state for each benchmark.
- Compare like-for-like cold and warm runs.
- Report compressed transfer sizes where available, not only repository raw file sizes.
- Separate network cache/storage from JavaScript heap/runtime memory.
- Record p50/p75 or multiple-run ranges where practical rather than relying on one run.
- Use browser performance traces/heap snapshots and real browser tests where tools permit.
- Label unavailable measurements and static estimates explicitly.
- Do not set arbitrary numeric targets before the Phase 0 baseline; establish owner-reviewable targets from evidence.

## 6. Permanent engineering rules

The MDR standing development rules are updated to require:
1. Lean shared application shell and on-demand feature modules.
2. Active-language and active-feature content loading only.
3. Indexed/partitioned dictionary retrieval as catalogue size requires, without full downloads for ordinary lookup.
4. Explicit differentiated caching for public immutable assets, public content and private account data.
5. Memory profiling and cleanup of unused datasets/duplicated structures where practical.
6. Repeatable before/after performance measurement across desktop/mobile and constrained conditions.
7. No regressions to unlimited free dictionary search, privacy, accessibility, account isolation or existing functionality.
8. Free/current infrastructure preference; no recurring paid services without approval.

## 7. Dependencies and safeguards

- Recheck U3.1.2 PR #24 and current production main before creating an application feature branch.
- Use a focused temporary feature branch from current main and the approved staging project for implementation.
- Do not touch production main or production Supabase without explicit approval.
- Do not provide a staging preview until implementation and internal verification are complete.
- Legal/privacy and licensing checks remain part of planning for any changed data processing or content distribution.
- PWA and native application distribution remain candidates for a later update, not U3.2.

## 8. Phase 0 static audit checkpoint (2026-11-30)

The read-only source audit is archived in `docs/conversation-archive/2026-11-30-u3-2-phase-0-static-audit.md`.

- Current `main`: `fc542722c57678d5df5bde26c96713a4fdce29e1`; PR #24 and #25 are both merged.
- `index.html` is 437,642 bytes / 4,370 lines. Its legacy classic-script references eagerly include 28 local content-data files (6,909,624 raw bytes) and 22 runtime JS files (530,154 raw bytes including the 59,993-byte mock adapter), plus two CSS files (34,929 raw bytes). Production `build.sh` strips the mock adapter, leaving an estimated 7,414,714 raw bytes across referenced local JS/CSS assets. These are Git source sizes, not compressed transfer or runtime measurements; the HTML itself is additional.
- The largest eager data sources are Malay dictionary translations (1,355,473 bytes), Malay learning-support translations (988,873), Chinese Flashcards (965,676), English dictionary (765,645), Malay dictionary (491,266), English expansion (488,826), Malay support overrides (405,471) and Chinese character data (371,566).
- The current content-package registry adapts already-loaded globals; the legacy bootstrap creates packages for all three languages. The manifests are descriptive and are not currently used as dynamic network loaders.
- Production build pruning from PR #25 is confirmed in source. Do not repeat a blanket dead-code audit; focus on eager runtime payload and data lifecycle.
- Real browser HAR/Performance trace, compressed transfer, startup/navigation timings, JS long tasks, heap, browser storage and deployed cache headers remain unmeasured/unverified in this environment.

## 9. Current status and next gate

Phase 0 is complete. The evidence includes the static architecture audit, twelve cold Lighthouse runs per profile, same-context cold/warm navigation, feature/course/translation navigation, three-language dictionary-search latency, repeated feature/language memory profiling and deployed cache-header inspection. Phase 1's module map, lifecycle/error/retry contract, privacy boundaries and rollback plan are complete in docs/UPDATE-3.2-ARCHITECTURE-DESIGN.md.

**Next gate:** Phase 2 implementation on a focused branch from current main. Start with a reversible classic-script-compatible feature loader and a standalone feature extraction. Keep the shared shell and Dictionary usable if a feature fails. No production main, production Supabase, deployment or preview handoff without the required owner approval. The benchmark branch is isolated and unmerged.

## 10. Verified performance tooling and run evidence (2026-11-30)

The tooling investigation is archived in docs/conversation-archive/2026-11-30-u3-2-browser-measurement-tooling.md. The generic public GitHub Actions run collection became accessible after the earlier specialized workflow helper failed to show push runs. The isolated branch perf/u3.2-baseline-runner now contains repeatable Lighthouse, layout-shift and Playwright feature/memory diagnostics. Latest tooling commit: e3384112ed9d2ce4959e82081b5ebb59b6c9619a.

Twelve Lighthouse runs per profile were collected across successful Actions runs [46347049056](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46347049056), [46349177383](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46349177383), [46349964508](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46349964508) and [46350404168](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46350404168). The same deployed HTML SHA was observed in all four workflow artifacts. The Playwright diagnostics completed in [run 46350437708](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46350437708), [run 46350731340](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46350731340) and [run 46350911878](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46350911878). Raw artifacts were downloaded and inspected.

The benchmark workflows are read-only and unauthenticated. They do not modify production source, Supabase, account data or Pages configuration. The baseline workflow now triggers on app-source changes on the isolated branch rather than every tooling/documentation commit. The feature diagnostic is separate and can be rerun without another Lighthouse batch.

## 11. Twelve-run cold Lighthouse baseline (2026-11-30)

Lighthouse CLI 12.8.2 ran on GitHub-hosted Ubuntu with HeadlessChrome 158. Mobile emulation: 412×823, Moto G Power 2022 user agent, 4× CPU slowdown, 150 ms RTT and approximately 1.47 Mbps download. Desktop emulation: 1350×940, 1× CPU slowdown, 40 ms RTT and 10 Mbps throughput. Each run cleared browser cache/storage; these are cold-navigation lab samples.

| Metric | Mobile p50 | Mobile p75 | Desktop p50 | Desktop p75 |
|---|---:|---:|---:|---:|
| Performance score | 53 | 60 | 64.5 | 65 |
| First Contentful Paint | 4,173 ms | 4,312 ms | 1,388 ms | 1,500 ms |
| Largest Contentful Paint | 5,127 ms | 6,125 ms | 1,708 ms | 1,767 ms |
| Speed Index | 4,341 ms | 4,667 ms | 1,388 ms | 1,500 ms |
| Total Blocking Time | 721 ms | 777 ms | 32.5 ms | 35 ms |
| Time to Interactive | 12,717 ms | 12,893 ms | 1,761 ms | 1,881 ms |
| Cumulative Layout Shift | 0 | 0 | 0.77 | 0.77 |
| Total byte weight | 1,807,596 B | 1,808,369 B | 1,807,748 B | 1,807,958 B |
| Network requests | 57 | 57 | 57 | 57 |

Mobile LCP is slow; the hero banner is the LCP element. Desktop CLS is consistently severe at 0.77. Lighthouse identifies body > main.wrap as the dominant shifted element; the trace confirms a large main-content reflow, but the exact initiating mutation still requires targeted root-cause tracing.

The landing page transfers about 1.81 MB and makes 57 requests, including 51 script requests. Scripts account for approximately 1.56 MB. Largest resources include Malay learning-support translations (196.3 KiB transferred), English dictionary (154.9 KiB), Malay dictionary translations (147.0 KiB), Chinese Flashcards (122.1 KiB), English expansion (110.8 KiB), Malay dictionary (103.0 KiB), Malay support overrides (71.7 KiB), Chinese character data (70.9 KiB) and Daily Learning runtime (63.5 KiB).

The inline app script is approximately 288.8 KB raw. Lighthouse estimates render-blocking savings of about 1.09 seconds mobile / 0.98 seconds desktop, 114 KiB unused JavaScript and 18 KiB unused CSS for this landing-page scenario. These are diagnostic estimates, not a blanket dead-code removal instruction.

The browser's automatic /favicon.ico request receives the HTML fallback (text/html, about 114.5 KiB transferred). A real favicon asset and explicit link should remove this duplicate HTML transfer.

## 12. Cold/warm, feature, memory and search diagnostics (2026-11-30)

Playwright Chromium 141.0.7390.37 ran against the public production site in a disposable unauthenticated context. Desktop profile: 1350×940, 40 ms RTT, 1.28 MB/s download, 1× CPU. Mobile profile: 412×823, device scale 1.75, 150 ms RTT, 204,800 B/s download, 84,375 B/s upload and 4× CPU.

| Measurement | Desktop | Constrained mobile |
|---|---:|---:|
| Cold DOM interactive | 1,715 ms | 9,582 ms |
| Warm DOM interactive | 452 ms | 2,108 ms |
| Cold transfer / decoded resources | 1.561 MB / 7.684 MB | 1.561 MB / 7.684 MB |
| Warm transfer | 15.9 KB | 15.9 KB |
| Warm responses | 52 × 304, 4 × 200 | 52 × 304, 4 × 200 |
| JS heap after forced GC | 29.4 MB | 31.2 MB |

The post-GC heap remained stable through three feature/course-switch cycles. DOM nodes increased from 1,097 to 1,103 and did not grow on each repeated cycle. This is Chromium JS-heap data, not whole-process or physical-device memory.

Feature navigation and course/translation switching generated zero additional network requests. This confirms feature runtimes and all language data are eagerly loaded before feature use. Under the constrained mobile profile, time-to-visible was 148 ms Lessons, 126 ms Quiz and 123 ms Flashcards; course switches were 123 ms Chinese, 87 ms Malay and 63 ms English. Desktop times were 85/78/62 ms for Lessons/Quiz/Flashcards and 30/17/17 ms for Chinese/Malay/English course switching.

Three dictionary-search runs per language under the constrained mobile profile measured 56–83 ms for Chinese 水, 42–58 ms for Malay air and 37–42 ms for English water. Desktop ranges were 15–19 ms, 13–14 ms and 10–11 ms respectively. These were client-side searches with no additional network requests or subscription gating.

## 13. Cache and delivery evidence

Browser responses for the largest language/content packages consistently included Cache-Control: public, max-age=0, must-revalidate, ETag validators and Content-Encoding: br (Brotli). No Age or CF-Cache-Status header was exposed, so internal Cloudflare edge-cache behaviour is not inferred.

A warm reload revalidated 52 resources with HTTP 304 and transferred about 15.9 KB. This is useful browser caching but still requires network revalidation on each navigation. The planned policy remains: HTML should revalidate; versioned immutable public application/content assets should use a long-lived immutable browser policy; private account data must remain account-scoped and outside shared public caches. Reconcile query-versioned and unversioned assets before applying immutable rules.

## 14. Phase 1 architecture design completed

The module map and loading contract are recorded in docs/UPDATE-3.2-ARCHITECTURE-DESIGN.md. Phase 1 is complete. Preserve classic-script compatibility during incremental extraction; introduce one idempotent loader with sequential dependencies, shared in-flight Promises, route-generation guards, inline error/retry states and deterministic listener/timer cleanup. Keep Quiz answer evaluation and private account data on the existing authenticated Supabase boundary. No database migration is expected for feature code splitting.

**Next:** Phase 2 feature extraction. No application source, production main, Supabase, production data or deployment settings have changed for U3.2.


## 15. Phase 2 — feature-level code splitting validated

**Status:** Implemented and automated regression-validated on the isolated branch `perf/u3.2-feature-splitting`; not merged to production. Latest branch revision: `9d32f7256c72bdb2c062c92cc47c023dec3ce0a2`.

The feature loader now loads Lessons, Daily Learning, Quiz, Flashcards/Games, Favorite Collections and Chinese stroke-order support only when their route/action is requested. It uses shared in-flight Promises, sequential dependencies, stylesheet reuse, retryable failures, inline error UI and route-generation checks. The Quiz and Lessons inline runtime blocks were extracted into separate classic scripts. A stable Dictionary placeholder reduces initial layout reflow.

Validation on the exact Pages preview revision:

- Chromium browser regression: 115 passed, 26 skipped, 0 failed.
- Node architecture/content regression: 191 passed, 0 failed, 0 skipped.
- Lesson typing integration: 13 passed; Quiz typing integration: 19 passed.
- Twelve-run mobile and desktop Lighthouse preview comparison completed successfully. p50/p75 mobile Performance score was 74/83, LCP 3.81/4.75 s, TBT 362/415.5 ms, CLS 0/0, total byte weight 1,549,948/1,550,043 bytes and 50/50 requests. Desktop Performance score was 93/94, LCP 1.47/1.57 s, TBT 11/11 ms, CLS 0/0, total byte weight 1,550,020/1,550,156 bytes and 50/50 requests.
- Compared with the Phase 0 production Lighthouse baseline (57 requests and about 1.81 MB), the feature preview shows about seven fewer requests and 14% lower initial byte weight. Mobile p50 LCP improved from 5.13 s to 3.81 s; desktop p50 Performance score improved from 64.5 to 93. These are separate lab workflow runs and should be treated as directional, not real-user guarantees. The preview build still contains preview-only support, so the exact numbers are not a production release measurement.
- A separate same-script layout-shift trace measured desktop CLS 0.19091 on production versus 0.000349 on the feature preview, with mobile CLS 0 on both. This trace is methodologically distinct from the Phase 0 Lighthouse CLS score of 0.77.
- Feature navigation and forced-GC diagnostics showed feature activation generally around 120–304 ms on first measured load and 18–81 ms on warm repeat navigation. Post-GC JS heap stayed around 10.6–10.9 MB across the short route-switch sequence; this is synthetic Chromium JS heap, not physical-device process memory.
- Sampled public assets still use `Cache-Control: public, max-age=0, must-revalidate`, Brotli and ETags. No cache policy has been changed.

The content-loader and incremental content-package foundations are present and unit-tested, but the current page still eagerly loads the language data scripts and uses the legacy bootstrap. Do not describe language/content data as lazy-loaded yet.

**Next: Phase 3 language/content lazy loading.** Wire the existing content loader into initial Dictionary startup and route-specific feature activation, then remove the eager language-data script tags and legacy bootstrap only after all English, Chinese and Malay course/translation combinations, saved-word attribution, Daily Learning, Lessons, Quiz, Games and retry/failure paths pass the browser suite. Keep Dictionary search free and unlimited.

No production main, Supabase, account data, or deployment settings were changed. No database migration is expected for this feature-only phase.
