# 2026-12-16 — U3.10 Supabase migration history reconciliation

## Owner authorization and boundaries

The owner authorized a ledger-only migration-history repair in both Production and Staging and then instructed continuation using a revised repository-and-ledger reconciliation approach.

Authorized:
- Correct already-applied migration version metadata in `supabase_migrations.schema_migrations`.
- Correct repository migration filenames where they conflicted with their established migration identity.
- Add validation and documentation to prevent recurrence.

Not authorized/performed:
- Replaying any migration SQL.
- Applying new schema migrations.
- Changing application data, RLS, grants, functions, tables, or user records.
- Merging the application branch or deploying Cloudflare Pages.

## Findings

- Production project: `pzymiesazmpyvnfvsbsc`.
- Staging project: `ivatvkfrtifgfheeaelj`.
- Before this repair, Production had 147 ledger rows and Staging had 157.
- Both environments already had the three U3.5 migrations after the earlier targeted repair, but the source filenames contained a duplicate 14-digit prefix for Chinese Lessons batch 01 and the Chinese Quiz selected-translation migration.
- Production recorded the two U3.6 migrations under generated versions `20261212100708` and `20261212100712`; repository filenames were `20261212034002` and `20261212034318`. Staging already recorded the canonical U3.6 versions.
- Staging recorded the personal lesson testing allowlist migration using the invalid 12-digit version `202611090001`; Production recorded it as `20261109101305`.

## Repository corrections

