# SwiftDictionary Update 3.2 — Performance and Scalability Plan

**Status:** Phases 0–6 are complete on isolated branch `perf/u3.2-feature-splitting`. Phase 7 release preparation is pending owner review and explicit approval before any production merge/deployment. No U3.2 application changes have been merged to `main`, deployed to production, or applied to production Supabase.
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


## 11. Verified production baseline and current preview comparison (2026-11-30)

This checkpoint supersedes the earlier statement that real browser measurements were unavailable. The Actions run-list route was found and the actual Lighthouse/runtime artifacts were downloaded and inspected.

### Measurement sources and conditions

- Production Lighthouse baseline: Actions run [46383371733](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46383371733), production source at `main` commit `fc542722c57678d5df5bde26c96713a4fdce29e1`.
- Latest feature-splitting preview Lighthouse comparison: Actions run [46401853218](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46401853218), preview source at `perf/u3.2-feature-splitting` commit `04bf8bb921343fdc5429d249c677023dda5d772e`.
- Both used Lighthouse CLI 12.8.2 / HeadlessChrome 158.0.0.0, 12 cold runs per profile, 412×823 Moto G Power 2022 emulation (4× CPU, simulated 150 ms RTT and ~1.47 Mbps download) and 1350×940 desktop emulation (1× CPU, simulated 40 ms RTT and 10 Mbps download). Browser cache/storage was reset for each Lighthouse cold run. These are synthetic lab results, not field-user data.
- Production runtime diagnostic: Actions run [46388533142](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46388533142), production URL.
- Preview runtime and layout-shift diagnostic: Actions run [46400901157](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46400901157), preview URL. Runtime diagnostics used the same script SHA `1f986e252beb257b041130db8f4f2c4c720a0b43` and Chromium 141.0.7390.37, with identical cold/warm browser profiles: desktop 1350×940, 40 ms latency, 1.28 MB/s download, 1× CPU; mobile 412×823, 150 ms latency, 204.8 KB/s download, 4× CPU. One cold/warm pair per profile; do not interpret these as multi-run percentiles.

### Lighthouse before/after (median and p75)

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

The current preview reduced Lighthouse total byte weight by approximately 73.7% and requests by 57.9% in both profiles. Mobile median LCP improved by approximately 46.8% and TBT by 88.5%; desktop median LCP improved by approximately 36.8%, with measured TBT at zero. The Performance score increased from 56 to 92 mobile and 65 to 98 desktop. These are lab comparisons across different run windows and Cloudflare edge locations, so treat them as strong directional evidence, not a guarantee of identical field-user gains.

### Cold/warm runtime and memory diagnostic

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

The single-pair diagnostic indicates about 76.1% less cold transfer, 78.5% less decoded resource data and 60% lower post-GC JS heap in the preview. Warm transfer fell from 15,900 to 6,300 bytes. Mobile long-task duration fell from 1,058 ms (4 tasks) to 235 ms (3 tasks). These are diagnostic snapshots, not p50/p75 measurements. The mobile and desktop profiles use separate emulated network/CPU settings; TTFB is not treated as an app-code improvement because the requests reached different Cloudflare edges (production IAD, preview DFW).

### Additional memory-retention signal

The preview diagnostic's repeated feature/course-switch cycle showed post-GC heap rising from approximately 3.9 MB immediately after cold load to approximately 10.4 MB by the third cycle on both desktop and mobile profiles. This is a single synthetic session, not proof of a leak, but it is a concrete retention signal. The current content loader retains loaded asset URLs, package promises and loaded language packages in module-level `Set`/`Map` structures, and legacy data scripts attach language arrays to `window`. Phase 5 should determine which of these references remain necessary after a course switch and design safe eviction without breaking saved data, navigation or active feature state.

### Cache-header observations

Production and preview HTML and sampled JS/CSS responses returned `Cache-Control: public, max-age=0, must-revalidate`. The sampled responses did not expose `Age` or `CF-Cache-Status`. This is evidence about observed responses only; it does not prove the absence of dashboard-level Cloudflare rules. Immutable versioned-asset caching remains an outstanding Phase 5 opportunity. No Cloudflare cache configuration was changed.

### Layout stability

The diagnostic measured desktop CLS of approximately 0.19091 on production and 0.000378 on the preview. Mobile CLS was reported as zero in both samples; the production mobile layout-shift entries were marked as having recent input, so this is not evidence of a mobile improvement. The preview also changed document/body overflow geometry; preserve layout and accessibility regression checks when finalizing the shell.

### Current regression gate and recovery point

