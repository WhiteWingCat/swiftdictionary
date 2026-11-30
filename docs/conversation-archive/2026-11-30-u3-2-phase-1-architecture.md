# Update 3.2 — Phase 1 application-shell and module-boundary design

**Date:** 2026-11-30  
**Phase:** 1 — application shell and module boundaries  
**Status:** Architecture/design checkpoint complete; no application implementation or production changes made.  
**Production baseline:** `main` at `fc542722c57678d5df5bde26c96713a4fdce29e1`

## Work completed

Used the verified Phase 0 Lighthouse artifacts and a read-only source inspection to map the current application shell, feature code and cross-feature dependencies. Read the current language registry/adapters/content-package code, inline application script, Daily Learning, Flashcards, Favorite Collections, typing helpers, build script and existing browser-test CI workflows.

## Source and dependency findings

- `index.html` has 52 script tags: 51 external script tags and one large inline script. The inline script is approximately 288.8 KB and contains about 132 top-level function declarations.
- Approximate inline-script sections:
  - Dictionary/shared initialization: 103.1 KB.
  - Lessons engine: 38.9 KB.
  - Navigation/Dashboard/shared account state: 73.9 KB.
  - Quiz engine: 49.9 KB.
  - Learning introductions/availability: 23.0 KB.
- Existing separate feature runtimes:
  - `daily-learning.js`: 197,499 bytes.
  - `flashcards.js`: 115,384 bytes.
  - `favorite-collections.js`: 45,969 bytes.
- The application uses top-level `const`/`let` bindings and classic-script shared lexical state. Existing standalone feature scripts reference shared names such as `course`, `currentUser`, `supabaseClient` and `showPage`. Arbitrarily moving these scripts to ES modules would break access to those bindings.
- The inline Lessons block declares/uses state and helpers that are also referenced by shared navigation and Dashboard review actions. The Quiz block is similarly referenced by the shared route and Dashboard review actions. Feature extraction must update these call sites to use the loader rather than merely moving script tags.
- Daily Learning initializes route/auth listeners and a Lessons-page MutationObserver; Flashcards renders immediately when its script is evaluated and may hydrate account data; Favorite Collections attaches a body-wide MutationObserver, document listeners and Supabase auth listeners. Lazy loading these scripts is not sufficient by itself: activation and cleanup must be made explicit and global listeners must not be duplicated.
- Language registries, adapters and content contracts are small shared APIs. `legacy-content-bootstrap.js` currently wraps globals after the full legacy catalogue has already loaded, so it is not a lazy loader.
- The existing CI already installs Playwright and Chromium with `npm init -y`, `npm install --no-save @playwright/test` and `npx playwright install chromium`; a committed root package manifest is not required for the existing CI path. Existing browser regression suites can be extended for U3.2.
- Supabase client, auth callback/session handling and the 16+ gate must remain in the eager shell. Hanzi Writer can be deferred to the Chinese stroke-order interaction. Quiz answer keys and grading must remain server-side.

## Architecture decision

Use an incremental, classic-script-compatible loader for the first extraction. Do not convert the whole application to ES modules or rewrite the framework. Keep the shared shell responsible for navigation, language/translation preferences, auth/age gate, account/session ownership and common UI services. Define separate lazy boundaries for Dictionary, Lessons, Daily Learning, Quiz, Games and Dashboard/Profile/Collections.

Load the selected course's content and the active feature's catalogue only when needed in Phase 3. Keep private account data and secure Quiz RPC traffic outside public static content packages. A feature is downloaded once, mounted idempotently, guarded by a route-generation token against stale activation, and provides explicit error/retry behaviour. Feature teardown must clean route-specific observers/listeners/timers and release transient data; code that has already been evaluated remains cached for the document lifetime.

## Loading and rollback safeguards

- Dependencies load sequentially in a declared order and are shared through one in-flight Promise per feature.
- A failed script is removed and its failed Promise cleared so the learner can retry without a full reload; already loaded dependencies are reused.
- Rapid route/course/account changes cannot mount stale feature state.
- The Dictionary and shared shell remain usable if a non-Dictionary feature fails to load.
- Keep existing route hashes and DOM IDs during the first extraction.
- Each extraction is independently reversible by restoring the original inline block/script tags from the parent commit. Never keep both eager and lazy copies active.
- No Supabase schema/RPC migration is expected for code splitting.

## Validation matrix

- Verify that a cold Dictionary visit does not fetch Quiz, Games, Daily Learning or collections code.
- Verify one-time script/style loading, repeat navigation, direct hash navigation, dashboard review entry points, retry after simulated network failure and rapid route/course switching.
- Run existing browser suites for Lessons/Daily Learning, Quiz, Flashcards, age gate and collections; add U3.2 loader/lifecycle tests.
- Preserve all language combinations (English, Chinese and Malay), Chinese stroke order, Chinese Daily Application, sign-in/age-gate/account switching, account isolation, allowances, saved words, collections, progress and secure Quiz RPC behaviour.
- Keep dictionary search free and unlimited.
- Repeat the same cold Lighthouse profile and compare medians/ranges. Warm navigation, feature-navigation timing, heap snapshots and long-session memory profiling remain Phase 6 requirements.

## Current release boundary

Phase 1 is complete as an architecture/design checkpoint only. No app code, production main, Supabase, production data or deployment settings were changed. Implementation must use a focused feature branch and must not be merged/deployed without explicit owner approval.
