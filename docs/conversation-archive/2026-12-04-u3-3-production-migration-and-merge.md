# U3.3 production migration and merge — 2026-12-04

## Owner instruction
The owner explicitly approved merging U3.3 to `main`, with the condition that Live Supabase migration must be applied and completed before the merge is considered complete. The owner had already completed staging-preview acceptance; no further preview handoff was required.

## Live Supabase migration
- Production project: `pzymiesazmpyvnfvsbsc`.
- Migration version: `20261204050443`.
- Migration name: `u33_educationtile_games_production_foundation`.
- Source file: `supabase/migrations/20261204050443_u33_educationtile_games_production_foundation.sql` on `u3.3-phase-4-content-pipeline`.
- Applied successfully using Supabase migration application; Live migration ledger confirms the version/name.
- Six EducationTile tables exist under the private schema and all six have RLS enabled.
- Question bank contains `source_revision`, `topic_label`, `review_status`, and `review_notes`; source revision and review-status constraints are present.
- Production question presentation function filters to `status='approved'`. No preview rows or 1,080 staging draft questions were seeded.
- The migration uses the Production-specific existing `public.enforce_learning_daily_limit()` function definition, mapping both Flashcards and EducationTile activity to the existing Games allowance bucket; the staging-specific trigger body was not copied.
- Internal helper function ACLs were checked. The existing unrelated security advisories remain unchanged: leaked-password protection (previously waived by owner) and the age-attestation SECURITY DEFINER lint warning.

## Release documentation
- README updated to document U3.3 and the production migration/review gate.
- `data/release-notes.json` updated to version `3.3.0` with Added/Changed/Fixed notes.
- `release-notes.js` cache URL updated to `data/release-notes.json?v=3.3.0`.
- EducationTile question packs remain pending human review; production runtime exposes only approved questions.

## Regression evidence
On tested application source commit `76ecca451523e8e02f3ccb27ac263a8788e4cedb`:
- Architecture and Browser Regression: 264/264 runtime/content checks and 139 Chromium browser tests passed; authenticated Quiz cases were conditionally skipped in that runner because disposable local Supabase credentials were unavailable, and the separate authenticated integration workflow passed 26/26 on the same source tree.
- Flashcards: 45/45 browser tests.
- Recall interval: fixed 2,000 ms across 12 supported course/mode combinations; reduced-motion behavior passed.
- Cloudflare Pages preview passed. Legacy Workers Builds check is retired and not the production deployment path.

New commits for production migration and release documentation trigger fresh PR checks. Merge only after the current PR-head checks finish and mergeability is reconfirmed. After merge, verify production Pages deployment and perform live-site smoke checks.


### Merge completed — 2026-12-04

PR #29 was successfully merged into `main` at merge commit `43af157ebcf0ea53ecaa252430037d678f0715ed` (2026-12-04 05:12:21 UTC). GitHub confirms `main` points to that merge commit. README, `data/release-notes.json` (3.3.0), `release-notes.js` cache revision and the production migration source are present on `main`. README was then updated on `main` at commit `798ea35a8daeaa6acf89a3cd645cc4b7e0836e47` to record the merge.

The final feature-branch Cloudflare Pages preview deployed successfully for commit `f441a70210322b956749bc3e1904df58e2699459` at `https://4d7e254e.swiftdictionary.pages.dev`. The GitHub connector does not expose the Cloudflare Pages Production deployment status, and the public-site fetch from this session was inaccessible; therefore do not claim the production Pages deployment/live-site smoke test passed until it is independently verified in Cloudflare Pages or a browser. The obsolete Workers Builds check for `swiftdictionary-testing` remains unrelated and retired.

At merge time the latest PR-head CI batch had passed EducationTile content validation, Cloudflare routing guard, English dictionary QA, Chinese dictionary checks, ACL drift regression and PostgreSQL migration/allowance/Auth compatibility. Flashcards' static/runtime job passed; the Flashcards browser job and full architecture/targeted browser/Lighthouse runs were still active. Recheck the latest run conclusions and main-branch build before closing this release record. Production Supabase migration version `20261204050443` is already applied and the read-only production EducationTile backend foundation test passed.


### Post-merge source and database confirmation — 2026-12-04

- PR #29 is closed/merged. Merge commit: `43af157ebcf0ea53ecaa252430037d678f0715ed`.
- `main` currently points to `f87503dcf400855d4ca5a2ccd674e6acc1629298`. The post-merge README status correction and migration-header alignment were committed on `main`; README remains updated alongside the release.
- Live Supabase migration ledger still confirms version `20261204050443` / `u33_educationtile_games_production_foundation`.
- A final production query confirmed the EducationTile question bank has 0 rows (0 approved, 0 non-approved). Thus none of the 1,080 staging preview questions were copied to Production.
- Production read-only structural/security regression passed. The final feature-branch Cloudflare Pages preview for `f441a702` deployed successfully at `https://4d7e254e.swiftdictionary.pages.dev`.
- The production hostname `swiftdictionary.pages.dev` could not be fetched from this session, and no production deployment-status endpoint is available through the connected GitHub tools. Therefore Production Pages deployment/live-site smoke verification remains unconfirmed; do not mark that step passed. Cloudflare Pages is configured to deploy from `main`; verify the latest deployment in the Cloudflare Pages dashboard or browser.
- At this check, the PR-head CI batch had completed the content validator, routing guard, English/Chinese dictionary QA, ACL drift, Flashcards checks, and 2.3.x migration/allowance/Auth compatibility successfully. The full architecture/Chromium suite, U3.2 targeted browser suite, repeated Lighthouse comparison, and Quiz local Auth/RPC integration were still running; update this record when final conclusions are available.
