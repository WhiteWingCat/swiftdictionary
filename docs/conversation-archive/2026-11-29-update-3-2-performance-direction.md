# SwiftDictionary — Update 3.2 performance and scalability direction

**Date:** 2026-11-29  
**Documentation branch:** docs/update-3.2-performance-plan  
**Production baseline at planning time:** Update 3.1.1 merged; Update 3.1.2 PR #24 recorded open and must be rechecked before implementation.  
**Status:** Owner-approved direction and scope; no application implementation, production deployment or database change authorised by this record.

## Owner decisions

1. Update 3.2 is dedicated to performance and scalability.
2. Postpone Wordmine/Games expansion to a later update (tentatively 3.3; numbering remains revisitable).
3. Combine feature-level code splitting with language/content-level lazy loading.
4. Prepare dictionary architecture for large catalogues using indexed, partitioned or sharded retrieval. Keep dictionary search free and unlimited.
5. Exclude PWA implementation, service workers, offline-first work, install prompts, Google Play/App Store packaging, and native/hybrid mobile or desktop applications from Update 3.2. Revisit application distribution strategy later.
6. Add permanent performance requirements to the Master Development Record's standing rules.

## Why this update is needed

The previous static source audit found a large central index.html and numerous ordinary script references for feature engines and language/content datasets. This suggests significant eager startup loading, but it was not a browser network/heap measurement. Update 3.2 must establish reproducible measurements before implementation and distinguish raw repository file sizes from compressed transfer sizes, browser cache and runtime memory.

## Scope

- Measure cold/warm initial load, request count and transferred bytes.
- Measure time until Dictionary/search is usable, feature navigation latency, JavaScript parse/compile/execute work, long tasks and heap/memory where tooling permits.
- Test desktop/mobile and constrained network/CPU scenarios.
- Split feature code so non-active feature engines are not loaded unnecessarily.
- Load only the selected language and the current feature's supporting catalogues when required.
- Design dictionary indexing/partitioning/sharding to avoid full-catalogue downloads for ordinary lookups as the catalogue grows.
- Define cache policy separately for immutable public assets, public language/content packages and private account data.
- Reduce duplicated parsed data and release inactive large data/state where practical.
- Preserve all existing functionality, account isolation, accessibility, privacy and security.
- Prefer existing free infrastructure; no new recurring paid services without separate owner approval.

## Explicit exclusions

- PWA, manifest, service-worker/offline-first implementation or install prompt.
- Play Store, App Store, Capacitor, Tauri, Electron, native mobile or desktop packaging.
- Wordmine or major Games redesign.
- Launching a new dictionary/course language as part of this update.
- New paid search, analytics, monitoring or hosting services without approval.

## Proposed phases

0. Read-only architecture and performance baseline audit.
1. Module-boundary and application-shell design, including global dependency/initialization-order mapping.
2. Feature-level code splitting and lazy feature initialization.
3. Language/content-level lazy loading with safe switching, retries and error states.
4. Dictionary indexing and partitioning benchmark and implementation.
5. Cache policy and memory/runtime optimization.
6. Repeatable before/after performance comparison and full regression.
7. Release preparation, README/What's New/MDR updates, migration assessment and explicit owner release approval.

Detailed implementation and numerical success thresholds must follow Phase 0 evidence. Do not fabricate performance targets or claim gains based only on static source inspection.

## Permanent performance rules added to MDR

- Keep the shared application shell lean; do not eagerly download/execute every feature engine.
- Load feature modules only when needed.
- Load only the active language and the content needed by the active feature.
- Design large dictionaries for indexed/partitioned retrieval; ordinary search must not require full-catalogue downloads.
- Separate cache policies for public immutable assets, public content and private account data; ensure release invalidation and prevent shared caching of private data.
- Profile memory and long-session behaviour; avoid unnecessary retained datasets, duplicate structures, listeners and state.
- Measure before/after using repeatable desktop/mobile and constrained-network scenarios; report transfer, startup, navigation, CPU/long tasks and memory where measurable.
- Preserve unlimited free dictionary search, privacy, accessibility, account isolation and all existing features.
- Prefer free/current infrastructure and do not add recurring costs without approval.
- PWA and native mobile/desktop distribution remains a later-update decision, not U3.2.

## Validation and release safeguards

- Begin with a read-only audit; do not alter production main or production Supabase during planning.
- Use a focused application feature branch from the then-current main and the approved staging environment for implementation.
- Do not provide a staging preview until the implementation is complete and internally tested.
- Recheck all relevant existing feature and multilingual regressions.
- If a database migration is required, follow the standing Live migration approval and sequencing rule; if none is needed, record that.
- Update root README on main only when a release is actually merged; keep MDR and this archive on the documentation branch.
- Obtain explicit owner approval before merge and production deployment.

## Recovery point

The documentation-only work is on docs/update-3.2-performance-plan. The current U3.1.2 PR #24 status must be rechecked before implementation. No application code, production branch, Supabase project or deployment was modified by this planning record.
