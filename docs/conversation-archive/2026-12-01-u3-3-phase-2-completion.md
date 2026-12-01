# SwiftDictionary U3.3 — Phase 2 completion checkpoint

Date: 2026-12-01  
Status: **Phase 2 complete on staging only**  
Feature branch: `u3.3-phase-2-backend-foundation`  
Staging project: `ivatvkfrtifgfheeaelj`  
Production project: `pzymiesazmpyvnfvsbsc`

## Authorization and release boundary

The owner approved Phase 2 staging-only backend implementation. All database work in this checkpoint was applied to SwiftDictionary Indie Staging. Production, Production data, `main`, Cloudflare Pages and deployment remain untouched. Phase 3 frontend/runtime, Phase 4 content, staging preview, Production migration, merge and deployment are separate future gates.

## Staging migration state

- Staging has 117 migration entries, including twelve successful U3.3 Phase 2 migrations dated 2026-12-01.
- Production remains at 122 entries, latest `20261129112340`.
- No migration-ledger reset or blind replay was performed; the initial environment comparison found different migration timestamps and staging-only QA migrations.
- The twelve U3.3 migration names are recorded in the staging ledger, from `u3_3_phase_2_educationtile_private_schema` through `u3_3_phase_2_single_active_shared_game_guard`.

## Implemented backend

- Six private tables: question bank, sessions, tiles, per-session question uses, answer attempts and per-user question exposure.
- RLS enabled; direct anon/authenticated table SELECT privileges revoked.
- Authenticated RPC wrappers for start, active-session recovery, question presentation, answer submission, tile replacement, abandonment, completed review, Games overview and recent history.
- Private server-authoritative implementation functions with fixed empty search paths and explicit `auth.uid()` ownership checks.
- Q/T/L/B server-side answer validation; R resolves to Q/T/L/B server-side.
- Per-session no-repeat question/revision tracking and per-user least-served exposure preference.
- Long-run source preference targets 80% EducationTile-original and 20% reused Lesson/Quiz content when both sources are eligible; this is a per-question weighted preference, not an exact per-session ratio.
- Correct tile replacement is blocked until five seconds after the accepted answer.
- Ten/fifteen/twenty/one-hundred win targets and five-mistake defeat are enforced server-side.
- Question-pool exhaustion returns technical stop without a completion event or allowance charge.
- One active game is enforced across Flashcards and EducationTile. Switching activities abandons the previous game without charging.
- Recent Games contains completed Flashcards sessions and EducationTile wins/losses; EducationTile review is owner-scoped.

## Shared Games allowance

- Free: 3/day. Premium: 10/day.
- Flashcards and EducationTile retain source activity log labels but settle into the shared `games` ledger bucket.
- Legacy Flashcards allowance reads resolve to the shared Games bucket.
- Current-window Flashcards usage was carried forward to Games without deleting original Flashcards ledger rows or historical activity logs.
- Tests verified the legacy Flashcards allowance response, Games overview and EducationTile quota error detail all agree on shared Games usage and remaining quota.

## Tests executed and passed

1. `supabase/tests/educationtile_backend_foundation.sql` — structural/security assertions.
2. `supabase/tests/educationtile_rpc_integration_transactional.sql` — synthetic authenticated identity and temporary question fixtures in a rolled-back transaction.
3. `supabase/tests/educationtile_shared_active_game_guard.sql` — reciprocal Flashcards/EducationTile switching guards.
4. `supabase/tests/educationtile_language_pair_readiness.sql` — all six directional pairs: en/zh, zh/en, ms/en, en/ms, zh/ms and ms/zh.
5. `supabase/tests/educationtile_games_allowance_compatibility.sql` — legacy Flashcards API, Games overview and quota error payload.
6. Additional concurrent staging RPC exercise — two simultaneous submissions with the same attempt token produced exactly one persisted attempt and one successful round. Two concurrent start requests left exactly one active session and abandoned prior active sessions.