The preview is not ready for owner handoff. The current branch head `04bf8bb921343fdc5429d249c677023dda5d772e` produced a failed full Chromium regression run [46401853288](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46401853288): 74 passed, 41 failed, 26 skipped. Several failures show the generic feature-load retry state on Lessons/Daily Learning and downstream empty lesson/Chinese catalogues. The new preview diagnostic also timed out while opening Lessons after its content assets returned HTTP 200. The precise JavaScript rejection was captured by the browser-console diagnostic: `TypeError: Invalid translation record: translation.languages: source and target languages must differ`. The English Lessons catalogue contains English→Chinese legacy translations, but the default English-course support language is English; the content package attempted to register the Chinese map as English→English. The same loader path also passed the Chinese legacy map regardless of the selected target, which could mislabel Chinese content as Malay translations.

A fix is now committed on the isolated branch:
- `c274121459bde89acd2e1c197612e0206662bc9e`: skip legacy translation registration when source and target language are identical.
- `d60313a653bbb840fa0b07100d451953a5883b9b`: choose the legacy lesson translation map for the actual target (English→Chinese, English/Chinese→Malay); same-language and embedded-translation pairs use an empty registry map.
- `3ed9ad608bcf05a06209cbbd37808cfdddfd4cb5`, `133f9e98066e6b37dd084bef0d05ff03dd8c32b6`, `dcfe8f8701386314bddce87e43ce7d006e13cd50`: add same-language/target-language tests and update the typing-asset assertion for lazy loading.
- `69f2a2944da55832b74d2c524b6b8f9414ba32eb`: give the preview a unique build-revision marker so benchmark workflows cannot mistake a stale Pages build for the current candidate.

The fix is **implemented but not yet validated**. New browser regression, preview Lighthouse and runtime diagnostic runs were queued/in progress at this checkpoint. Do not mark the Lessons blocker resolved until those runs pass and the preview reports the new revision marker.

The failing architecture job also contained an obsolete syntax check for the retired `js/core/legacy-content-bootstrap.js`; this check was removed on the feature branch. A targeted browser-test diagnostic was added to capture console/page errors during Lessons loading. The corresponding Actions runs were queued/in progress when this checkpoint was written. Their result must be inspected before changing the loader.

- Source implementation remains isolated on `perf/u3.2-feature-splitting`; no production main/Supabase/deployment changes were made.
- Phase 0 baseline evidence is complete.
- Phase 1 design is complete.
- Phase 2 feature splitting is implemented, but the current combined branch must pass the full regression gate.
- Phase 3 content lazy loading is underway; Lessons package/feature initialization is the current blocker.
- Phase 4 dictionary indexing, Phase 5 cache/memory refinements, and Phase 6 full before/after regression remain outstanding.


## 12. Phase 3 implementation recovery and regression checkpoint (2026-11-30)

The approach was simplified after the owner explicitly approved reducing Phase 0 to a lightweight audit and proceeding with implementation. No further benchmark infrastructure is being built. Existing baseline measurements remain available for later comparison.

### Implemented on the isolated feature branch

Current implementation branch: `perf/u3.2-feature-splitting`, latest checkpoint commit at the time of this entry: `cfacf50889f72410ec1c91c65ca58e352922208a`.

- Initial Dictionary data is loaded through the language content loader rather than eager data-script tags.
- Lessons, Daily Learning, Quiz, Games, Collections and Hanzi Writer feature runtimes are loaded on demand.
- Language-scoped content assets and translation support packs are requested only for the selected course/translation pair.
- English and Malay dictionary category-filter scripts are now loaded after their dictionary package has populated the shell's legacy handles. This avoids initialising category filters against empty dictionaries.
- Malay Daily Learning explicitly loads the Malay dictionary first because its Discovery catalogue is dictionary-derived.
- Malay Lesson, Quiz and Games support overrides are requested with the relevant feature assets.
- The Lessons Malay support-text lookup is rebuilt when any language's Lessons package becomes ready, including when Chinese content is loaded after the Lessons runtime.
- The old eager content bootstrap was removed from the candidate path. Incremental package merging is used instead of reconstructing a full legacy package.
- The failed browser run had exposed a real translation-registry issue: English→Chinese legacy lesson translations were being registered as English→English when English was the selected support language. The loader now skips same-language registration and selects the correct map for the requested target.

### Current validation

- GitHub Actions run [46415279572](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46415279572) passed the Node architecture/content and Quiz typing/security regression job.
- The Chromium feature-loading and account-flow browser regression job in that same run was still in progress when this checkpoint was written. The implementation is not yet declared regression-clean.
- The latest feature-splitting preview Lighthouse comparison and mobile layout-shift diagnostics are running separately. They are supplementary evidence, not a prerequisite for continuing implementation.
- The preview branch remains isolated. No production `main`, live Supabase data/schema, or deployment settings have been modified.

### Next work

