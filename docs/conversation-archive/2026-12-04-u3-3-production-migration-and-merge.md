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
