# Historical Supabase migration SQL snapshots

These files preserve the exact SQL statements read from the remote `supabase_migrations.schema_migrations.statements` arrays on 2026-12-16. They are **for provenance and review only**.

- The `.sql.snapshot` suffix is intentional. These are not active Supabase migrations.
- Never move these snapshots into `supabase/migrations/`, rename them as migrations, or execute them as a batch.
- Snapshot contents were read from Production project `pzymiesazmpyvnfvsbsc` and Staging project `ivatvkfrtifgfheeaelj`; no database writes were performed to create this archive.
- The snapshots retain environment-specific SQL differences that must not be collapsed into a single assumed migration source.

## Production

| Version | Migration name | Stored SQL MD5 | Current repository comparison |
|---|---|---|---|
| `20261205130100` | `u332_about_acknowledgement_regex_fix` | `f372d1639a58147e161065ce55e4b87e` | Differs byte-for-byte from current 578-character repository file (569 characters in ledger); review confirms the constraint expression and allowed page keys are equivalent, but the source hash is not identical. |

Production has **nine** repeated-name groups in its ledger, all U3.0. Each group has two rows whose stored SQL hashes match each other and the current repository SQL exactly. The second execution record is retained; it is not a reason to delete a row.

## Staging source variants

The five U3.0 variants below differ byte-for-byte from the current Production-oriented repository migration. In particular, the Quiz content migration explicitly identifies itself as staging-only draft content, while the Daily Discovery migration has a different index/update strategy. The flashcard review and snapshot migrations also contain older SQL logic, not merely formatting differences.

| Recorded version | Migration name | Stored SQL MD5 | Current repository MD5 |
|---|---|---|---|
| `20261127091401` | `swiftdictionary_update_3_0_malay_quiz_content_release` | `c704e3da11e8490bf23f135fb8e4531f` | `2c7649995ac647bbff03d1d80aa52b3f` |
| `20261127093503` | `swiftdictionary_update_3_0_malay_daily_discovery_catalogue_sync` | `fbfef579072ceab0f9022e985ff507cf` | `385bf453c6db44ceac8fa7f9705916d7` |
| `20261127093826` | `swiftdictionary_update_3_0_malay_flashcards_runtime` | `0e775b0519984149f4ed3dfa8d076f91` | `c393b268ab0604d806a6900ec4990628` |
| `20261127112136` | `swiftdictionary_update_3_0_flashcard_review_persistence_repair` | `07ddcb5db64d07b1dd83daa35745f3f6` | `d568e94e0762221edf194207d06ec6d8` |
| `20261127120741` | `swiftdictionary_update_3_0_flashcard_snapshot_evaluation_hardening` | `cde293e337a395c1e37d2de9f32685c3` | `199abae744a3d1c84eaa680997bdd403` |

Staging also contains two historical repeated-name groups:

- `u332_about_acknowledgement_regex_fix`: versions `20261205112503` and `20261205112543` have identical 420-character SQL (MD5 `b0f7d2497e65a646b7dba6702f42d1e1)); both differ byte-for-byte from the current repository file.
- `u33_staging_games_completion_exemption`: versions `20261203073153` and `20261203084830` have distinct SQL hashes and lengths. Both are staging-only records without a corresponding Production migration file.

## Reconciliation consequence

The exact snapshots prove that migration-name matching alone is insufficient. In particular, do not align the five Staging U3.0 variants to the current repository versions merely to make the ledger resemble Production. The Staging variants represent different SQL, including draft-only content and earlier runtime behavior. Any future Staging reconciliation must first decide, migration by migration, whether the correct action is to preserve the environment-specific version, apply a reviewed forward correction, or formally retire the staging-only artifact.

The 49 Production / 51 Staging one-to-one version alignments are still not all individually compared against complete SQL hashes. No claim is made that this archive closes that audit. A target-environment CLI dry-run remains required before any migration deployment.

## Archived snapshots

- Production: `production_20261205130100_u332_about_acknowledgement_regex_fix.sql.snapshot`
- Staging: the five U3.0 variants, two U3.3 staging-games variants and two U3.3.2 regex-fix rows are stored in this directory under their recorded version and migration name.