Consolidated into the existing branch `u3.10-japanese-preparation-performance` (PR #58), respecting the one-branch-per-update rule:
1. Renamed `20261209150000_swiftdictionary_u3_5_chinese_quiz_selected_translation_language.sql` to `20261209154000_swiftdictionary_u3_5_chinese_quiz_selected_translation_language.sql`. SQL body unchanged; new version matches the established ledger identity in both environments.
2. Renamed `202611090001_swiftdictionary_personal_lesson_testing_allowlist.sql` to `20261109101305_swiftdictionary_personal_lesson_testing_allowlist.sql`. SQL body unchanged; version now follows the required 14-digit format.
3. Added `scripts/supabase/validate-migration-filenames.mjs`, which checks the 14-digit format and duplicate prefixes.
4. Added `.github/workflows/supabase-migration-filename-validation.yml` to run the validator on migration changes.
5. The validator passed on the existing U3.10 feature branch with all 164 migration files valid and zero duplicate prefixes (run 49728315953, head `5be5af4738b020544a04ec564230d5f3585c6a4e`). The U3.10 language foundation regression passed (run 49728315899). The corrected Quiz database foundation and local Supabase Auth/RPC integration suite passed (run 49728316139). Daily Learning language-pool, U3.5 Chinese Dictionary, U3.6 English Dictionary/Quiz, U3.7 Malay, U3.8 Premium, U3.9 PWA, ACL and Cloudflare routing checks also passed on this head. One U3.6 English Games Flashcards browser regression was still running at archive update time.
6. Draft PR #58: https://github.com/WhiteWingCat/swiftdictionary/pull/58. A temporary standalone PR #59 was closed as superseded after all changes were ported into the existing U3.10 branch. No merge/deployment.

## Ledger repairs

All repairs were ledger-only and transactional. Each batch required exactly one expected old row, no row occupying the canonical version, and exact postcondition counts.

- Production: 49 additional one-to-one version alignments; plus the two U3.6 records and prior U3.5 repair remained correct.
- Staging: 56 additional one-to-one version alignments; plus the personal allowlist 12-digit correction. U3.6 already canonical.
- The 49/56 alignments were limited to cases where a repository file and remote ledger row shared one exact migration name, the remote name occurred exactly once, and the canonical version was unoccupied. Repeated-name groups were excluded.
- No SQL migration was executed or replayed. No application data or schema changed.

## Final verification

Read-only `list_migrations` verification after repair:
- Production: 147 rows.
- Staging: 157 rows.
- Both: U3.5 Chinese Lessons batch 01 = `20261209150000`; batch 02 = `20261209153000`; Chinese Quiz selected translation = `20261209154000`.
- Production U3.6 = `20261212034002 / u36_english_catalog_production` and `20261212034318 / u36_multilingual_discovery_rotation`.
- Staging U3.6 = `20261212034002 / u36_stage_english_catalog` and `20261212034318 / u36_multilingual_discovery_rotation`.
- Both: U3.7 Daily Learning migrations use `20261212100000` and `20261212110000`.
- No old U3.6 generated versions remain.
- Production has 9 repeated U3.0 migration-name groups, each with two exact-source identical rows; Staging has 2 repeated-name groups retained due source drift or staging-only provenance. The Production U3.3.2 acknowledgement-regex row differs byte-for-byte from the current repository SQL although its constraint expression appears equivalent.
- Five Staging U3.0 records were restored to their original versions because their recorded statement hashes did not match the current repository SQL; do not attempt a CLI push to Staging until the historical source variants are resolved or a safe environment-specific migration workflow is established. A full source-hash audit compared current repository SQL against every remote ledger row with one exact local migration-name match. Production: 147 ledger rows, 126 local-source matches, 123 hash-available, 101 exact matches, 22 byte-for-byte mismatches, 3 `statements IS NULL`. Staging: 157 ledger rows, 116 local-source matches, 112 hash-available, 67 exact matches, 45 mismatches, 4 `statements IS NULL`. There are 21 Production and 41 Staging remote rows without a unique current local source. Exact SQL for all 67 mismatches is archived in `production-additional-source-drift.md` and `staging-additional-source-drift.md`, with the initial U3.0/U3.2 variants kept as individual snapshots. A tokenizer comparison that ignores comments/whitespace in top-level SQL and dollar-quoted bodies while preserving string literals classifies 41 of the 67 as token-identical and 26 as token-different (Production 13/9; Staging 28/17). The 26 token-different entries include index/permission changes, content/source-ID changes and function/runtime differences; they require semantic review before any CLI deployment or further ledger alignment. The prior 49/51 version alignments were by unique migration-name mapping, not SQL identity; some aligned rows are among these 67 mismatches. Treat those alignments as provisional until their source differences are semantically reviewed or superseded by reviewed forward migrations. A future CLI dry-run and complete source-provenance review remain mandatory before any deployment. Some historical remote entries have no current repository source file; some local files are not applied in one or both environments. Staging-only/test migrations are not production migrations. These cases remain pending provenance review.

## Remaining limitation and next deployment gate

No authenticated Supabase CLI session was available to run `supabase db push --dry-run`. The ledger is materially better aligned but a future CLI deployment is not yet certified. Before the next CLI-based migration deployment:
1. Run the new filename validator.
2. Inspect the exact target environment's remote ledger.
3. Resolve repeated-name/source-provenance exceptions for migrations that affect the pending diff.
4. Run `supabase db push --dry-run` using an authenticated CLI session and review every proposed migration.
5. Proceed only if the dry-run contains exclusively intended new migrations.

No production/staging deployment was triggered as part of this repair.


## Exact historical SQL snapshots added

- Archived exact SQL from the remote migration ledgers under `docs/engineering/migration-history-snapshots/` on the MDR branch. Snapshot files end in `.sql.snapshot` and must never be treated as executable migrations.
- Captured the five Staging U3.0 source variants (quiz content release, daily discovery catalogue sync, flashcards runtime, flashcard review persistence repair, flashcard snapshot evaluation hardening), both U3.3 staging-games completion-exemption variants, both Staging U3.3.2 regex-fix records, and the Production U3.3.2 regex-fix record.
- The Staging quiz-content variant explicitly describes draft-only/staging-only content. The Staging Daily Discovery variant has a different index/update strategy. The two Staging flashcard review migrations contain earlier SQL logic. These are not safe to reconcile by version-only metadata changes.
- Production has nine repeated U3.0 migration-name groups, not ten; all nine groups' two rows have identical hashes matching current source. The separate Production U3.3.2 regex-fix source differs from current source only in its formatting/comments and is retained as an exact snapshot.
- Exact MD5 values, source lengths and the no-execution warning are in `docs/engineering/migration-history-snapshots/README.md`.