The transactional suite covered:
- Q, T, L, B answer validation and R resolution.
- Duplicate replay idempotency and stale-token rejection.
- Five-second replacement gate and successful replacement after the delay.
- No repeated question identity/revision within a session.
- Per-user exposure accounting.
- Uncharged abandonment and uncharged technical stop.
- Ten-correct-answer win and five-mistake loss.
- Exactly-once terminal settlement into the shared Games allowance.
- Completed-only Recent Games, review ownership and cross-account isolation.
- Allowance exhaustion and the `activity_type=daily_limit/used` error detail contract (actual fields: `activity_type=games`, `daily_limit`, `used`).
- All six en/zh/ms language pairs can start when each pair has the required approved test inventory.

Synthetic users and content were rolled back or explicitly deleted. A cleanup check confirmed the concurrent-test user, questions and sessions were absent. **No real approved EducationTile content was seeded; the staging question bank remains empty.**

## Source capture and provenance

Committed `supabase/staging-only/20261201_u33_educationtile_phase2_schema_snapshot.sql` (54,937 characters). It is a consolidated export from the live staging catalog containing six tables, 22 functions, 19 indexes, 46 constraints and four related triggers, along with RLS/privilege statements and shared Games allowance setup.

This is a catalog reconstruction of the current staging state, **not the original twelve per-migration SQL scripts**. The applied-migration ledger exposes migration versions and names, not the original SQL text. The snapshot is an audit/recovery reference, explicitly staging-only; it is not a Production migration.

## Production-versus-staging reconciliation

- `private.get_my_flashcard_allowance_impl` and the public Flashcards allowance wrapper are unchanged between environments.
- `private.current_learning_allowance_usage` differs: staging maps legacy `flashcard` lookups to `games`; Production still reads the source bucket.
- `public.enforce_learning_daily_limit()` differs: staging maps both `flashcard` and `educationtile` to `games`; Production still charges by source activity type.
- Staging has a broader QA exemption for lessons and quizzes. Production has only the lesson exemption. **Never copy the staging trigger definition into Production.** A future Production migration must preserve the Production lesson-only exemption while adding the shared Games bucket mapping.
- Production's plan-limit, activity-log and private allowance-ledger constraints do not yet include the Games/EducationTile values. Production Games plan rows and the current-window Flashcards-to-Games ledger carry-forward remain future Production migration work.
- The staging trigger name differs from Production's trigger name; preserve Production's existing trigger wiring when updating its function.

## Supabase advisor findings

- Expected INFO findings: private tables use RLS with no direct policies because access is through authenticated RPCs; this matches the established private-schema pattern.
- Existing warnings: leaked-password protection remains disabled (the owner previously chose to skip this work), and `public.confirm_my_age_eligibility()` is an existing authenticated SECURITY DEFINER advisory. Neither was introduced by U3.3.
- Unused-index INFO findings on new EducationTile indexes are expected while the real question bank is empty and no user traffic exists; do not remove the indexes on this basis.
- No EducationTile unindexed foreign-key issue remains.

## Next work and remaining gates

- Phase 3: frontend/runtime integration, Games navigation/UI, loading/animation lifecycle, Dashboard history and real API/browser validation.
- Phase 4: reviewed question-bank content. The server readiness gate requires at least 30 unique approved questions for each Q/T/L/B type for every selected course/translation pair, plus eligible content for the selected fixed difficulty.
- Do not create a staging preview until the implementation is working and approved content is present.
- No Production migration, main merge or deployment has occurred. Each requires its own explicit approval.

## Recovery point

Continue on `u3.3-phase-2-backend-foundation`. Staging project `ivatvkfrtifgfheeaelj` contains the twelve U3.3 Phase 2 migrations. Production project `pzymiesazmpyvnfvsbsc` remains untouched at 122 migrations. Phase 2 is complete; wait for the owner's authorization before Phase 3.
