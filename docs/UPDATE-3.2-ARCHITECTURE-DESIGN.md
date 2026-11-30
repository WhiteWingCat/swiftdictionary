# SwiftDictionary Update 3.2 — Application Shell and Module Boundary Design

**Date:** 2026-11-30  
**Status:** Phase 1 architecture design and Phase 2 feature-level code splitting are complete on an isolated application feature branch. Phase 3 language/content lazy loading remains in progress/next.  
**Production baseline:** `main` at `fc542722c57678d5df5bde26c96713a4fdce29e1`  
**Measurement source:** Twelve-run Lighthouse baseline plus Playwright cold/warm, feature-navigation, course-switch, memory, dictionary-search and cache-header diagnostics; see the expanded Phase 0 archive.

## 1. Design objective

Reduce the cost of opening the default Dictionary page by not downloading, parsing, executing or retaining feature code that the learner has not opened. Keep the first-load application shell responsible only for shared identity, navigation, language preference and the active Dictionary experience. Load feature engines and their data on demand.

This is an incremental refactor of the existing static Cloudflare Pages application. It must preserve current global-script compatibility during the first extraction; a wholesale conversion to ES modules or a framework rewrite is explicitly out of scope.

## 2. Evidence that determines the boundaries

The verified six-run cold-load baseline shows:

- Twelve cold Lighthouse runs per profile recorded 57 requests, including 51 script requests; scripts account for approximately 1.56 MB of the ~1.81 MB initial transfer. Mobile LCP p50/p75 is 5.13/6.13 seconds, and desktop CLS is 0.77 in all runs.
- The page eagerly references all three languages' dictionaries, lesson catalogues, learning-support overlays, Chinese character/flashcard data, and feature runtimes.
- `index.html` contains a ~288.8 KB inline application script with ~132 top-level function declarations.
- That inline script's approximate logical segments are: dictionary/shared initialization 103.1 KB; Lessons 38.9 KB; navigation/Dashboard/shared 73.9 KB; Quiz 49.9 KB; learning introductions 23.0 KB.
- Separate feature runtimes are already present: `daily-learning.js` (~197.5 KB raw), `flashcards.js` (~115.4 KB), and `favorite-collections.js` (~46.0 KB).
- The inline application code uses top-level `const`/`let` lexical bindings and feature scripts such as Daily Learning/Flashcards refer to shared identifiers including `course`, `currentUser`, `supabaseClient`, and `showPage`. This is a material compatibility constraint for splitting.
- The HTML currently loads Supabase JS, Hanzi Writer, account/auth helpers, language registries, all feature helpers, and the language/feature content scripts before the learner opens those pages. Playwright confirmed that opening Lessons, Quiz and Flashcards and switching course/translation generate no new requests; the feature and language payloads are already present.

The sizes above are raw source sizes unless explicitly labelled as transfer measurements. Do not add raw sizes and describe them as network savings.

## 3. Target runtime boundaries

### A. Shared application shell — eager

Owns only capabilities needed on first entry and across all routes:

- Route selection, browser history/hash handling and shared page visibility.
- Global learning-course and translation-language preference state, serial preference writes and cross-tab/account refresh notifications.
- Supabase client bootstrap, OAuth callback/session lifecycle, 16+ gate, account identity changes and shared account-sync ownership.
- Shared toast/notification, common formatting/escaping and accessibility primitives.
- Release-notes/new-update entry point and account-menu actions that are genuinely global.
- Language metadata, adapters, translation registry and content-contract definitions (small metadata/contracts only).

Keep private account data in authenticated Supabase flows. Never put user-specific account payloads into public static content packages or shared CDN caches.

### B. Dictionary — default feature

Owns search, grid/filter/pagination, word detail, saved-word interaction, course-aware entry resolution and Chinese-specific dictionary detail. It remains the free, unlimited default experience.

- Load only the selected course's dictionary dataset and the overlays needed for the selected translation pair.
- Keep Chinese stroke-order data/renderer out of the initial shell; load Hanzi Writer and stroke-specific resources only when the learner opens a Chinese stroke-order interaction.
- Keep category filter scripts and Dictionary-only presentation helpers within the Dictionary boundary.
- Do not load Lesson, Quiz, Daily Learning, Games or collection engines just to render ordinary dictionary lookup.