1. Inspect the final Chromium regression result and its failure details if it does not pass.
2. Fix any actual loading/navigation regressions without weakening feature coverage or hiding failures behind updated static assertions.
3. Verify English, Chinese and Malay course switches, translation targets, Lessons/Daily Learning, Quiz, Games, saved words and Dashboard review paths.
4. Proceed to dictionary indexing and runtime memory/cache refinements only after the content-loading regression gate passes.

Do not create or present a staging preview until the implementation works and the full regression suite passes. Do not merge to `main` or change production Supabase without the owner's explicit approval.


## 13. Latest feature-preview performance comparison (2026-11-30)

A new 12-run Lighthouse comparison completed against the feature branch's Cloudflare Pages preview. The downloaded artifact's live HTML reports build revision `u3.2-lesson-translation-target-fix-01`, matching the implementation checkpoint. Source commit for this run: `a0984a285f32d8a11a80576d44e9315ba3f00c36`; subsequent `cfacf508...` changed regression tests only.

Workflow run: [46415113735](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46415113735). The same profiles and methodology described in Section 11 were used: 12 cold runs per profile, 412×823 Moto G Power 2022 emulation (4× CPU, 150 ms RTT, ~1.47 Mbps) and 1350×940 desktop emulation (1× CPU, 40 ms RTT, 10 Mbps). Lighthouse CLI 12.8.2 / HeadlessChrome 158.0.0.0.

### Latest preview results (median / p75)

| Metric | Mobile p50 / p75 | Desktop p50 / p75 |
|---|---:|---:|
| Performance score | 96.5 / 97 | 99 / 99 |
| FCP | 1,575 / 1,782 ms | 666 / 686 ms |
| LCP | 2,630 / 2,643 ms | 927 / 948 ms |
| Speed Index | 1,575 / 1,782 ms | 666 / 686 ms |
| TBT | 0 / 8 ms | 0 / 0 ms |
| TTI | 2,633 / 2,665 ms | 927 / 948 ms |
| Total byte weight | 476,406 / 476,467 bytes | 476,467 / 476,551 bytes |
| Requests | 24 / 24 | 24 / 24 |

Compared with the Phase 0 production baseline in Section 11, the latest preview is approximately 73.7% lower in total byte weight (about 1.81 MB to 0.476 MB) and 57.9% lower in request count (57 to 24). Mobile median LCP improved from about 5.12 s to 2.63 s; desktop median LCP improved from about 1.69 s to 0.93 s. The new run's mobile p50 Performance score is 96.5 versus production p50 56; desktop p50 is 99 versus production p50 65. These are lab measurements, not field-user guarantees.

### Runtime and layout diagnostics

The matching preview runtime diagnostic is [46415113853](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46415113853); it contains both the production and preview layout-shift traces and completed successfully. The separate mobile CLS workflow [46415113913](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46415113913) failed before collecting traces because it waited for a different preview build-revision marker (`u3.2-feature-splitting-cls-reserve-01`) than the actual deployed marker (`u3.2-lesson-translation-target-fix-01`). It is not used as measurement evidence. The successful runtime diagnostic reports:
- Desktop cold: ~374 KB transfer, ~1.65 MB decoded resource data, ~3.90 MB JS heap after explicit GC, 2 long tasks / 134 ms.
- Mobile cold: ~374 KB transfer, ~1.65 MB decoded resource data, ~3.93 MB JS heap after explicit GC, 1 long task / 63 ms.
- Warm repeat transfer was 6.3 KB on both profiles. Post-GC heap was ~4.01 MB desktop and ~4.05 MB mobile after the warm load.

The same-script layout trace reported desktop CLS 0.000378 on the preview versus 0.190911 on production. Mobile CLS was zero in both samples. The preview trace also shows the expected 15 px desktop width difference associated with a visible vertical scrollbar and body overflow returning to normal scrolling; keep browser navigation, viewport and overflow checks in the full regression gate.

Sampled preview HTML and JS/CSS responses still use `Cache-Control: public, max-age=0, must-revalidate`. No Cloudflare cache policy was changed. These results demonstrate that lazy loading has materially reduced initial payload, but they do not replace the pending full Chromium feature/account-flow regression.

**Current release gate:** Node architecture/content and Quiz typing/security regression passed in run [46415279572](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46415279572). Its Chromium feature-loading/account-flow job was still running at this checkpoint. Do not declare Phase 3 complete or present the preview until that browser job passes.


## 14. Late Malay Daily Learning dependency correction (2026-11-30)

A further course-switch review found an important case not guaranteed by the initial route tests: Daily Learning can be loaded while English is active, then the user can switch to Malay later. In that sequence the Malay dictionary arrives before the Malay Daily Learning catalogue, so listening only for the dictionary-ready event is too early to rebuild the dictionary-derived Discovery pool.

The isolated branch now refreshes Malay Discovery when either the Malay dictionary package or the Malay Daily Learning package becomes ready, provided both source datasets are present. The follow-up test asserts this late-loading event path. Latest code/test commit: `c425fa37f496318401db7c7fe07552d0e4b6a493`.

