# U3.10 — Private Japanese translation path design

Status: read-only architecture audit and implementation design. No database objects or rows have been changed.

## Scope

Japanese is a support/translation language for the existing English (`en`), Simplified Chinese (`zh`) and Malaysian Standard Malay (`ms`) learning courses. It is not a learning-course language in U3.10. Existing answer languages, question identities, answer keys, learning progress and allowances must remain unchanged.

## Production schema facts (read-only audit, 2026-12-15)

Production project `pzymiesazmpyvnfvsbsc` is active and runs PostgreSQL 17.11. The `public.languages` registry contains only active `en`, `ms` and `zh` rows. Relevant private tables are RLS-enabled.

### Quiz

- `private.quiz_question_bank` is private and versioned by `(question_id, revision)`. It stores learning and translation prompts, four option records, the correct option ID and learning/translation explanations.
- Approved revisions are unique per `question_id`. Existing option validation requires four unique stable option IDs and both learning/translation text.
- Answer-language constraints allow only `en`, `zh`, `ms`. Knowledge, word-definition and fill-blank questions require the answer language to equal the learning language; Chinese translation questions have a separate `zh` answer rule.
- `private.quiz_session_questions` snapshots prompts, options, answer IDs and language codes. Its answer-key fields remain private. The public session payload is sanitized and omits correct-answer identifiers until the review path permits them.
- The public Quiz RPC dispatches to separate English, Chinese and Malay implementations. The Chinese start RPC currently validates the selected translation code against `en/ms/zh`; the Malay runtime also validates its supported translation preference. A Japanese target therefore needs deliberate support in each course-specific path, not just a front-end selector change.

### EducationTile

- `private.educationtile_question_bank` uses `(question_id, revision)` as its primary key and stores learning/translation prompts, hints, options, explanation text and answer-key fields.
- Current checks constrain learning, translation and answer-language codes to `en/zh/ms`.
- Session rows retain both learning and translation language codes. The active-game RPC builds the client question payload from the private bank and emits only option IDs/text, not correct-option IDs, expected booleans or accepted answers.
- Reusing a question row with another translation target is not possible under the existing primary key. Do not clone questions with new IDs merely to represent another translation; that would split exposure/no-repeat identity and weaken auditability.

### Flashcards

- The live session schema constrains the learning language to `en/zh/ms` and the optional translation language to `en/zh/ms`.
- Dictionary-derived cards already have a client-side Japanese translation lookup path. Custom-card snapshots still need an explicit server-side target-language eligibility and snapshot contract before Japanese can be used reliably.

### Course and content catalog guards

- `private.learning_content_catalog.language_code` is constrained to `en/zh/ms` and represents the learning/source course, not a translation target.
- `public.languages` currently has no Japanese row. Adding one prematurely would not be a safe substitute for a target-only design: learning-course eligibility and translation-target eligibility must be separate.
- Existing public preferences reference `public.languages` for both learning and translation language. The eventual migration must explicitly permit `ja` only as a translation preference while continuing to reject `learning_language='ja'`.

## Recommended additive architecture

1. Keep the existing question-bank row as the canonical source of question identity, learning text, answer language, option IDs and answer key.
2. Add a private, RLS-enabled Quiz translation overlay keyed by `(question_id, revision, target_language_code)`. It should contain only target-language prompt, explanation and option text keyed by the existing option IDs. Do not duplicate or store correct-option IDs in this overlay.
3. Add a corresponding private EducationTile translation overlay keyed by `(question_id, revision, target_language_code)`. Store target-language prompt, hint, explanation and option text keyed by existing option IDs. Keep `answer_language_code`, correct-option IDs, expected booleans and accepted answers solely in the canonical private question bank.
4. Update authenticated RPC implementations to resolve the requested target overlay, snapshot its translated text into the existing session snapshot shape, and preserve the current sanitized client payload. Missing or incomplete Japanese translations must make that target/course combination unavailable rather than silently showing source-language text as if translated.
5. Add `ja` as an inactive registry entry only in the eventual approved migration, with database guards that allow `ja` for translation preferences while rejecting it for learning language, source content catalogues, answer languages and all course-activation paths.
6. Extend Flashcards target-language checks and authenticated snapshot creation separately; retain dictionary-derived Japanese lookup and add explicit Japanese custom-card translation support.
7. Provide rollback that removes only the new overlay rows/objects and target eligibility changes, without changing canonical question rows, answer keys, sessions, allowances, history or user preferences.

## Required automated checks before any migration approval

- All three learning courses resolve Japanese target content without enabling a Japanese learning course.
- Every translated question maps to exactly one canonical source question/revision; all option IDs and answer-language codes are unchanged.
- Every Q-type option translation set contains exactly the same four option IDs as the source row.
- T/L/B and fill-blank content preserve the source answer mechanism and accepted-answer identity.
- Missing target rows fail closed; no English/Chinese/Malay fallback is mislabeled as Japanese.
- Client RPC payloads never expose correct-option IDs, expected booleans, accepted answers or typed answer keys during active play.
- Resume, history, review, no-repeat reservations, question exposure, allowance charging and account isolation behave identically to current language paths.
- Japanese target-only preference tests reject `learning_language='ja'` and preserve all current `en/zh/ms` flows.

## Approval boundary

This document is a design artifact only. No Production or Staging SQL was executed for changes, no migration was applied, no question content was inserted, and no Japanese target was activated. Implementation migrations and any data promotion remain subject to the MDR approval gates.
