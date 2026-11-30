# Update 3.2 — Phase 0 static architecture audit

**Date:** 2026-11-30  
**Phase:** 0 — baseline and architecture audit  
**Status:** Static source audit completed; measured browser baseline remains pending.  
**Documentation branch:** `docs/master-development-record`  
**Application baseline:** `main` at `fc542722c57678d5df5bde26c96713a4fdce29e1`

## Scope and safety

Read the current Master Development Record, Update 3.2 plan, the 2026-11-29 Update 3.2 direction archive, the 2026-11-30 Update 3.1 completion archive, relevant U3.1 architecture archives, current `main`, PR #24 and PR #25. Inspected the production HTML shell, local script/style references, source asset sizes, language manifests, content-package registry/bootstrap, language adapters and Cloudflare Pages build script.

PR #24 is merged as `adfb776296965404d85e2b2a591136cae5a791f0`; PR #25 is merged as `b467aeb1d219233a9cb459236fd4d8568bd55e05`. Current `main` is `fc542722c57678d5df5bde26c96713a4fdce29e1`. No application branch, production source, Supabase project, deployment or user data was changed during this audit.

## Static source baseline

- `index.html`: 437,642 bytes and 4,370 lines in the current Git tree.
- The HTML contains one large inline application script block and references numerous classic scripts without `defer`, `async` or `type="module"`. Some feature helpers are referenced in the document head; the remaining feature/data scripts are near the end of the document. This is a source-level indication of parser-blocking script loading, not a measured browser timing result.
- The current HTML references 28 local content-data JavaScript files with a combined raw Git size of **6,909,624 bytes**.
- It references 22 local runtime JavaScript files with a combined raw Git size of **530,154 bytes**, including the 59,993-byte mock adapter. The production `build.sh` explicitly removes the mock adapter script tag and file, leaving **470,161 bytes** of referenced local runtime JS by source-size estimate.
- Two local stylesheets total **34,929 bytes**.
- The sum of those referenced local JS/CSS files is **7,474,707 raw bytes** before production mock pruning, or **7,414,714 raw bytes** after subtracting the mock adapter. These are repository source sizes, not compressed network transfer, actual deployment output, browser cache bytes or runtime heap measurements. The HTML document itself is additional.
- Largest referenced content assets include Malay dictionary translations (1,355,473 bytes), Malay learning-support translations (988,873 bytes), Chinese Flashcards data (965,676 bytes), English dictionary data (765,645 bytes), Malay dictionary data (491,266 bytes), English expansion data (488,826 bytes), Malay learning-support overrides (405,471 bytes), Chinese character data (371,566 bytes) and Chinese Lessons (187,692 bytes).

## Architecture findings

1. `index.html` directly references the English, Chinese and Malay dictionary/learning datasets, including Chinese Flashcards and Malay translation/support datasets. They are not currently fetched through feature- or language-specific dynamic imports.
2. `js/core/content-packages.js` is a compatibility/normalisation registry. Its `createPackage` function adapts already-present global datasets and stores package records in a Map; it is not a network loader or lazy-loading mechanism.
3. `js/core/legacy-content-bootstrap.js` reads the legacy global datasets, constructs packages for `en`, `zh` and `ms`, then dispatches `swiftdictionary:content-packages-ready`. It therefore wraps the eager legacy data rather than loading one course on demand.
4. `language-registry.js` and `languages/adapters.js` provide language metadata and behaviour contracts, but do not themselves load or unload language assets.
5. The `content/languages/*/manifest.json` files describe package inventories and counts, but the current runtime does not consume them as dynamic package manifests. The production build removes the `content/` source directory.
6. The production Pages build has a deliberate pruning step: it removes `mock-testing.js` and its script reference from the production output, and excludes authoring, draft content, tests, migrations and internal documentation. The raw source HTML alone therefore overstates the actual production artifact for those pruned files. This confirms the U3.1.2 artifact-hygiene decision; do not repeat a blanket unused-script audit.
7. A root `_headers` file was not present. Effective Cloudflare Pages cache headers and deployed response headers remain unverified; absence of a root file is not proof that no dashboard/platform policy exists.

## Measurement gaps

This environment can inspect repository source and CI metadata but cannot run a real desktop/mobile browser session against the user's production browser context or collect DevTools Performance traces, HAR transfer sizes, long tasks, heap snapshots or cache-storage measurements. The production Pages hostname was not accessible through the available inspection route. No numerical startup, navigation or memory baseline is claimed.

The following are still required before Phase 0 can be marked fully complete:

- A repeatable cold/warm browser capture on the deployed Pages site, including request count and transferred bytes.
- Time to usable Dictionary/search and navigation latency for Dictionary, Lessons, Quiz, Flashcards and Profile.
- JavaScript parse/compile/execute, long-task and heap measurements where supported.
- Desktop and mobile viewport runs, including constrained network/CPU conditions.
- Actual response cache headers and release invalidation behaviour.
- A check of browser storage use and long-session memory behaviour.

## Phase 0 conclusions and next steps

The largest structural opportunity is not dead-code removal: it is stopping unrelated language/content datasets and feature engines from being downloaded and evaluated during initial page load. The existing content-package layer is a useful compatibility seam, but it must be extended into a real loader with explicit lifecycle, dependency and error/retry contracts. Dictionary retrieval needs its own benchmark and search-semantics-preserving design.

Next:
1. Obtain a production HAR and Performance trace (or perform equivalent owner-side DevTools capture) to establish real transfer/timing/heap baselines.
2. Complete cache-header and deployed-artifact verification.
3. Map inline-shell globals and feature initialization dependencies, then propose Phase 1 module boundaries and rollback strategy.

No implementation, production or database change is authorised by this audit. Continue to use the approved staging project only after Phase 0 and Phase 1 design are ready and implementation is explicitly authorised under the standing rules.
