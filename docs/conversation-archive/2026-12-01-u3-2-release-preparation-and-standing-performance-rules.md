# 2026-12-01 — U3.2 release preparation and standing performance rules

## Owner request and decisions

The owner requested that the performance/scalability requirements established during U3.2 be added to the standing development rules, with development rules becoming the highest-priority reading in the Master Development Record (MDR). The owner also approved preparing and merging U3.2 to production `main`, provided README and What's New are included.

Decisions:
- Development rules must be read before plans, archives or historical notes. If an older record conflicts with the standing rules or a newer explicit owner decision, the standing rules/newer decision take precedence.
- Performance remains a mandatory requirement for every future feature and language expansion, not a one-time U3.2 task.
- Japanese (U4.0), Korean (U5.0), Wordmine and future features must use the modular loading architecture and performance acceptance checks.
- U3.2 is a frontend/build/runtime update. No Supabase migrations are present in the application diff; no Live Supabase migration is required.
- Owner approved the U3.2 merge to `main`. Production changes remain bounded to the reviewed PR and merge-triggered Cloudflare Pages deployment.

## Standing performance requirements added to MDR

1. Keep the initial Dictionary path and shared application shell lean.
2. Do not embed large future page interfaces, feature scripts or language datasets in `index.html`.
3. Load feature-specific JavaScript and CSS only when the relevant feature is opened.
4. Load only the selected learning-language package and content required by the active feature.
5. Keep Japanese, Korean and future language datasets independently packaged.
6. Keep Wordmine and future Games as separate on-demand feature modules.
7. Use indexed/partitioned/sharded dictionary retrieval as catalogue size requires; ordinary free dictionary search must not require downloading the entire catalogue.
8. Apply safe differentiated cache policy: HTML revalidation, immutable versioned public assets/content, and `no-store` for generated private Supabase configuration. Never place private account data in public shared caches.
9. Measure every major feature/language expansion on desktop and mobile, including constrained network/CPU profiles and cold/warm navigation.
10. Record HTML size, compressed transfer bytes, JS/CSS/data transfer, request count, startup and feature-navigation timings, JavaScript work/long tasks, layout shift, DOM growth and JS heap/memory where available.
11. Compare like-for-like baselines, report synthetic lab limitations and never claim performance improvements from source inspection or raw file-size estimates alone.
12. Preserve unlimited free dictionary search, privacy, account isolation, accessibility, existing functionality and the preference for free/current infrastructure.

The MDR now begins with a READ FIRST block that directs every future session to Section 2 (Standing development rules) before consulting plans or archives. Section 2 is explicitly labelled the highest-priority reference.

## U3.2 final diagnostic evidence

Latest application branch:
- Branch: `perf/u3.2-feature-splitting`
- Latest commit: `0dc6e80d2ac4f0d64fbe2ddf77feb8706d996709`
- Production baseline: `main` at `fc542722c57678d5df5bde26c96713a4fdce29e1`
- Compare: 362 commits ahead, 0 behind; recommend squash merge.

Full regression run [46570918737](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46570918737):
- Node architecture/content/security/Quiz regression: 204 passed, 0 failed, 0 skipped.
- Complete Chromium browser regression: 118 passed, 0 failed.
- Repeated Flashcards smoke: 10 passed, 0 failed.
- Dictionary index parity assertions passed.

Runtime/layout diagnostic [46572841509](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46572841509), artifact `u3-2-runtime-and-layout-shift-diagnostics`:
- Chromium 141; unauthenticated synthetic navigation; desktop 1350×940, 40 ms latency; constrained mobile 412×823, 150 ms latency, 4× CPU slowdown and cellular bandwidth emulation.
- Cold initial transfer: desktop 375,594 bytes; mobile 375,851 bytes; 23 resources on each profile.
- Cold decoded resource bodies: 1,656,364 bytes on each profile.
- Warm reload transfer: 909 bytes on each profile.
- Cold load event end: desktop 944 ms; mobile 3,317 ms. Warm load event end: desktop 186 ms; mobile 888 ms.
- First Lessons activation transferred about 147 KB; Quiz about 16 KB; Flashcards about 33 KB. Later repeat visits generally transferred zero bytes in the same browser session.
- Dictionary search: desktop 7–10 ms and mobile 21–29 ms across the three tested languages, with no search errors.
- Preview layout shift: desktop CLS 0.00038; mobile CLS 0 for shifts without recent input. Production comparison desktop CLS was 0.1909 in this capture.
- Cache response samples confirmed HTML revalidation, immutable cache for versioned public JS/CSS/data/SVG, and `no-store` for generated Supabase configuration.
- Dashboard hosted first/warm tab measurements were skipped because the preview had no disposable mock account. The local browser suite covers Dashboard navigation; do not claim hosted Dashboard timing evidence.

These measurements are synthetic lab results, not real-user telemetry. They supplement but do not replace the twelve-run Lighthouse baseline/comparison already recorded in the U3.2 plan.

## Release preparation

- README and the versioned What's New manifest are updated to describe Update 3.2.0.
- No Supabase migration files changed; no production database action is required.
- PR #27 was squash-merged to `main` as `70d0a0c42a85f7356beade86329c23db9c399386`.
- The merge-triggered Cloudflare Pages production deployment check is pending independent confirmation. Verify it before declaring deployment complete.
- Do not modify Cloudflare Pages settings, production Supabase or production data as part of this release.

## Recovery point

- Application branch: `perf/u3.2-feature-splitting` at `0dc6e80d2ac4f0d64fbe2ddf77feb8706d996709`.
- Documentation branch: `docs/master-development-record`.
- Squash merge commit: `70d0a0c42a85f7356beade86329c23db9c399386`; current `main` after the README release-status follow-up: `75197ee8d07057e46db1a7d5d80843cedde6fb02`.
