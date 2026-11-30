# SwiftDictionary Update 3.2 — Performance and Scalability Plan

**Status:** Phase 0 complete — static architecture audit, six-run mobile/desktop Lighthouse baseline, and deployed response-header sampling verified. Phase 1 application-shell/module-boundary design is complete; Phase 2 feature extraction is next.  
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

Phase 0 static architecture audit and initial public-landing-page lab baseline: complete. Six cold Lighthouse runs per device profile and deployed response-header samples are recorded below. Warm-cache navigation, authenticated feature navigation, interaction latency and heap/memory snapshots remain unmeasured and are explicitly deferred to the relevant implementation/regression phases. No application code, database, production branch or deployment was changed. Phase 1 can now define safe module boundaries, loading lifecycle, error/retry contracts and rollback.


## 10. Phase 0 browser-measurement tooling checkpoint (2026-11-30)

The browser automation feasibility investigation and isolated Lighthouse runner are documented in `docs/conversation-archive/2026-11-30-u3-2-browser-measurement-tooling.md`.

- Existing `playwright.config.js` configures Chromium and `@playwright/test`, but no root package manifest or lockfile was found at the checked paths. The existing browser-test directory could not be enumerated with the available GitHub connector, so test coverage and installability are not yet established.
- No general Actions workflow/run-list or dispatch capability is exposed through the available connector. No status check is currently reported for the new runner commit; its execution is unverified.
- A read-only Lighthouse workflow was prepared on `perf/u3.2-baseline-runner` (latest commit `12d0c8c73939fd7944759ef34a2d78739c5528a3`). It is scoped to that branch/manual dispatch, targets the public production URL without modifying it, collects three mobile and three desktop runs, produces median lab metrics and captures repeated HTML/asset response headers. Raw reports are retained as a workflow artifact for 30 days.
- The current environment cannot itself open the Pages hostname or execute browser/network requests, so no live headers or measured performance values are claimed.
- This runner covers the initial public landing page only. It does not yet measure authenticated feature navigation, course switching, browser heap snapshots or long-session memory.

**Next gate:** verify a successful GitHub Actions run and inspect its raw artifact before calling the baseline measured. If workflow execution cannot be verified, change the collection route rather than claiming success. Keep Phase 0 open until delivery-header and desktop/mobile baseline evidence is recorded; then complete Phase 1 boundaries and rollback planning. No application code, production main, Supabase or production deployment has been changed.


### Draft PR trigger verification follow-up (2026-11-30)