GitHub Actions run [46416894577](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46416894577) is the new full regression gate for this exact commit; its Node and Chromium jobs were pending when this entry was written. Do not treat the previous browser job as final validation because it was cancelled when this additional dependency correction was committed.


## 15. Feature-loading regression fixes and latest preview comparison (2026-11-30)

The first full Chromium regression of the feature-split branch exposed several integration issues that the earlier static checks did not catch. These were addressed in the isolated feature branch:

- Preserve Beginner / Intermediate / Advanced group identity when flattening English, Chinese and Malay permanent lesson records into the package schema. Without this, Lessons filtered every record out by difficulty.
- Synchronise `SWIFT_ACTIVE_COURSE` and `SWIFT_ACTIVE_TRANSLATION` after account preference hydration, then resolve the account-selected dictionary package. If Dictionary is currently visible, use its normal sequenced loader so a stale first-course request cannot leave the page in a permanent loading state.
- Daily Learning now ensures the package for the language returned by persisted account preferences before building its snapshot. Dashboard replay also loads the activity's original language package and resolves the content in that language.
- Flashcard game start now awaits the active course and translation package before building the deck, preventing a rapid course switch from starting with stale or incomplete cards.
- Browser tests that inspected eager globals were updated to wait for their feature/language package or inspect the package API. Malay lesson difficulty grouping has direct Node regression coverage.

Latest Node architecture/content and Quiz typing/security regression: [run 46423930612](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46423930612) — passed. The full Chromium browser regression in that same run was still executing at the time of this entry; do not mark the browser gate complete until it finishes successfully.

### Latest 12-run preview comparison

The latest completed 12-run comparison is [46425286659](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46425286659), run against the newer feature-splitting candidate. Results vary from the preceding 12-run sample, so the report preserves both checkpoints rather than implying a perfectly stable lab score. The repeated cold-run Lighthouse medians / p75 values were:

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

This remains approximately 74% lower in initial transferred byte weight and 58% fewer requests than the Phase 0 production baseline. The latest mobile LCP is around 2.80 s, and desktop LCP around 1.09 s (p50). The corresponding p50 reductions from Phase 0 are about 45% on mobile and 36% on desktop. The preceding comparison [46423632058](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46423632058) was faster (mobile 2.62 s / desktop 0.895 s); investigate repeated-run variance before setting a release performance claim. The candidate has zero CLS in these repeated Lighthouse runs. These are controlled lab results, not a guarantee of field performance.

The full browser suite remains the release gate; no production code, main branch or Supabase data has been changed.


## 16. Malay feature-slice support and package readiness correction (2026-11-30)

The next full browser run reduced the remaining failures to five, all within Malay support/Flashcards paths. Investigation found two causes:
1. The shared Malay support override file returned early unless Quiz support had loaded. Under feature-scoped loading, Lessons or Flashcards may be the first feature requested. The override is now safe without Quiz data, exposed as an idempotent re-apply function, and called after each feature's Malay support assets load.
2. The content loader's `isLoaded()` check was returning true as soon as a package request entered the in-flight map. It now tracks successfully completed packages separately and only reports true after assets, package merge and any dictionary-specific filter setup have completed.

A Node regression test now verifies the in-flight/completed distinction. The initial browser run [46425315318](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46425315318) exposed a stale Flashcards content-statistics snapshot; this was subsequently fixed and covered by the final regression described in Section 17.

## 17. Final Phase 3 lazy-loading regression and compatibility fixes (2026-11-30)

The final Phase 3 regression pass exposed two integration problems that were corrected before closing the phase:

1. **Flashcards support data loaded after its runtime:** Malay dictionary and support-language data are loaded lazily after the Flashcards runtime in some navigation sequences. Flashcards had captured empty support lookups and zero-valued audit counts at script initialization. It now invalidates the Malay glossary and support lookup caches when the corresponding `swiftdictionary:content-package-ready` event arrives. The QA-facing `contentStats` object is computed lazily and invalidated on subsequent package readiness, so it reflects the loaded package rather than the initial shell state.
2. **Repeated style injection:** Flashcards searched for its stylesheet node inside the page root even though the node is appended to `document.head`. The guard now uses `document.getElementById("flashcardsStyles")`, preventing duplicate style elements during repeated render/course changes. The browser regression records the computed panel styles to make future failures diagnosable.

Related compatibility work aligned the shared Malay support override asset URL to `3.0.0-ms5` across dictionary/lesson/quiz/Flashcards package definitions; aligned the Cloudflare build-time cache-busting rewrites with the current `feature-loader`, Daily Learning and Flashcards asset versions; and updated the Flashcards static compatibility script to inspect the lazy content loader rather than expecting eager script tags in `index.html`. The static Flashcards compatibility check is now part of the CI gate.

