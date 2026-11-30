# SwiftDictionary Update 3.2 — Performance and Scalability Plan

**Status:** Phase 0 static source audit recorded; measured browser baseline and deployed cache-header verification remain pending.  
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

Phase 0 static architecture audit: recorded. Phase 0 measured baseline: pending owner-side or supported real-browser capture. No application code, database, production branch or deployment was changed. Complete the repeatable desktop/mobile cold/warm browser baseline and deployed cache-header verification before finalising Phase 1 module boundaries and implementation acceptance thresholds.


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