### C. Lessons and Daily Learning

Separate the permanent Lesson engine from Daily Learning content/runtime while allowing the Lessons route to request both:

- Permanent Lessons: catalogue rendering, lesson reader, practice validation, completion and lesson-specific allowance/progress.
- Daily Learning: Topic/Application/Discovery/Revision runtime, session resume/review and activity content.
- Load Lesson typing helper and permanent-lesson confirmation only with Lessons.
- Load the active course's lesson/translation package and relevant daily content only when needed.
- Dashboard review actions may request the Daily Learning review capability without forcing the full Lessons page to open.

### D. Quiz

Owns Quiz overview/history/session/results/review UI and the small typing UI helper.

- Question banks, answer keys, grading and session persistence remain on the existing secure server-side RPC boundary; never move private Quiz answer keys into public static files.
- Load Quiz UI and typing helper only when the Quiz route or a Quiz review action is requested.
- Preserve current course-write ordering, stale-session protection and active-session immutability.

### E. Games

Owns Flashcards/Game setup, gameplay, result/review and game-history interaction.

- Load `flashcards.js`, Chinese flashcard catalogue and Malay Flashcard support only when Games is opened or a dashboard game-review action needs it.
- Do not load Games for ordinary Dictionary, Lessons or Quiz entry.
- Keep current allowance, timer, custom-card and account isolation semantics unchanged.

### F. Dashboard/Profile and Collections

The account/profile data and navigation foundation may remain in the shell initially because it participates in shared auth hydration. Move collection-specific rendering, folder drag interactions and collection-only observers behind the Profile boundary.

- Load `favorite-collections.js` when Profile/Collections is opened or a collection-specific deep link/action requires it.
- Dashboard review actions should load only the relevant review capability, not eagerly load every feature runtime.
- Keep account-owned collection data RLS-protected and account-scoped.

## 4. Script dependency classification

| Resource | Initial treatment | Reason |
|---|---|---|
| Supabase JS client + `supabase-config.js` | Eager | Authentication and account lifecycle start at app boot |
| `age-gate.js` | Eager | Must guard account-aware session activation |
| Language registry, adapters, contracts, translation registry | Eager initially | Small shared metadata/API contracts |
| `content-packages.js` | Eager initially, then slim | Shared package API; must stop wrapping all eagerly loaded data |
| `legacy-content-bootstrap.js` | Move to content-loading phase | Currently wraps data only after all legacy globals have loaded |
| Dictionary catalogue/translation data | Dictionary + selected-language lazy load | Default feature, but only active course and required translation |
| Lessons engine, lesson typing helper, permanent lesson confirmation | Lessons lazy load | Feature-specific UI and completion |
| Daily Learning runtime/data | Lessons or specific dashboard review lazy load | Large feature runtime and language-specific content |
| Quiz UI + Quiz typing helper | Quiz lazy load | Feature-only; server remains source of truth for questions/answers |
| Flashcards runtime and data | Games/review lazy load | Feature-only runtime and catalogue |
| Favorite Collections runtime | Profile/Collections lazy load | Account dashboard-only feature |
| Hanzi Writer | Stroke interaction lazy load | Chinese-only subfeature dependency |
| Release notes, account deletion, common auth helpers | Eager only while truly global | Shared top-level entry points; revisit only with evidence |
| `lessons-ui.css`, `premium-plan.css` | Feature-scoped stylesheet loading | Avoid downloading hidden-page CSS; load before revealing that page |

The existing `index.html` inline script cannot be treated as a clean module today. Its lexical state and cross-feature function references must be split in dependency-aware slices, not by moving arbitrary line ranges.

## 5. Incremental extraction sequence