**Final validation:** [GitHub Actions run 46429385990](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46429385990) completed successfully:
- Node architecture/content/Quiz/security regression: **199 passed, 0 failed**; Flashcards static compatibility check and Cloudflare build-routing checks passed.
- Chromium feature-loading and account-flow regression: **115 passed, 0 failed**.
- The formerly failing Flashcards panel-style and Malay lazy-support paths both passed.

The isolated implementation is now Phase 3-complete. This is not a release or production deployment: `main`, the live Cloudflare Pages site and production Supabase remain unchanged. Proceed to Phase 4 on the isolated performance branch.
## 18. Phase 4 dictionary-search model selection (2026-11-30)

A reproducible V8 microbenchmark is maintained at `tests/performance/benchmark-dictionary-search.mjs` and runs as an informational CI step with result-parity assertions. It uses the current production dictionary records and actual language adapters to compare the existing filter-and-sort-per-query path with a precomputed, sorted search index. A trigram-posting alternative was also evaluated separately. The query corpus included English substring search, Chinese character and pinyin search, and Malay root/derived-form search. All candidate result lists matched the existing adapter search semantics exactly for the tested queries.

### Current catalogue measurements

| Course | Entries | Existing per-query filter + sort | Precomputed fields + sorted rows | Speedup | One-time index build | Normalized text payload estimate |
|---|---:|---:|---:|---:|---:|---:|
| English | 1,316 | 1.756 ms | 0.141 ms | 12.4× | 3 ms | 19.1 KB |
| Chinese | 725 | 5.475 ms | 0.102 ms | 53.9× | 7 ms | 6.7 KB |
| Malay | 650 | 3.797 ms | 0.081 ms | 46.7× | 4 ms | 12.5 KB |

### Projected 20× catalogue simulation

| Course | Simulated entries | Existing per-query filter + sort | Precomputed fields + sorted rows | Speedup | One-time index build |
|---|---:|---:|---:|---:|---:|
| English | 26,320 | 35.733 ms | 2.625 ms | 13.6× | 73 ms |
| Chinese | 14,500 | 112.989 ms | 2.033 ms | 55.6× | 141 ms |
| Malay | 13,000 | 74.717 ms | 1.533 ms | 48.7× | 97 ms |

These are isolated V8 microbenchmark averages, not real-device or field measurements. The 20× fixtures replicate real records to scale iteration cost; they are not a claim about future dictionary content distribution. The precomputed approach adds only the normalized search strings shown above at current sizes and moves sorting/index construction to course-package activation rather than every keystroke.

A trigram posting index was also measured and was faster still, but it requires additional Maps/Sets and posting storage whose actual heap overhead was not measured. The precomputed linear index is already below roughly 3 ms/query in the 20× simulation, so the extra trigram complexity is not justified now. Network sharding/prefix-range retrieval is also deferred: it risks changing the current substring-search contract and adds request/manifest complexity while current catalogues are small. Revisit partitioning when actual catalogue transfer, parse time, heap or interaction measurements show it is needed.

### Phase 3 preview performance comparison

The latest 12-run preview comparison [46429364511](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46429364511) completed successfully on the Phase 3 candidate:

| Metric | Mobile p50 / p75 | Desktop p50 / p75 |
|---|---:|---:|
| Performance score | 92.5 / 93.25 | 98 / 99 |
| First Contentful Paint | 2,540 / 2,549 ms | 698 / 716 ms |
| Largest Contentful Paint | 2,711 / 2,741 ms | 991 / 1,100 ms |
| Total Blocking Time | 13 / 22 ms | 0 / 0 ms |
| Cumulative Layout Shift | 0 / 0 | 0 / 0 |
| Time to Interactive | 3,827 / 3,975 ms | 991 / 1,100 ms |
| Total byte weight | 476,886 / 476,902 bytes | 476,642 / 476,845 bytes |
| Network requests | 24 / 24 | 24 / 24 |

Compared with the Phase 0 production baseline (about 1.81 MB and 57 requests), the preview transfers about 73.7% fewer bytes and makes about 57.9% fewer requests. Median LCP is about 47% lower on the mobile profile and 41% lower on desktop. These remain controlled lab results, not guarantees for every device/network.

**Phase 4 implementation status:** the precomputed search-index module and integration have been added to `perf/u3.2-feature-splitting`; Node and browser validation for this new Phase 4 code is pending. Preserve the existing substring/pinyin/morphology semantics and do not mark Phase 4 complete until those gates pass.

## 19. Phase 4 dictionary-index validation (2026-11-30)

The precomputed dictionary search index and its compatibility fallback have now passed the complete architecture/content and browser regression gates on the isolated performance branch.