A draft validation PR, [#26](https://github.com/WhiteWingCat/swiftdictionary/pull/26), was opened from `perf/u3.2-baseline-runner` with the workflow also listening for pull requests targeting `main`. It remains unmerged. The available connector returned no workflow runs and no combined status checks for its head commit; the workflow has therefore not been verified as executed. No performance figures or response-header evidence are available. See the conversation archive for details. Keep Phase 0 open and do not merge this draft PR until its execution and artifacts can be verified.

The temporary draft PR #26 was closed without merging because no workflow run/status could be verified; the isolated benchmark branch remains available for diagnosis. No production preview or main-branch merge is being pursued from that PR.


## 11. Verified Phase 0 browser baseline (2026-11-30)

The isolated Lighthouse runner executed successfully twice against the public production URL, with three mobile and three desktop cold-navigation runs in each workflow. The two successful runs were:
- Push run: [GitHub Actions run 46343060573](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46343060573), runner commit `12d0c8c73939fd7944759ef34a2d78739c5528a3`.
- Draft-PR validation run: [GitHub Actions run 46343283010](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46343283010), runner commit `5a7213ee54a0a96c84899984875e349ef6eb2986`; PR #26 was closed without merging after validation.

Both runs completed all Lighthouse, header-capture, summary and artifact-upload steps successfully. Raw artifacts were downloaded and inspected. Lighthouse CLI 12.8.2; GitHub-hosted Ubuntu runner; emulated mobile viewport 412×823 (Moto G Power 2022 user agent, 4× CPU slowdown, simulated 150 ms RTT and ~1.47 Mbps download); emulated desktop viewport 1350×940 (1× CPU, simulated 40 ms RTT and 10 Mbps throughput). Each Lighthouse run clears browser cache/storage before navigation, so these are cold-load samples, not warm-cache tests.

**Combined six-run medians and observed ranges:**

| Metric | Mobile median (range) | Desktop median (range) |
|---|---:|---:|
| Lighthouse Performance score | 56.5 (52–70) | 64 (61–67) |
| First Contentful Paint | 4,914 ms (2,831–5,543) | 1,454 ms (1,255–1,704) |
| Largest Contentful Paint | 5,651 ms (4,007–6,024) | 1,671 ms (1,605–1,801) |
| Speed Index | 4,914 ms (3,101–5,543) | 1,454 ms (1,255–1,704) |
| Total Blocking Time | 470 ms (373–598) | 16 ms (10–29) |
| Time to Interactive | 12,616 ms (12,049–12,870) | 1,714 ms (1,666–1,855) |
| Cumulative Layout Shift | 0.03 (0–0.06) | 0.77 (0.77–0.77) |
| Total transferred byte weight | 1.81 MB (1.807–1.808 MB) | 1.81 MB (1.808–1.809 MB) |
| Network requests | 57 (57–57) | 57 (57–57) |

The desktop CLS result is consistently severe and is a high-priority regression target. Lighthouse attributes the dominant shift to `body > main.wrap`; the precise initiating DOM mutation still needs tracing during the layout-stability work. Mobile LCP is also slow and variable. Its LCP element is the hero banner; the first run's LCP breakdown attributes 62% of the time to load delay and 23% to render delay.

**Initial payload and blocking evidence:**
- The landing page makes 57 requests, including 51 script requests. Lighthouse's resource summary attributes approximately 1.56 MB transferred to scripts.
- The page transfers about 1.81 MB total on both profiles. Major initial data packages include Malay learning-support translations (~201 KB), English dictionary (~159 KB), Malay dictionary translations (~150 KB), Chinese Flashcards (~125 KB), English expansion (~114 KB), Malay dictionary (~105 KB), Malay learning-support overrides (~73 KB) and Chinese character data (~73 KB).
- The inline application script in `index.html` is approximately 288.8 KB and contains about 132 top-level function declarations spanning Dictionary, Lessons, Quiz, Dashboard/Profile and shared account/language logic. The document has 52 script tags, including that large inline script; the production build removes the mock-testing script, but the remaining language/feature scripts are still eagerly referenced.
- Lighthouse estimates render-blocking savings of about 1,270 ms on mobile and 850 ms on desktop. It estimates about 114 KiB of unused JavaScript and 18 KiB of unused CSS in the landing-page scenario. These are lab audit estimates, not a blanket instruction to delete source files.
- The browser automatically requests `/favicon.ico`; the deployed response is HTTP 200 with `text/html` and about 117 KB transferred, matching the HTML fallback rather than a favicon asset. No explicit favicon link or root favicon asset was found in the inspected source. This is an avoidable request/payload issue to correct in the application work.

**Deployed response-header sample:**
- The HTML document and seven sampled local JS/CSS assets returned `Cache-Control: public, max-age=0, must-revalidate`.
- Sampled CSS/JS assets returned ETags. The captured responses did not expose `CF-Cache-Status`, `Age` or `Content-Encoding`; do not infer Cloudflare edge-cache behaviour or compression from these missing headers.
- This sample supports a cache-policy review; it does not establish the full Pages cache configuration for every path.

**Phase 0 measurement limits:** these are synthetic lab measurements from GitHub-hosted runners, not the owner's own hardware/network and not CrUX field data. The landing-page run does not cover authenticated Lessons/Quiz/Games/Dashboard navigation, course switching, warm-cache interaction latency, browser heap, storage growth or long-session memory. Those measurements remain required in Phase 6 and must not be inferred from this baseline.

**Architecture direction for Phase 1:** preserve a small shared shell for route selection, global course/translation preferences, authentication/age-gate/session ownership and common UI services. Move Dictionary, Lessons, Daily Learning, Quiz, Games and Dashboard/Profile engines behind explicit feature boundaries. Treat language datasets as separate public content packages and load only the selected course plus the active feature's required catalogue. Keep secure account data and authenticated Quiz RPC paths separate from public static content. Introduce a single idempotent feature loader with explicit loading/ready/error/retry states, cancellation or stale-response guards, and deterministic teardown for listeners/timers/large in-memory references. Keep legacy global-script compatibility during incremental extraction rather than converting all files to ES modules in one risky step.

**Initial evidence-based priorities:** (1) investigate and correct desktop layout shift; (2) reduce eager initial language/feature payload and parser-blocking script work; (3) improve mobile LCP and startup; (4) define immutable-versioned asset caching while keeping HTML revalidated and all account-specific responses private; (5) add a real favicon asset to eliminate the HTML fallback request. Numeric release targets should be set after Phase 1's feature-specific scenarios and the first optimization slice establish comparable measurements.

No application source, production `main`, Supabase project, production data or deployment settings were modified by the baseline run.

## 12. Phase 1 architecture design completed (2026-11-30)

The detailed module map and loading contract are in `docs/UPDATE-3.2-ARCHITECTURE-DESIGN.md`; the decision record is archived in `docs/conversation-archive/2026-11-30-u3-2-phase-1-architecture.md`.

Phase 1 design confirms:
- Keep a small eager shell for routing, shared course/translation preferences, Supabase auth/session ownership, the 16+ gate and shared UI services.
- Establish lazy boundaries for Dictionary, Lessons, Daily Learning, Quiz, Games and Dashboard/Profile/Collections.
- Start with classic-script-compatible loading because the current inline application script and feature scripts share top-level lexical bindings. Do not convert to ES modules or rewrite the app wholesale during the first extraction.
- Use one idempotent in-flight load per feature, sequential dependencies, explicit loading/error/retry states, route-generation guards, one-time activation, and deterministic listener/observer/timer cleanup.
- Keep private account data and Quiz answer evaluation server-side; public static packages contain only public learning content.
- Keep code splitting separate from Phase 3 content/data loading. The first implementation must not claim language data is lazy-loaded until network evidence confirms it.
- Preserve current route hashes, DOM IDs, dictionary-free/unlimited access, account isolation, all three current course languages and existing feature behaviour.
- No database migration is expected for the feature-loading refactor.

**Phase 1 status:** design and rollback/acceptance contracts complete. **Next:** Phase 2 implementation on a focused feature branch, with a reversible first slice and browser regression before proceeding to the next feature. No application source, production main, Supabase project or deployment settings were changed by the design work.
