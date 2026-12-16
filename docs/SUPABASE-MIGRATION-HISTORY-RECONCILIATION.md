# Supabase migration history reconciliation

## Purpose

This document records the migration-history repair approach for SwiftDictionary. The database migration ledger is an execution record; it must not be rewritten by guessing from filenames or by replaying SQL. A migration marked applied means its SQL has already been executed and verified. Aligning its version metadata is a ledger-only operation.

## Repository naming rules

- Every file in `supabase/migrations/` must use a unique 14-digit version prefix followed by a descriptive name.
- Do not reuse a timestamp prefix, even for migrations in different feature areas.
- Staging-only scripts belong under `supabase/staging-only/` and must not be treated as production migrations.
- A migration already applied in an environment must never be replayed merely to correct its recorded version.
- New migrations should be authored once with their final canonical filename. Do not generate a temporary filename and later leave the database's generated timestamp as the only record.

The validator at `scripts/supabase/validate-migration-filenames.mjs` enforces the filename format and uniqueness. The GitHub Actions workflow runs it for migration changes.

## Personal lesson allowlist timestamp correction

The original local migration used a 12-digit prefix `202611090001`, which is not a valid current Supabase migration filename. The source file now uses `20261109101305`, matching the already-recorded Production version. Staging's matching row was changed from `202611090001` to `20261109101305` in a guarded ledger-only transaction. No SQL was replayed.

## Confirmed U3.5 filename correction

Two U3.5 migration files had shared the prefix `20261209150000`. The Chinese Quiz migration is now named:

`20261209154000_swiftdictionary_u3_5_chinese_quiz_selected_translation_language.sql`

This matches the version already recorded under that migration name in both Production and Staging. The Chinese Lessons batch 01 migration retains `20261209150000`. No SQL body was changed and no migration was executed by this filename correction.

## U3.6 ledger alignment

The two U3.6 migrations have now been aligned in Production and were already canonical in Staging. Production generated versions `20261212100708` and `20261212100712` were changed to the canonical repository versions using a guarded transaction. The canonical repository versions are:

| Version | Migration |
| --- | --- |
| `20261212034002` | `u36_stage_english_catalog` |
| `20261212034318` | `u36_multilingual_discovery_rotation` |

Staging already records these two canonical versions. Production previously recorded `20261212100708` and `20261212100712` for the same migration names. The intended repair is to replace only those two Production ledger version values with the canonical versions, after transactional preconditions confirm the exact old rows and absence of the canonical rows. Do not replay the SQL.

## Historical generated timestamps and duplicates

A guarded, ledger-only reconciliation was also completed for unique one-to-one migration-name matches where the repository contains exactly one file, the environment contains exactly one matching ledger row, and the canonical filename version was not already occupied. This aligned **49 Production records and 56 Staging records**. Each update checked all old rows and all target-version collisions before changing any row, then checked the complete postcondition in the same transaction. No migration SQL was replayed.

The following remain intentionally untouched:
- Repeated remote migration names (10 in Production and 2 in Staging). These may represent repeated applications of revised SQL; the original execution meaning must be established before choosing which record to retain or renumber.
- Remote entries with no current repository migration file, including Staging-only QA/test migrations and historical source files no longer present.
- Local migration files with no corresponding remote row in an environment. A local-only file is not evidence that it should be applied there.
- Any mapping where the canonical version is occupied by another record.

Retain duplicate historical records until their execution meaning is proven. A clean future CLI workflow must not depend on deleting history that is needed to explain prior database state.

## Safe deployment procedure

Before a future schema deployment:
1. Inspect the current branch's complete migration file list and run the filename validator.
2. Inspect the target environment's `supabase_migrations.schema_migrations` ledger.
3. Compare versions and names; separately review unmatched local files, unmatched remote records, repeated names, and staging-only entries.
4. Confirm the target schema already reflects any migration proposed for ledger-only repair.
5. Use the Supabase migration repair workflow only for proven already-applied SQL. Do not run `db push` until the local/remote diff has been reviewed and the dry-run contains only intended new migrations.
6. Verify both the ledger and affected schema/data after repair.

## Environment boundaries

- Production: `pzymiesazmpyvnfvsbsc`.
- Staging: `ivatvkfrtifgfheeaelj`.
- Ledger repair does not authorize schema changes, data imports, migration replay, or deployment.