- Full validation: [GitHub Actions run 46438255766](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46438255766), source/workflow checkpoint `8f4611aa85089e4af67c22538c64233ccc79562b`.
- Node architecture/content/security/Quiz suite: **201 passed, 0 failed**.
- Chromium feature-loading/account-flow suite: **116 passed, 0 failed**.
- The focused lazy feature-loading/account-flow scenario was also repeated ten times in browser run [46438052270](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46438052270): **10 passed**.
- The index retains the tested English substring, Chinese character/pinyin and Malay root/derived-form result semantics. The Node benchmark remains informational and records parity as an assertion; it is not a field-performance guarantee.
- The compatibility path remains available if an adapter/index cannot be built. The dictionary remains unrestricted and does not require remote search requests or a new paid service.

**Phase 4 decision:** use the precomputed in-memory sorted index at current and projected catalogue sizes. Do not add trigram posting maps or network sharding now: the measured 20× simulation remained below roughly 3 ms/query for the selected approach, while the alternatives add memory/request complexity without a demonstrated current need. Phase 4 is complete on the isolated branch.

**Next:** Phase 5 — differentiate cache policy by asset/data class and profile long-session memory, duplicate structures, listeners and course/feature switching. No cache headers, Cloudflare Pages settings, production files or production services have been changed as part of this validation.


## 20. Phase 5 cache policy and memory diagnostics (2026-12-01)

Phase 5 has now moved from proposal to isolated-preview validation. The full archive and run evidence are in `docs/conversation-archive/2026-12-01-u3-2-phase5-cache-and-memory-validation.md`.

### Regression gate
- U3.2 feature-loading browser suite: 12 tests repeated three times, **36 passed / 0 failed** in [run 46566890555](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46566890555).
- Late Malay switch test: after Daily Learning is loaded in English and the learner switches to Malay, the runtime reports 650 Malay dictionary entries and 93 source / 93 merged Malay Discovery records. This verifies the late dictionary and Daily Learning package-ready sequence.
- Architecture/content/Quiz typing/security regression: **204 passed / 0 failed** in [run 46566916463](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46566916463).
- Static cache-policy tests cover HTML revalidation, no-store Supabase configuration, explicit version tokens, and non-overlapping header patterns.

### Cache policy
The branch `_headers` now specifies:
- HTML routes: `no-cache, must-revalidate`.
- Versioned JS/CSS/SVG assets, including nested `/js` and `/data` assets: `public, max-age=31536000, immutable`.
- Generated `supabase-config.js`: `no-store`.

Removed overlapping `/js/*` and `/data/*` rules because Cloudflare Pages `/*.js` already matches nested paths; overlapping Cache-Control rules can concatenate duplicate directives. The hero banner SVG is now versioned and SVG assets use the immutable policy.

Preview verification [run 46566903361](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46566903361), artifact [15448996492](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46566903361/artifacts/15448996492), confirmed root HTML revalidation, immutable JS/CSS/language data/SVG, and Supabase config no-store. Sampled assets returned ETags and Brotli. After SVG caching, the warm diagnostic recorded 909 bytes of transfer and 24 response events, all 200; the earlier one-off banner 304 disappeared.

### Memory and runtime profile
Same Chromium 141 desktop/mobile diagnostics were run against production and the isolated preview:
- Cold preview transfer ~376 KB versus production ~1.56 MB.
- Decoded resource bodies ~1.66 MB versus production ~7.69 MB.
- Post-GC cold JS heap ~4.2 MB versus production ~9.7 MB.
- Preview starts with 23 resource entries versus production 55.
- Preview cold startup had one long task per profile (about 161 ms desktop / 61 ms mobile), versus 3 / 5 production tasks in the same diagnostic.

The preview was profiled through five feature/course-switch cycles. After cycle five, post-GC heap was ~11.79 MB desktop and ~11.78 MB mobile; after opening Chinese stroke order it was ~11.94 / ~11.86 MB. DOM nodes stayed around 2,205, and no new network transfer occurred in cycle five. There were no browser console/page errors. Heap growth reflects first-use loading of feature/language packages and stabilises; no evidence justifies aggressive package eviction. Retain loaded content to support fast warm course switching.

First feature activation is slower by design because code/content is deferred until first use (constrained-mobile first Lessons ~2.03 s, Quiz ~466 ms, Flashcards ~383 ms); warm repeat feature navigation is generally ~85–165 ms. This is the trade-off for much faster Dictionary startup and a smaller initial payload.

**Phase 5 decision:** cache policy and long-session memory review are complete on the isolated branch; do not add memory eviction without a new measured retention problem. The 12-run Lighthouse preview comparison for build marker `u3.2-phase5-cache-mem-validation-03` is complete and recorded in Section 21. Phase 6 full before/after feature/account regression is now the active gate.

