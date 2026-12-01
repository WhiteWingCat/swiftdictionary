# U3.3 Phase 2 — Backend foundation checkpoint

Date: 2026-12-01  
Update: SwiftDictionary 3.3 — EducationTile  
Status: In progress; staging-only database implementation started with owner approval.

## Owner authorization

The owner explicitly approved Phase 2 database work on SwiftDictionary Indie Staging only. Production remains outside this authorization. No Production Supabase write, Production data change, main update, Cloudflare Pages configuration change, preview or deployment occurred.

## Environment and migration reconciliation

- Staging project: ivatvkfrtifgfheeaelj.
- Production project: pzymiesazmpyvnfvsbsc.
- Before implementation, staging had 105 migration entries and Production had 122.
- The ledgers are not identical: many logically equivalent migrations have different timestamps, and staging contains additional QA/testing entries. The implementation was based on actual schema/function/constraint inspection, not on replaying migrations by count.
- Staging now has 117 migration entries after twelve successful Phase 2 migrations. Production remains at 122 entries, latest 20261129112340.
- One first migration attempt failed because learning_plan_limits_activity_type_check did not yet allow games; its transaction rolled back. The corrected migration expanded the constraint and succeeded.

## Backend objects added on staging

Private tables:
- private.educationtile_question_bank
- private.educationtile_sessions
- private.educationtile_tiles
- private.educationtile_question_uses
- private.educationtile_attempts
- private.educationtile_question_exposure

RLS is enabled on all six tables and direct SELECT privileges are absent for anon and authenticated. Answer keys, expected booleans and accepted typed variants remain in the private bank.

Authenticated RPC surface:
- start_my_educationtile_game
- get_my_active_educationtile_game
- present_my_educationtile_question
- submit_my_educationtile_answer
- replace_my_educationtile_tile
- abandon_my_educationtile_game
- get_my_educationtile_game_review
- get_my_games_recent
- get_my_games_overview

Public wrappers are invoker functions with authenticated-only execute grants. Private implementation functions use fixed empty search paths and check auth.uid() ownership.

## Behaviour implemented in database

- Start validates mode, server-owned course/translation preferences, shared allowance availability, a 30-question minimum for each Q/T/L/B type, and the presence of each type at the selected fixed difficulty.
- Start and abandonment do not charge allowance.
- R resolves server-side to an eligible Q/T/L/B question.
- Question identity and revision are consumed at presentation time; the same identity/revision cannot repeat within a session.
- Selection records per-user exposure and prefers least-served questions. Source preference steers the session toward the approved 80% EducationTile-original / 20% Lessons/Quiz-reuse mix when both kinds of eligible content exist.
- Q, T, L and B answers are checked server-side. Typed answers use the existing language-aware normalizer. Raw submitted answers are not persisted.
- Duplicate answer submission with the same attempt token returns the prior result instead of applying another state transition.
- Correct and incorrect tile states are server-owned. Replacement is blocked until five seconds after the accepted correct answer.
- Ten/fifteen/twenty/one-hundred success targets and five-mistake defeat are enforced server-side.
- Insufficient unique eligible content creates a technical_stop result without a completion event or Games allowance charge.
- Win/loss creates one educationtile completion event; the existing daily-limit trigger serializes and settles it into the shared games bucket.
- Completed Games history combines completed Flashcards sessions and EducationTile wins/losses; EducationTile review is owner-scoped.

## Shared Games allowance compatibility

- Added games plan-limit rows using the existing configured values: Free 3/day and Premium 10/day.
- Expanded allowance ledger and learning activity constraints for the shared bucket and EducationTile source event.
- Existing Flashcards completion records retain activity_type=flashcard; EducationTile retains activity_type=educationtile.
- Both source events settle into private.learning_allowance_usage.activity_type=games.
- Current-window Flashcards usage was copied to the shared Games row without deleting the original Flashcards row or historical logs.
- Existing Flashcards start/allowance reads use the shared usage helper while legacy flashcard plan-limit rows remain intact.

## Verification completed

- Confirmed six private tables exist, RLS is enabled, and anon/authenticated have no direct SELECT.
- Confirmed all public EducationTile/Games RPC wrappers have authenticated execute and no anon execute.
- Confirmed private EducationTile implementation functions use search_path empty.
- Confirmed all EducationTile foreign keys have covering indexes.
- Supabase security advisor shows expected INFO findings for private tables with RLS but no direct policies, consistent with the existing private-schema RPC-only pattern. Other warnings concern pre-existing age confirmation/leaked-password settings.
- Supabase performance advisor no longer reports unindexed EducationTile foreign keys.
- Production migration count and latest version were rechecked and are unchanged.

## Not yet verified / remaining

- The EducationTile question bank is empty; the start RPC correctly blocks until Phase 4 supplies at least 30 approved questions per type/course/translation. No fabricated fixtures were inserted.
- Authenticated end-to-end RPC testing has not yet been run. Replay/idempotency, stale attempts, cross-account isolation, simultaneous completions, quota exhaustion, abandon and technical-stop paths remain mandatory tests.
- The exact SQL migration sources and SQL assertion tests still need to be committed to u3.3-phase-2-backend-foundation.
- The staging/Production function and privilege diff must be completed before preparing any Production migration.
- Frontend, Dashboard integration, language-switch regression, real-browser testing and staging preview remain outstanding.

## Recovery point

- Continue on u3.3-phase-2-backend-foundation, based on main 3ca8fa0e7d9a6b2dd27d7fc64c002aa990ce59ed.
- Staging project ivatvkfrtifgfheeaelj contains the twelve successful Phase 2 migrations.
- Production project pzymiesazmpyvnfvsbsc remains unchanged at 122 migrations.
- Next: capture the exact migration sources and SQL tests, then run authenticated staging integration tests. Do not begin a staging preview until the feature implementation is working. Do not modify Production or merge without separate explicit approval.


## Follow-up hardening

- Added reciprocal session-start triggers so a new Flashcards game abandons any active EducationTile session and a new EducationTile game abandons any active Flashcards session. These are uncharged abandonments and enforce one active game across the shared Games page.
- Added a server guard against opening a second EducationTile question while another is already open.
- Source preference is now sampled per question (80% EducationTile-original / 20% reused where both pools are eligible), targeting long-run composition without forcing a fixed ratio in each short game.
- Added supabase/tests/educationtile_backend_foundation.sql to the feature branch. Its read-only structural/security assertions passed on staging.
- Staging migration ledger now has 117 entries after twelve successful Phase 2 migrations. Production remains at 122 entries, unchanged.
- Exact migration source capture and authenticated RPC integration tests remain open.
