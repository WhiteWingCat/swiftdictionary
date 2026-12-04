# Staging-only operations

## EducationTile preview seed

- Target project: **SwiftDictionary Indie Staging** (`ivatvkfrtifgfheeaelj`).
- Seed file: `educationtile-preview-seed.sql`.
- Run manually in the staging project's Supabase SQL Editor only, after applying the U3.3 Phase 4 schema migrations.
- Never run this seed against Production. It inserts all six directional content packs with `status='preview'` and `review_status='pending'`.
- It does not approve questions, set `approved_at`, or make draft content production-ready.
- The seed is idempotent by `(question_id, revision)` and resets preview rows to pending if rerun.

The feature migration under `supabase/migrations/` contains schema and RPC changes only. Keeping the seed outside the migration directory prevents it from being automatically applied to Production during a later release.