No production main, production Supabase, production data, or Cloudflare dashboard cache settings have been changed.


## 21. Phase 5 final performance comparison and Phase 6 regression gate (2026-12-01)

### Latest repeated Lighthouse comparison

The 12-run-per-profile preview comparison completed successfully in [Actions run 46565981857](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46565981857), on feature candidate commit `df2072aca7b2ab77f2fe61998cab7a06951f174e` and Pages build marker `u3.2-phase5-cache-mem-validation-03`. Lighthouse CLI 12.8.2 / HeadlessChrome 158 ran 12 cold mobile and 12 cold desktop samples using the same profiles as the Phase 0 baseline.

| Metric | Mobile p50 / p75 | Desktop p50 / p75 |
|---|---:|---:|
| Performance score | 97 / 97 | 99 / 100 |
| First Contentful Paint | 1,698 / 1,721 ms | 646 / 709 ms |
| Largest Contentful Paint | 2,465 / 2,520 ms | 734 / 1,004 ms |
| Speed Index | 1,698 / 1,721 ms | 646 / 709 ms |
| Total Blocking Time | 0 / 6 ms | 0 / 0 ms |
| Cumulative Layout Shift | 0 / 0 | 0 / 0 |
| Time to Interactive | 2,508 / 2,687 ms | 734 / 1,004 ms |
| Total byte weight | 478,703 / 478,842 bytes | 478,672 / 478,696 bytes |
| Network requests | 25 / 25 | 25 / 25 |

Relative to the Phase 0 production Lighthouse baseline (about 1.81 MB and 57 requests), this candidate reduces initial byte weight by approximately 73.5% and request count by 56.1%. Mobile median LCP improves from 5,127 ms to 2,465 ms (about 51.9%); desktop median LCP improves from 1,685 ms to 734 ms (about 56.4%). Both profiles have zero measured CLS in this sample. These are controlled lab comparisons, not real-user guarantees; the feature preview uses a separate Pages hostname and the figures are not a production deployment measurement.

### Phase 6 regression validation

The existing architecture/content suite passed 204 tests in [run 46566916463](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46566916463). The broad Chromium regression suite and focused feature/course-switch checks have passed on the Phase 5 code checkpoint; targeted tests also passed for late Malay Daily Learning switching, localized and aggregate-only Daily Application handling, Chinese Lessons and course-separated progress, English permanent lesson expansion, Free/Premium Daily Learning allowances and globally consistent Discovery allowances.

To avoid the previous CI gap where the main browser job repeated only the Flashcards style smoke test, the validation workflow has been expanded to run the complete Playwright browser suite followed by the ten-repeat Flashcards smoke test. The full run for the latest branch revision is [run 46570918737](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46570918737): Node architecture/content/security/Quiz regression **204 passed, 0 failed**; complete Chromium browser suite **118 passed, 0 failed**; repeated Flashcards styling smoke **10 passed, 0 failed**. Both jobs passed on the latest branch revision. Phase 6 is complete.

The latest branch-only workflow change does not alter application runtime code. No production main, production Supabase, production data or Cloudflare Pages settings have been changed.


## 22. Phase 6 completed — full regression and performance comparison (2026-12-01)

The latest full validation run [46570918737](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46570918737) passed on branch revision `99922bdf90031576119901113a81ede2dacc52c5`:

- Node architecture/content/security/Quiz regression: **204 passed, 0 failed, 0 skipped**.
- Complete Chromium browser regression suite: **118 passed, 0 failed**.
- Additional repeated Flashcards home styling smoke: **10 passed, 0 failed**.
- The dictionary search benchmark ran as an informational step and all tested indexed-search result-parity assertions passed.
- Targeted browser regressions for late Malay Daily Learning switching, localized/aggregate-only Daily Application, Chinese Lessons and course-separated progress, English permanent lesson expansion, Free/Premium Daily Learning allowances and global Discovery allowances also passed in their individual workflow runs.

The full-browser workflow now runs the complete Playwright suite before the repeated Flashcards smoke. This closes the prior validation gap in which the generic Chromium job only repeated one Flashcards scenario.

### Phase 7 — release preparation (not yet approved for production)

Implementation and test validation are complete on the isolated feature branch. Remaining release-preparation tasks are a final source diff and secret/configuration review, verify the preview is on the validated application revision, confirm there are no required Supabase migrations, prepare README and What's New changes for the actual release, and present the exact merge/deployment plan for owner approval.

No production main, production Supabase, production data or production Cloudflare Pages settings have been changed. Do not merge, deploy, or apply migrations without explicit approval.


## 23. Phase 7 source and release-readiness review (2026-12-01)

The final source comparison was performed against production `main` at `fc542722c57678d5df5bde26c96713a4fdce29e1` and feature branch revision `99922bdf90031576119901113a81ede2dacc52c5`.

