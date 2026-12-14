# U3.10 backend language-expansion impact and rollback design

**Date:** 2026-12-14  
**Scope:** Read-only Production and Staging schema/function/policy inventory; future Japanese/U4.0 migration design only.  
**Status:** Design evidence recorded. No SQL writes, migrations, grants, policy changes, data changes or Supabase configuration changes were performed.

## Executive finding

Adding `ja` to `public.languages` is not sufficient to support Japanese safely. The current schema uses a mix of foreign keys, hardcoded three-language CHECK constraints, function-level course routing, Quiz answer-language assumptions, triggers and user-owned preferences. A future launch migration must address these together, while preserving user data and the existing account-isolation model.

**Important inactive-language gap:** Production's `public.languages` SELECT policy exposes only rows where `is_active = true`. However, `user_preferences.learning_language` and `translation_language` have foreign keys to `languages(code)`, and authenticated users have owner-scoped INSERT/UPDATE policies on their own preferences. The existing `guard_learning_timezone_change` trigger validates timezone/allowance boundaries only; it does not validate that selected languages are active. If an inactive `ja` row were inserted, a direct preference write could satisfy the foreign key even though the inactive row is hidden by the SELECT policy. **A server-side active-language guard is required before inserting an inactive language row into Production.** Do not rely on selector hiding or RLS SELECT visibility as the write guard.

## Production schema evidence

Project: `pzymiesazmpyvnfvsbsc` (`ap-northeast-1`). All queries were read-only.

### Language catalogue and preference controls

- `public.languages` currently contains `en`, `ms`, `zh`, all active. No Japanese row exists.
- `languages.code` has a general ISO-style code CHECK and `is_active` controls the public SELECT policy (`Users can read active languages`).
- `user_preferences.learning_language` and `translation_language` reference `languages(code)`.
- `user_preferences` permits authenticated users to insert/update their own rows, with ownership enforced by `auth.uid() = user_id`. Its current timezone trigger does not validate active language selection.
- The FK validates code existence, not `is_active`; adding inactive `ja` without a separate write guard would permit direct preference writes to select it.

### Explicit three-language CHECK constraints

Production currently restricts the following columns to `en`, `zh`, `ms`:

| Schema/table | Language fields |
|---|---|
| `public.saved_words` | `course` |
| `public.lesson_progress` | `learning_language` |
| `public.lesson_practice_results` | `learning_language` |
| `private.lesson_practice_attempts` | `learning_language` |
| `private.learning_content_catalog` | `language_code` |
| `private.educationtile_question_bank` | `learning_language_code`, `translation_language_code`, `answer_language_code` |
| `private.educationtile_sessions` | `learning_language_code`, `translation_language_code` |
| `private.flashcard_cards` | `language_code`, nullable `translation_language_code` |
| `private.flashcard_sessions` | `learning_language_code`, nullable `translation_language_code` |
| `private.quiz_question_bank` | `answer_language_code` |
| `private.quiz_session_questions` | `learning_language_code_snapshot`, `answer_language_code_snapshot` |
| `private.quiz_session_typed_answer_keys` | `answer_language_code` |
| `private.quiz_typed_answer_keys` | `answer_language_code` |

Additional Quiz constraints encode current question-type assumptions: `chinese_translation` answers must be `zh`; knowledge, word-definition and fill-blank answers must match the learning language. These cannot simply be widened to include `ja` without defining Japanese question types, answer semantics, validation and session snapshots.

### Foreign-key relationships to the language catalogue

The following tables reference `public.languages(code)`:

- `public.daily_activity_sessions.language_code`
- `public.learning_activity_log.language_code`
- `private.quiz_question_bank.learning_language_code`
- `private.quiz_question_bank.translation_language_code`
- `private.quiz_sessions.learning_language_code`
- `private.quiz_sessions.translation_language_code`
- `public.user_preferences.learning_language`
- `public.user_preferences.translation_language`

These FKs enforce existence only. They do not indicate that the selected language is active or that a specific directed translation pair is available.

### Function-level routing and validation

The current language-sensitive function inventory includes:

- Quiz routing/availability: `public.get_my_quiz_availability`, both `public.start_my_quiz` overloads, `private.get_my_quiz_availability_impl`, `private.get_my_chinese_quiz_availability_impl`, `private.get_my_malay_quiz_availability_impl`, `private.start_my_quiz_impl` overloads, `private.start_my_chinese_quiz_impl`, `private.start_my_malay_quiz_impl`, and `private.apply_typed_quiz_questions`.
- Lesson/catalogue/progress: `private.is_approved_learning_content`, `private.guard_lesson_progress_insert`, `public.complete_permanent_lesson_for_language`, `private.record_completed_lesson_practice_result_for_language_impl`, and `private.record_my_lesson_practice_attempt_impl`.
- Games and typed answers: `private.start_my_educationtile_game_impl`, `private.start_my_flashcard_game_impl` overloads, `private.get_my_games_overview_impl`, `private.save_my_flashcard_card_impl`, `private.complete_my_flashcard_game_impl`, `private.validate_quiz_question_bank_row`, `private.validate_quiz_session_question_row`, `private.validate_quiz_typed_answer_key` and the related session snapshot/guard functions.
- Activity logging and allowance: `private.charge_quiz_start_allowance`, `public.start_daily_activity_session`, `public.guard_daily_activity_session_update` and `public.enforce_learning_daily_limit`.

The inventory shows separate Chinese and Malay Quiz branches. A Japanese launch should not be implemented as another copy-pasted special case without first defining a shared directed-pair/feature contract. Existing security-definer functions must retain explicit authenticated-user ownership checks and their locked empty `search_path`; no privilege broadening is implied by language expansion.