1. Introduce a small, idempotent classic-script feature loader and a declarative manifest. Preserve classic-script execution order and the current global lexical environment during the first migration.
2. Move existing standalone runtimes (Daily Learning, Flashcards, Favorite Collections) behind route/action-based loading. Keep their current initialization semantics at first; add explicit activation/cleanup hooks as part of the next refactor.
3. Extract the Quiz function block and its local UI state into a Quiz feature script. Replace direct shell calls with a guarded feature request and route-generation check.
4. Extract the permanent Lessons function block and typing helper into a Lessons feature script. Keep Daily Learning as a separately loaded dependent capability.
5. Defer Hanzi Writer until the stroke-order interaction is requested.
6. Move feature-only CSS and presentation helpers to the relevant feature manifest.
7. Only after feature boundaries are proven, proceed to Phase 3 content-package lazy loading and remove the eager legacy bootstrap path.

Do not remove the existing script tags until their replacement loader path and fallback/retry behaviour are tested. Do not leave a new unused loader or module in the production build.

## 6. Loading and lifecycle contract

- Each feature has one shared in-flight Promise; repeated route clicks cannot inject duplicate script/style tags.
- Dependencies load sequentially in declared order. A feature is marked loaded only after all dependencies and its entry script report success.
- On script/network failure, remove the failed script element, clear the failed in-flight Promise and expose an inline retry action. Retry must not duplicate successfully loaded dependencies.
- Feature activation is distinct from script download. A route may be requested repeatedly; activation must be idempotent.
- Each navigation increments a route generation. When asynchronous loading completes, the feature may mount only if that route generation is still current. A rapid switch to another page must not let a stale feature steal focus, overwrite page state or trigger old-course requests.
- A feature's `mount`/activation contract owns its listeners, observers, timers, subscriptions and transient data. `deactivate` must remove route-specific listeners/observers and stop timers; `dispose` may release large in-memory data where it is safe. Global auth/course listeners must be registered once, not on every activation.
- Keep loaded feature code cached in the current document to avoid repeated downloads; do not claim that script code can be unloaded. Release feature data and transient structures separately when practical.
- If the feature cannot load, the shared shell and Dictionary remain usable. Error messages must be inline website UI, not browser prompts/alerts.
- Public language/content packages may use public cache policy. Authenticated profile, collection, saved-word and progress data must remain account-scoped and must not be put into public shared caches.

## 7. Rollback and compatibility

- First extraction is classic-script based; do not use ES modules until the shared runtime contract no longer depends on global lexical bindings.
- Preserve the current route hashes and DOM IDs until the feature-specific browser tests prove replacement parity.
- Every feature boundary is independently reversible by restoring its original script tags and inline block from the parent commit. Do not keep both eager and lazy copies active.
- Do not change Supabase schemas/RPCs for code splitting. No migration is expected.
- Keep the production branch untouched until owner approval; use an isolated branch and the approved staging backend only if backend changes later prove necessary.

## 8. Phase 2/3 acceptance scenarios

- Cold Dictionary entry makes no request for Quiz, Games, Daily Learning or collection runtimes.
- Opening each feature loads its declared scripts/styles once; repeat navigation reuses the loaded feature without duplicate requests or initialization.
- A failed feature request can be retried without reloading the page or corrupting shared state.
- Rapid route changes and rapid course/translation changes cannot mount stale content or apply responses from the previous route/course/account.
- Direct hash navigation to Lessons, Quiz, Games and Profile loads the correct feature.
- Dashboard review links load only their required capability.
- English, Chinese and Malay course/translation combinations continue to work, including Chinese stroke order and the restored Chinese Daily Application.
- Google sign-in, 16+ gate, sign-out, account switching, account isolation, saved words, collections, allowances, progress and Quiz secure RPC behaviour remain unchanged.
- Dictionary lookup remains free and unlimited.
- No private account data is placed in static public packages or public cache.
- Repeat the same Lighthouse baseline and report p50/ranges; add authenticated route/navigation timing, warm-cache tests, browser heap snapshots and long-session feature/language-switch profiling in Phase 6.

## 9. Known baseline issues to address alongside implementation

