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