### RLS and trigger safeguards

- RLS is enabled on the inspected user/session/content tables in both `public` and `private` schemas.
- Public user-owned records such as saved words, lesson progress/results, daily sessions and activity logs use authenticated owner-scoped policies tied to `auth.uid()`.
- Private Flashcard collections/cards/sessions/mastery have explicit deny-direct-access policies for `anon` and `authenticated`; access is mediated by RPC functions.
- Quiz and EducationTile question/session tables have validation and immutable-snapshot triggers. Do not weaken or bypass these while expanding accepted language codes.
- Lesson progress uses insert/catalogue guards and update guards; daily activity uses identity/status guards and completion triggers. The language expansion must preserve these invariants.

## Staging schema drift

Project: `ivatvkfrtifgfheeaelj` (`ap-southeast-1`). Inspection was read-only.

- Staging `public.languages` currently exposes only `code` and `is_active`; Production additionally has `name` and `native_name`.
- Staging has the same inspected three-language CHECK constraints on the major user-progress, saved-word, content-catalogue, Quiz, Flashcard and EducationTile fields.
- Staging's language-sensitive function inventory is similar but not identical; it includes `public.get_my_quiz_typing_qa_questions` and `private.submit_my_educationtile_answer_impl` in the inspected set.
- Migration histories differ. Do not assume a Production migration file can be applied unchanged to Staging without schema reconciliation and dependency inspection.

**Required first staging step:** reconcile the `languages` table shape and verify all dependent functions, triggers, grants, RLS and migration history before attempting a shared language-expansion migration. This is a schema-compatibility prerequisite, not authorization to write to Staging.

## Future migration sequence (U4.0 launch gate, not U3.10 execution)

1. **Preflight snapshot:** capture exact Production and Staging schema/migration heads; enumerate existing values and counts for every affected column; identify all dependencies, indexes, triggers, RLS policies and function signatures.
2. **Active-language write guard:** add a dedicated, narrowly scoped preference validation trigger (separate from the timezone guard) that rejects inactive or unknown learning/translation selections on both INSERT and UPDATE. Keep owner RLS. Test direct REST-style preference writes, not just the UI.
3. **Directed-pair capability model:** define explicit language-pair availability and feature-level capability. A language being active must not imply every translation direction or every feature is supported. Do not infer A→B from B→A or silently pivot through another language.
4. **Catalogue activation:** add the Japanese catalogue row only with `is_active=false` until launch. Keep it hidden from the active-language SELECT policy and blocked by the server-side preference guard. No Japanese user preference can be set before launch.
5. **Additive constraint/function expansion:** widen only the exact language checks required by the approved feature scope; update catalogue validation, progress guards, Quiz/Flashcard/EducationTile validators and RPC routing together. Preserve question-type answer semantics and immutable session snapshots.
6. **Content/allowance integration:** add approved Japanese catalogue rows and directed-pair content only for features that are actually ready. Reuse existing allowance semantics; do not create a new allowance tier or change existing users' limits as a side effect.
7. **Security verification:** verify every exposed table remains RLS-enabled; owner policies remain owner-scoped; private tables remain non-directly accessible; security-definer functions retain explicit `auth.uid()` checks and safe `search_path`; no service-role key or privileged client path is introduced.
8. **Staging validation:** apply only after explicit Staging authorization; verify schema, direct inactive-language write rejection, active-language selection, all feature RPCs, existing user rows and cross-user isolation.
9. **Production migration:** separate explicit Production approval is required. Apply migration before application merge/deployment according to the MDR release workflow. Verify exact migration history and post-migration constraints/functions before promotion.

## Rollback and data-preservation design

- Prefer **deactivation rollback**: set Japanese `is_active=false`, hide the Japanese selector, and block new Japanese preference writes. Do not delete the `ja` catalogue row if any FK-backed user data or session snapshots reference it.
- Preserve all Japanese saved words, progress, completed results and session snapshots if any were created. Do not rewrite user preferences to another course automatically.
- Do not restore three-language CHECK constraints while any Japanese records exist in the affected columns; that would fail or require destructive data changes. Retain the widened constraints until a separately approved data-preserving rollback plan is proven.
- Revert application assets/loaders separately with cache-key updates. Keep existing English, Chinese and Malay assets and preference values untouched.
- If the migration is rolled back before any Japanese writes exist, the language row and additive catalogue data may be removed only after FK/dependency checks prove no references remain. No cascade delete is permitted for user data.
- Keep migration steps transactional where possible; use explicit pre/post row counts and schema snapshots. Any partial-failure recovery must be idempotent and must not silently change user-owned data.

## Acceptance tests required before a future Japanese backend launch

- Inactive `ja` is not selectable and direct authenticated INSERT/UPDATE of `user_preferences` to `ja` is rejected.
- Active English/Chinese/Malay preference writes continue to work.
- Only explicitly enabled directed language pairs and feature combinations are accepted.
- All Japanese-related CHECK constraints, catalogue rows and Quiz question/answer invariants agree.
- Existing in-progress sessions retain their original language snapshots.
- Existing saved words, progress, allowances, completed activity, and user preferences are unchanged.
- Cross-user access attempts remain denied; private schemas remain inaccessible directly.
- Rollback deactivates Japanese without deleting data or breaking existing courses.

## Evidence and limitations

- Production and Staging were both reported healthy during the read-only inventory.
- Production query results confirmed the exact constraints, FKs, function inventory, RLS policies and triggers summarized above.
- Staging confirmed the same major three-language constraints and the older `languages` table shape.
- No production or staging migration was generated or applied. This document is a design artifact, not an executable migration or approval request.
