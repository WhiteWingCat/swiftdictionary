# U3.3 — Phase 0 codebase, content and database assessment

**Date:** 2026-12-01  
**Status:** Completed — read-only assessment only.

## Scope

The owner asked to begin Phase 0 of Update 3.3: EducationTile. The assessment reviewed the current repository/release baseline, U3.2 feature-loading and lifecycle architecture, Flashcards and Quiz implementation patterns, available question content, and Production/staging Supabase schema and migration history.

## Repository and release baseline

- Repository: `WhiteWingCat/swiftdictionary`; default branch: `main`.
- Current `main` HEAD at audit time: `3ca8fa0e7d9a6b2dd27d7fc64c002aa990ce59ed`.
- U3.2.1 application release commit `ec494254927e9e38b67e8981d8717364b6ec2e13` is confirmed deployed to the Cloudflare Pages project `swiftdictionary`.
- Cloudflare Pages is the only active deployment path. `build.sh` maps `main` to Production Supabase (`pzymiesazmpyvnfvsbsc`) and non-main branches to staging (`ivatvkfrtifgfheeaelj`).
- Production project is active in `ap-northeast-1`; staging is active in `ap-southeast-1`.
- The app uses a single-page shell and the U3.2 lazy feature loader. Flashcards is loaded as an on-demand feature from `flashcards.js`; no EducationTile module or database objects currently exist.
- U3.2.1 route lifecycle hooks retain stable page roots and shared scripts/caches, release safe transient DOM and deactivate page-owned observers/realtime resources, while preserving active learning/game state. EducationTile should integrate with this existing system.

## Flashcards and shared Games allowance

- Flashcards uses account-owned private tables for sessions, per-question review snapshots, mastery, weak-memory items, collections and custom cards. Relevant private tables have RLS enabled.
- Authenticated RPCs call private implementations that derive the owner from `auth.uid()`. Flashcards completion validates result snapshots and is idempotent. Abandonment marks a session abandoned without recording a completed activity.
- Starting a Flashcards game checks allowance but does not charge it. A completed game writes one `learning_activity_log` completion event. Abandoning does not.
- Production currently configures `flashcard` allowance at 3/day Free and 10/day Premium. These values must remain unchanged.
- The allowance key is still Flashcards-specific. U3.3 needs a compatibility-safe shared Games bucket for Flashcards and EducationTile. Preserve existing current-day usage and distinguish historical Flashcards records; do not reset or blindly rename the allowance ledger.
- EducationTile has different board/session/question-snapshot semantics. Use dedicated EducationTile session/history tables rather than storing its game state in `flashcard_sessions`.

## Reusable Quiz question inventory

Current Production approved Quiz bank counts that are potential reuse candidates:

| Course | Q candidates (`knowledge`) | B candidates (`fill_blank`) |
|---|---:|---:|
| English | 114 | 189 |
| Simplified Chinese | 128 | 126 |
| Malaysian Standard Malay | 240 | 126 |

These are raw approved counts, not a content-readiness certification. Review each candidate for EducationTile type fit, course/translation, difficulty, answer clarity and content quality.

- No existing approved bank directly supplies T (True/False) or L (Missing Letter); both need original content.
- Existing word-definition and Chinese-translation records are not counted toward Q/T/L/B until explicitly mapped and reviewed.
- Preserve stable source IDs/revisions and the owner-approved 80% original / 20% reused target. A paraphrase of existing Quiz content is not “original”.

## Supabase schema and migration observations

- Both Production and staging are active. Relevant private Quiz and Flashcards tables have RLS enabled.
- Production migration ledger reports 122 entries; staging reports 105. Their histories are not identical, so migration preflight must reconcile actual ledgers and schema rather than assuming staging mirrors Production.
- No EducationTile-specific table, function or migration exists in Production.
- No SQL writes, migrations, branch creation, staging resets, project changes or production operations were performed.

## Recommended Phase 1 architecture direction

1. Add EducationTile as a separately lazy-loaded feature integrated with the existing feature loader and page lifecycle.
2. Create a private, versioned question bank with stable IDs/revisions, course/type/difficulty, provenance, original/reused classification, review state and deterministic answer metadata.
3. Create dedicated private game-session and question-snapshot records. Server-side code owns question selection, R resolution, no-repeat enforcement, tile outcomes, round/mistake counts, terminal state and result persistence.
4. Use narrow authenticated RPC wrappers and private implementations, derive account ownership from `auth.uid()`, enforce RLS/least privilege, keep active answer keys private, and make completion/allowance settlement idempotent.
5. Generalize the existing Flashcards allowance into one Games quota without changing Free/Premium values (3/10), charging at start, or charging abandoned sessions. Preserve current-day usage and historical Flashcards history.
6. Integrate EducationTile completed results into Recent Games and Dashboard Daily History without rewriting old Flashcards sessions.
7. Reconcile staging and production migration ledgers before any migration design or execution.

## Authorization and recovery point

- Phase 0 read-only assessment is complete.
- No implementation branch, app code, database, Cloudflare configuration, main branch or deployment was changed.
- Phase 1 implementation, staging writes/previews, migrations, production changes and merge/deployment remain separate approval gates.
- Recovery point: current `main` HEAD `3ca8fa0e7d9a6b2dd27d7fc64c002aa990ce59ed`; planning branch `docs/master-development-record`; no active U3.3 implementation branch.
