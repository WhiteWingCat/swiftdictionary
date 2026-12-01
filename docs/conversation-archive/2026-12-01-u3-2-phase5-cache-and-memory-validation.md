# SwiftDictionary Update 3.2 — Phase 5 cache and memory validation

Date: 2026-12-01  
Application branch: `perf/u3.2-feature-splitting`  
Production main: unchanged

## Scope

Continue U3.2 on the isolated feature branch after Phase 3 language/content lazy loading and Phase 4 dictionary-index work. Validate version-aware Cloudflare Pages browser caching and profile memory over repeated feature/course switching. No production merge, Supabase migration, production data change, or Cloudflare dashboard setting change was made.

## Browser regression gate

- U3.2 feature-loading browser suite: 12 tests repeated three times, **36 passed / 0 failed** in [run 46566890555](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46566890555). This includes the late Malay-course switch scenario.
- The Malay late-load scenario repeatedly reported 650 Malay dictionary words, 93 Malay Discovery source records and 93 records in the merged Malay Daily Learning package. This verifies that Malay Discovery is refreshed after both the Malay dictionary and Daily Learning package become available, even when the Daily Learning runtime was first loaded while English was active.
- Architecture/content/Quiz typing/security regression: **204 passed / 0 failed** in [run 46566916463](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46566916463).
- The cache-policy test now verifies HTML revalidation, Supabase config no-store, explicit version tokens for immutable assets, and non-overlapping Pages cache patterns.

## Cloudflare Pages cache policy

The isolated preview now uses the root `_headers` file:
- Root HTML routes: `Cache-Control: no-cache, must-revalidate`.
- Versioned JavaScript, CSS and SVG assets, including nested `/js` and `/data` paths: `Cache-Control: public, max-age=31536000, immutable`.
- Generated `/supabase-config.js`: `Cache-Control: no-store`.

The overlapping `/js/*` and `/data/*` rules were removed because the Pages `/*.js` splat already matches nested paths; this avoids applying duplicate Cache-Control directives. Cloudflare's Pages headers documentation confirms that a splat greedily matches nested path characters and that repeated Cache-Control headers can be joined into conflicting directives: https://developers.cloudflare.com/pages/configuration/headers/.

The hero `banner.svg` now has a version query token, and SVG assets use the immutable policy. The preview memory diagnostic [run 46566903361](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46566903361), artifact [15448996492](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46566903361/artifacts/15448996492), verified:
- `/`: no-cache, must-revalidate.
- Versioned root/nested JS, CSS, language data and SVG assets: public, max-age=31536000, immutable.
- `supabase-config.js`: no-store.
- ETags are present on sampled assets; browser responses used Brotli.
- Warm repeat load: 909 bytes transferred by the Resource Timing API; all 24 response events were 200 (memory-cache responses), with no 304 revalidation. Before versioning/caching the banner SVG, the warm run had one 304 response.

No private account/profile/collection/progress data was moved into static assets or public shared cache. Supabase account data continues to use its separate authenticated API path. No Cloudflare dashboard cache rule was changed.

## Runtime and memory profile

The same Chromium 141 diagnostic was run against production and the isolated preview, using desktop (1350×940, 40 ms RTT, 10 Mbps, 1× CPU) and constrained mobile (412×823, 150 ms RTT, ~1.64 Mbps down, 4× CPU) profiles.

### Cold Dictionary comparison

| Metric | Production desktop/mobile | Preview desktop/mobile |
|---|---:|---:|
| Initial transfer | ~1.562 MB | ~0.376 MB |
| Decoded resource bodies | ~7.686 MB | ~1.656 MB |
| Post-GC JS heap | ~9.66 / 9.70 MB | ~4.18 / 4.21 MB |
| Resource entries | 55 | 23 |
| Cold long tasks | 3 / 5 | 1 / 1 |

These are synthetic Chromium lab measurements, not physical-device guarantees. The preview reduces initial transfer by about 76%, decoded bodies by about 78%, and cold JS heap by about 57% versus the current production site.

### First feature activation and repeated navigation

The preview intentionally defers feature code/content until first use. In the diagnostic, first Lessons activation was about 558 ms desktop and 2.03 s constrained mobile; first Quiz activation about 232/466 ms; first Flashcards activation about 135/383 ms. Warm repeat feature navigation was generally around 55–140 ms desktop and 85–165 ms mobile. The first-use delay is the trade-off for substantially faster Dictionary startup and fewer initial requests.

### Long-session memory

The preview profile completed five feature/course-switch cycles and opened Chinese stroke order. It reported:
- No browser console/page errors.
- After cycle five, post-GC heap was about 11.79 MB desktop and 11.78 MB mobile; after opening stroke order it was about 11.94/11.86 MB.
- DOM nodes remained around 2,205 after the feature set was loaded and did not grow on each repeated cycle.
- No new network transfer was recorded in the fifth cycle after the lazy language/feature assets had been loaded.

Heap rises as additional language/translation/feature packages are first loaded, then stabilises. This is not evidence of an unbounded leak. Aggressive eviction is not justified: retaining loaded public content supports fast course switching and the measured heap remains modest. Keep feature code cached for the current document and avoid removing package data unless a future profile identifies a concrete memory problem.

## Current status and next step

Phase 3 language/content lazy loading and Phase 4 dictionary indexing remain isolated on the feature branch and have passed the focused browser and architecture/content gates above. Phase 5 cache policy is implemented and verified on the branch preview; the five-cycle memory review found no need for data eviction. The 12-run Lighthouse comparison for the marker `u3.2-phase5-cache-mem-validation-02` is running separately and will be appended to the performance plan when complete.

No changes were made to production `main`, production Supabase, production data or Cloudflare Pages project settings. The branch preview uses the staging Supabase configuration.