- 65 changed files: 22 application/runtime files, 31 test files, 7 CI workflows and 5 other assets/configuration files.
- No `supabase/migrations/**` files are changed; no database migration is required for this feature-only update.
- No `.env`, credential or secret-named files are changed.
- The generated Supabase client config remains environment-specific at Cloudflare build time; non-`main` previews route to the approved staging project, while `main` routes to production. The generated config is explicitly `no-store`.
- Cache rules were verified on the Pages preview: HTML revalidation, immutable versioned public JS/CSS/SVG, and no-store Supabase configuration.
- README and What's New source files have not been changed yet; they will be updated with the actual release and not prematurely on an isolated branch.
- The feature branch is 361 commits ahead of `main`, 0 behind, with no open PR. Because the work was developed through many small isolated commits, recommend a **squash merge** if/when the owner approves production integration, to keep the production history concise.

**Phase 7 preparation is complete; production integration is not authorized by this work request.** No PR was opened, no production main commit was created, no Cloudflare production deployment was triggered, and no production Supabase operation was performed. The next action requires the owner's explicit approval to open/merge the release PR and deploy.


## 24. Phase 7 release readiness and owner approval (2026-12-01)

The owner has approved the U3.2 release preparation and merge to production `main`. The final runtime/layout diagnostic workflow completed successfully in [run 46572841509](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46572841509); its artifact is `u3-2-runtime-and-layout-shift-diagnostics`.

### Final synthetic runtime diagnostic

The run used Chromium 141, an unauthenticated synthetic session, one disposable browser context per profile, CDP network/CPU throttling and explicit garbage collection for heap observations. These are lab measurements, not real-user telemetry.

| Measure | Desktop | Constrained mobile |
|---|---:|---:|
| Cold initial transfer | 375,594 bytes | 375,851 bytes |
| Cold resources | 23 | 23 |
| Cold decoded resource bodies | 1,656,364 bytes | 1,656,364 bytes |
| Cold load event end | 944 ms | 3,317 ms |
| Warm reload transfer | 909 bytes | 909 bytes |
| Warm load event end | 186 ms | 888 ms |
| First Lessons activation transfer | 146,988 bytes | 146,854 bytes |
| First Quiz activation transfer | 16,148 bytes | 16,106 bytes |
| First Flashcards activation transfer | 32,894 bytes | 32,838 bytes |

The diagnostic confirmed that feature assets are requested on first use and repeat navigation is served from the browser cache without repeat transfer in the measured sequence. The preview response-header sample showed immutable caching for versioned public assets, HTML revalidation, and `no-store` for generated Supabase configuration.

Dictionary search completed without errors in all three tested languages: desktop 7–10 ms; mobile 21–29 ms across the repeated sample. Preview layout-shift capture recorded desktop CLS 0.00038 and mobile CLS 0 for shifts not associated with recent user input. The production comparison capture recorded desktop CLS 0.1909; mobile shifts were associated with recent input and therefore did not contribute to CLS. This is a controlled single-session diagnostic, not a Lighthouse or field-data replacement.

The hosted Dashboard section measurements were skipped because the disposable mock account was unavailable on the Pages preview. The existing local authenticated/mock browser regression suite covers Dashboard navigation and collections, but no hosted Dashboard tab timing is claimed.

### Release review

- Full latest application regression passed in [run 46570918737](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46570918737): 204 Node tests, 118 Chromium browser tests and 10 repeated Flashcards smoke tests; zero failures.
- No `supabase/migrations/**` files are included in the U3.2 application diff. No Live Supabase migration or production database change is required.
- No credential or secret files are included in the application diff. Cloudflare Pages remains the sole production deployment platform; the existing build routes `main` to production and feature previews to the approved staging environment.
- README and What's New release content are being updated for version 3.2.0 before the PR is opened.
- Application branch: `perf/u3.2-feature-splitting`; latest source commit at diagnostic completion: `0dc6e80d2ac4f0d64fbe2ddf77feb8706d996709`.
- The branch is 362 commits ahead and 0 behind current `main`; use a squash merge to keep production history concise.

**Owner approval and merge:** 2026-12-01 — owner requested that the new performance safeguards be added to the standing development rules, made the highest-priority MDR reading, and approved merging U3.2 to `main`. PR #27 was squash-merged as `70d0a0c42a85f7356beade86329c23db9c399386`. The merge-triggered Cloudflare Pages production deployment check is pending independent confirmation. No Supabase migration was applied or required.

**Recovery point:** production `main` at `75197ee8d07057e46db1a7d5d80843cedde6fb02` (README release-status follow-up after the squash merge); original application branch `perf/u3.2-feature-splitting` at `0dc6e80d2ac4f0d64fbe2ddf77feb8706d996709`; docs branch `docs/master-development-record`.
