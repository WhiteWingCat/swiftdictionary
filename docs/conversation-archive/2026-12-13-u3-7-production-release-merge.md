# U3.7 Production release and merge (2026-12-13)

## Owner approval

The owner completed the final accuracy review, approved the Production migration and authorized merging U3.7 to `main`. The owner also clarified that What's New must describe user-visible differences from the previous live update, not the development-cycle history.

## Release and merge

- Repository: `WhiteWingCat/swiftdictionary`.
- Application branch: `u3.7-malay-expansion` (single branch for all U3.7 phases and corrections).
- Final application branch head: `778cd87049289d0c5d502b25ed1334a993c3ed5e`.
- Pull request: [#51 — U3.7.0 Malay Expansion](https://github.com/WhiteWingCat/swiftdictionary/pull/51).
- Merge method: squash.
- Merge commit: `238301eec3295f483fa9b5a073291039d78a65c7`.
- README release-status follow-up on `main`: `8a9abdce72e3cc1ce2df2a323a3b0c07cefbc3c0`.
- No MDR/archive files were merged into `main`; this archive and canonical MDR update remain on `docs/master-development-record`.

## Production Supabase migration — completed before merge

Target: Production SwiftDictionary project `pzymiesazmpyvnfvsbsc`, region `ap-northeast-1`.

Before applying anything, the Production migration ledger was read and neither U3.7 migration was present. The live catalogue query showed 60 active Malay Daily Topics and 60 active Malay Daily Applications. The two repository migration sources were inspected; both are transactional, additive registrations into `private.learning_content_catalog`, use conflict-safe inserts, and contain assertions that reject missing or mismatched catalogue rows.

Applied in sequence:

1. Repository source `20261212100000_u37_malay_daily_learning_tranche_01.sql`; Production ledger version `20261213020622 / u37_malay_daily_learning_tranche_01`.
2. Repository source `20261212110000_u37_malay_daily_learning_tranche_02.sql`; Production ledger version `20261213020625 / u37_malay_daily_learning_tranche_02`.

Both migration calls returned success. A fresh Production ledger read confirmed both generated versions. A fresh SQL read confirmed:

| Active Malay activity | Before | After |
|---|---:|---:|
| Daily Topics | 60 | 120 |
| Daily Applications | 60 | 120 |

A second query confirmed the total and active row counts both equal 120 for each activity type. The migration comments and SQL operations preserve existing sessions, allowances, schedules, Discovery records and inactive catalogue rows. No user-owned records were updated. The Supabase Production critical issue check returned no findings; security, performance and health check coverage reported complete.

Staging had previously applied the same migration sources, recorded as `20261213013156` and `20261213013158`, with 120/120 read-back.

## User-facing release notes

The previous live release was Update 3.6.0. The in-app What's New manifest `data/release-notes.json` now has `currentVersion: 3.7.0` and describes only these customer-facing changes:

### Added
- Malay Dictionary expanded from 650 to 867 searchable headwords across 113 word families.
- Malay Daily Learning doubled from 60 to 120 Topics and 60 to 120 Applications.
- Added clearer multilingual guidance for expanded Malay activities and a Games Guide.

### Changed
- Malay Word Family details show selectable related forms, word-formation processes and meanings using a layout consistent with English Word Family details.
- Lessons, Quiz and Games introductions share the numbered FAQ-card layout while preserving page-specific palettes and English, Simplified Chinese and Malaysian Malay copy.
- Achievement descriptions explain existing milestone targets without changing IDs, earned progress or eligibility.

### Fixed
- Signed-out Quiz sign-in prompt styling now matches the Quiz page and its heading clearly says “Sign in to take a Quiz”.
- Games introduction appearance matches the Games page.

### Removed
- No existing learning activity, approved question bank or saved progress was removed.

The release notes explicitly disclose that the newly added Malay Dictionary entries are AI-assisted and awaiting independent editorial review. The expanded U3.7 Quiz and EducationTile packs remain unpublished drafts and are not claimed as live content.

The root README now documents the same user-facing delta and retains the previous Update 3.6.0 notes for release history. The in-app loader URL, shell script cache key and Cloudflare Pages build rewrite all reference release-notes version 3.7.0.

## Verification and evidence

- U3.7 Malay content validation [workflow #48977736926](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48977736926) succeeded on content-complete head `13978a8e1fa7090a849355407d0ea0f67d95df29`.
- U3.7 Staging targeted integration [workflow #49051799714](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49051799714) succeeded: Cloudflare preview build-routing guard, runtime syntax checks and 26/26 targeted browser tests.
- Final navigation-introduction UI workflow [#49053677307](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49053677307) succeeded on head `16cfc4d082f438b2c24ca4447910defb80ffb911`: build-routing guard, runtime JavaScript checks and 28/28 targeted browser tests.
- Final release-note JSON parsed successfully; version, shell URL and build-script cache revision were checked for consistency.
- The GitHub connector did not surface a separate workflow run or commit status for final release-note-only head `778cd87049289d0c5d502b25ed1334a993c3ed5e` or merge commit `238301eec3295f483fa9b5a073291039d78a65c7`. The earlier successful workflows are reported against their exact recorded heads; no additional exact-merge-head CI pass is claimed.
- The merge is confirmed. Cloudflare Pages Production deployment and live HTTP smoke verification were not independently available; deployment is not claimed.

## Recovery point

- `main` merge commit: `238301eec3295f483fa9b5a073291039d78a65c7`.
- README release-status commit: `8a9abdce72e3cc1ce2df2a323a3b0c07cefbc3c0`.
- Production migration versions: `20261213020622`, `20261213020625`.
- Production active Malay Daily Learning inventory: 120 Topics, 120 Applications.
- Application feature branch: `u3.7-malay-expansion`.
