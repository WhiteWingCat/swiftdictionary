# U3.7 Polishing, Staging migrations and preview readiness (2026-12-13)

## Owner direction and approval

The owner confirmed the U3.7 Dictionary expansion is sufficient for this update, deferred further Dictionary expansion to future updates, and directed the work to proceed through polishing and a Staging preview. The owner explicitly approved applying the two additive Malay Daily Learning migrations to Staging only.

No approval was given for Production writes, Production migration, merge to `main`, or Production deployment.

## Application branch and current head

- Repository: `WhiteWingCat/swiftdictionary`.
- Application branch: `u3.7-malay-expansion`; all U3.7 work remains on this single branch.
- Latest application head: `ca274a2050792a0b7fd015faaf5ec1e6d3d1c38c`.
- The branch remains separate from `main`; no PR or merge was created.

## Staging migrations — applied and verified

Target: SwiftDictionary Indie Staging, project `ivatvkfrtifgfheeaelj`, region `ap-southeast-1`.

Applied in sequence using the repository migration sources:

1. `20261212100000_u37_malay_daily_learning_tranche_01.sql` — recorded in Staging migration history as `20261213013156 / u37_malay_daily_learning_tranche_01`.
2. `20261212110000_u37_malay_daily_learning_tranche_02.sql` — recorded in Staging migration history as `20261213013158 / u37_malay_daily_learning_tranche_02`.

Both migration calls returned success. A fresh migration-history read confirmed both versions. A fresh catalogue query confirmed:

| Active Malay activity | Before | After |
|---|---:|---:|
| Daily Topics | 60 | 120 |
| Daily Applications | 60 | 120 |

The migrations are additive registrations. Existing sessions, allowances, schedules, Discovery rows and inactive catalogue entries were not modified. Production was not queried for writes or changed.

## Polishing correction — content-loader cache

A source comparison found that U3.7 had changed `js/core/content-loader.js` to register the expanded Malay Dictionary and two Daily Learning tranches, while the shared HTML shell still referenced the U3.6 cache key `3.6.0-p29`. A visitor with the older cached loader could therefore miss the U3.7 registrations.

Corrected on the application branch:

- `index.html` now references `js/core/content-loader.js?v=3.7.0-p1`.
- `build.sh` rewrites the content-loader cache version for Cloudflare Pages builds, alongside the existing asset cache refresh.
- `tests/cloudflare-build-routing.sh` now asserts the U3.7 content-loader tag exists and survives the preview build.
- `.github/workflows/u3-7-targeted-integration-regression.yml` now runs the Cloudflare Pages build-routing guard and watches `build.sh` and `tests/cloudflare-build-routing.sh` as relevant paths.

This keeps non-main Pages builds pinned to the Staging Supabase URL and ensures the correct U3.7 loader is fetched.

## Verification evidence

- Exact-head targeted integration workflow [#49051799714](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49051799714), head `ca274a2050792a0b7fd015faaf5ec1e6d3d1c38c`: **success**.
  - Cloudflare Pages preview build-routing guard: passed.
  - Runtime JavaScript checks: passed.
  - Targeted cross-feature browser regression: **26 passed, 0 failed**.
- Malay content validation workflow [#49051750258](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49051750258), head `e8c7e80ef10c90cfb0e05493c682ebb5a35a6d4d`: **success**. The only later changes to the current head were cache/build/test/workflow safeguards; Malay content sources did not change.
- Previous exact-head browser run [#49051357904](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49051357904) also passed 26 browser tests before the cache safeguard was added.

### Non-blocking test-environment observation

The browser logs included `account-deletion.js:299` reporting `Cannot read properties of null (reading 'auth')` in a local/mock test context where the Supabase client is null. The targeted tests still passed. This was not reproduced against the configured Staging deployment and is not counted as a Staging runtime pass; retain it as a separate follow-up if it is observed in a real configured session.

## Staging preview status and boundary

The Cloudflare Pages build-routing guard passed and confirms that non-main builds use the Staging Supabase project. Cloudflare Pages documents a branch alias formed by lowercasing the branch name and replacing non-alphanumeric characters with hyphens; the expected alias for this branch is:

`https://u3-7-malay-expansion.swiftdictionary.pages.dev`

The actual Cloudflare deployment record and HTTP reachability were not independently available through the connected tools during this checkpoint. Therefore the build configuration and expected alias are recorded, but a published/live preview is **not claimed as independently verified**. Confirm the deployment in the Cloudflare Pages project if the alias does not resolve.

The Quiz and EducationTile Malay expansion packs remain machine-assisted drafts and have not been promoted. No Production migration, merge, or deployment occurred.

## Remaining work

- Verify the actual Cloudflare Pages preview deployment/alias and perform a manual Staging browser review of Malay Dictionary, Daily Learning, course/translation switching, Quiz and Games.
- Record owner feedback from the preview and fix only issues within the U3.7 scope.
- Preserve the draft-only Quiz/EducationTile release boundary pending human linguistic and answer-key review.
- Complete the remaining U3.7-G release-readiness checks and prepare the application README/What's New when the candidate is ready.
- Production migration, merge and Production deployment remain separate explicit approval gates.

## Recovery point

- Application branch: `u3.7-malay-expansion`.
- Latest application head: `ca274a2050792a0b7fd015faaf5ec1e6d3d1c38c`.
- Staging migrations verified: `20261213013156`, `20261213013158`.
- Exact-head successful integration workflow: [#49051799714](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49051799714).