1. The Phase 0 production baseline recorded desktop CLS 0.77 in all twelve Lighthouse runs. The Phase 2 preview now reserves Dictionary geometry; repeated preview Lighthouse reports CLS 0, and a separate same-script trace measured production desktop CLS 0.19091 versus preview 0.000349. The remaining tiny preview movement is in `.top-actions` width, not the main Dictionary content.
2. The Phase 0 mobile LCP p50/p75 was 5.13/6.13 seconds; the hero banner was the LCP element. Phase 2 preview p50/p75 is 3.81/4.75 seconds. The hero remains the likely LCP target for later render-priority work; Phase 3 should first reduce eager language payload and JS work.
3. Initial transfer is ~1.81 MB across 57 requests, including 51 scripts. The largest eager packages include Malay support translations, English dictionary, Malay dictionary translations and Chinese Flashcards. Feature/course navigation causes no additional requests, confirming that these packages are currently eager.
4. The initial automatic `/favicon.ico` request received the HTML fallback (~114.5 KiB, `text/html`). Phase 2 added a real favicon asset and explicit link; verify the deployed production response during release validation.
5. Large public JS/content responses use `Cache-Control: public, max-age=0, must-revalidate`, ETags and Brotli. Warm reloads revalidate 52 resources (304) and transfer ~15.9 KB. Establish a versioned immutable policy for assets while keeping HTML revalidated and user data private.
6. Constrained-mobile Playwright search p50 is 59 ms Chinese, 49 ms Malay and 39 ms English; repeated feature/course switching did not produce sustained JS-heap growth. The JS heap was 31.2 MB after forced GC. These are synthetic Chromium measurements, not physical-device memory.

## 10. Phase 1 completion

The module map, loading lifecycle, retry/error contract, privacy boundary, rollback path and test acceptance scenarios are now defined. This completes Phase 1 design. The expanded twelve-run and Playwright baseline is recorded in `docs/conversation-archive/2026-11-30-u3-2-phase-0-expanded-measurements.md`. Application changes begin in a separate feature branch under Phase 2; no production source or Supabase data has been changed by the design work.


## 11. Phase 2 implementation and validation

Feature-level code splitting is implemented on `perf/u3.2-feature-splitting` (latest revision `9d32f7256c72bdb2c062c92cc47c023dec3ce0a2`). The branch remains isolated and has not been merged.

The feature loader provides one shared in-flight Promise per feature, ordered script dependencies, stylesheet reuse, retryable script failures, inline load-error UI and route-generation guards. Lessons, Daily Learning, Quiz, Flashcards/Games and Favorite Collections are loaded on demand; Hanzi Writer is deferred until a stroke-order interaction. Quiz and Lessons runtime code has been extracted from the inline application script. A Dictionary geometry placeholder and explicit favicon link were also added.

Validation:
- Browser regressions: 115 passed, 26 skipped, 0 failed.
- Architecture/content tests: 191 passed, 0 failed.
- Lesson typing: 13 passed; Quiz typing: 19 passed.
- Twelve-run Lighthouse preview comparison succeeded. Mobile p50/p75 Performance score 74/83, LCP 3.81/4.75 s, TBT 362/415.5 ms, CLS 0/0, 50 requests and about 1.55 MB. Desktop p50/p75 Performance score 93/94, LCP 1.47/1.57 s, TBT 11/11 ms, CLS 0/0, 50 requests and about 1.55 MB.
- These are isolated Pages preview lab results, not production release measurements. The Phase 0 production baseline was 57 requests and about 1.81 MB. Separate workflow runs indicate a directional reduction of about 14% in initial byte weight and seven requests.
- Runtime diagnostics found feature activation about 120–304 ms on first measured load and 18–81 ms on warm repeat navigation. Forced-GC JS heap stayed around 10.6–10.9 MB during the short feature-navigation sequence; no sustained growth was observed. This is synthetic Chromium JS heap, not full process memory.
- Preview HTML/scripts still use `Cache-Control: public, max-age=0, must-revalidate`, Brotli and ETags; cache policy work remains for Phase 5.

The content-loader and incremental package-merge foundations are implemented and unit-tested, but they are not yet wired into the live page startup. The page still eagerly loads all language data scripts and uses the legacy bootstrap. Phase 3 must integrate the loader, remove eager language data and legacy bootstrap only after all course/translation and feature regressions pass.

No production source, production Supabase or production data was modified. No migration is expected for Phase 2.
