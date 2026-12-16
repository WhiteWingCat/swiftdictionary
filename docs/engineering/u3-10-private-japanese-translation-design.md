# U3.10 — Private Japanese translation path design

Status: implementation is prepared on draft PR #58. No Production or Staging database objects or rows have been changed; the additive migration files remain unapplied. Japanese remains inactive as a learning course, while U3.10 exposes it as a translation target for existing courses.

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
5. Add `ja` as an inactive learning-course row, while separately allowing it as a translation preference. Keep `learning_language='ja'`, source content catalogues, answer languages and all course-activation paths restricted to existing course languages.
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

This document records the design and implementation. No Production or Staging SQL was executed for changes, no migration was applied, no question content was inserted, and no Japanese translation target was activated in either database. The feature branch contains a target-only selector and runtime path; migrations and any data promotion remain subject to MDR approval gates.


## Implementation status — 2026-12-15

The recommended architecture above is now implemented in the U3.10 feature branch as additive, reviewable migrations and application code. This is preparation only; none of these migrations has been executed in Production or Staging.

- **Target-only language model:** Japanese remains inactive as a learning course, but the U3.10 translation selector offers it for English, Simplified Chinese and Malaysian Standard Malay. The language registry distinguishes `learningCourse:false` from `translationTarget:true`; the main course selectors and `assertSupported` continue to reject Japanese as a course. The database preference check allows `ja` only in `translation_language`, while the `learning_language` check remains `en/zh/ms`.
- **Quiz:** private translation overlays are keyed to the canonical question ID, source revision and target language. Existing option IDs and answer-language rules are retained; correct-option identifiers and accepted answers remain in the canonical private question bank.
- **EducationTile:** private translation overlays preserve canonical question identity and stable option IDs. The runtime continues to withhold answer keys from active-play payloads.
- **Flashcards:** dictionary-derived cards use the Japanese Dictionary overlay; custom-card Japanese text is persisted and snapshotted through the target-only preference path. Existing ownership, collection, allowance and session checks are retained.
- **Interface localization:** a shared translation-preference bridge and keyed Japanese UI catalogue cover the main application and standalone information pages. The current catalogue contains 148 unique keyed messages and 343 unique exact-copy translations; the focused regression also audits keyed UI attributes across application HTML and JavaScript.
- **Lessons and Daily Learning:** Japanese support text is present for the existing English, Chinese and Malay source inventories. Daily Learning source coverage is English 28 topics / 25 applications, Chinese 6 / 7, and Malay 60 / 60; Daily Discovery source catalogues are 95 English, 93 Chinese and 93 Malay records.
- **Question content prepared:** 345 Quiz overlays (117 English, 120 Chinese, 108 Malay) and 360 EducationTile overlays (120 per course; 30 per Q/T/L/B type per course). The prepared EducationTile set meets its numerical readiness threshold.
- **Dictionary coverage at this checkpoint:** English 188/810, Chinese 206/206, and Malaysian Standard Malay 187/650. Chinese is complete; English and Malay expansion remains active.
- **Migration content validation:** the repository validator checks 19 Quiz/EducationTile batch migration files and 705 rows, including Japanese text, Unicode NFC, provenance/QA metadata, option-array shape and duplicate keys. A read-only source audit also checked current approved source revisions, active Quiz lesson-catalogue rows and stable option IDs.

The exact-head focused regression is still required after the latest content batch. The implementation does not authorize applying migrations, activating Japanese, staging a preview, merging or deploying. PR #58 remains a draft pending the remaining Dictionary work, UI/content audit, final regression and explicit release approvals.


## Updated implementation and readiness checkpoint — 2026-12-16

The current application feature head at the time of this checkpoint was `54094468877e8e56a6cc1104402da5d0fa044ef7`. Exact-head GitHub Actions run `49705809859` passed **368/368 tests**, with no failures or skips. The workflow's runtime Dictionary inventory reports **810/810 English**, **206/206 Chinese**, and **650/650 Malaysian Standard Malay** Japanese headword translations; missing counts are zero for all three source courses.

Additional feature-content coverage verified by the focused regression:

- Permanent Lessons: **72/72** for English, Chinese and Malay.
- Daily Learning: English **28 topics / 25 applications**, Chinese **6 / 7**, Malay **60 / 60**; all **95 / 93 / 93** approved Daily Discovery records respectively have Japanese support. Five English adaptive Revision topics are translated.
- Quiz: **345** Japanese overlays (English 117, Chinese 120, Malay 108). A read-only Production audit joined every overlay's exact `(question_id, revision)` to `private.quiz_question_bank`; every matched source revision is approved. Knowledge-question counts by difficulty are English **28 / 28 / 34**, Chinese **34 / 28 / 34**, Malay **34 / 28 / 34** (beginner / intermediate / advanced), meeting the existing course-specific minima of **20 / 24 / 32** for English and **30 / 24 / 32** for Chinese and Malay. The audited overlays also retain the source's supported fill-blank, word-definition and Chinese-translation question types.
- EducationTile: **360** Japanese overlays, **120 per course** and **30 per Q/T/L/B type per course**, meeting the current readiness threshold.
- UI: **527** unique dynamic English-copy catalogue entries; tests cover registered catalogue messages, keyed HTML/JavaScript attributes, all keyed static interface references, standalone Terms/Sources/Feedback/Premium/Offline pages, placeholders and accessibility labels.
- Flashcards: Japanese Dictionary-derived and custom-card translation support, including session snapshots.

The workflow's overlay validator reports **19 migration files / 705 rows**, valid with zero errors. These are source-controlled preparation artifacts only. No Staging or Production migration/write was performed; Japanese remains inactive and hidden, PR #58 remains draft, and no preview, merge or deployment is authorized by this checkpoint. Earlier browser comparison/readiness runs were on an older application head; current-head Windows Chrome/Edge performance/PWA verification remains outstanding. Human linguistic review remains post-release follow-up and is not represented by automated QA.


## Release-readiness follow-through — 2026-12-16

### Windows browser performance

Windows Server 2025 A/B measurements used Chrome Stable 159.0.8154.108 and Edge 159.0.4402.55, isolated local main/feature mocks, 50 ms RTT, 10 Mbps download and 5 Mbps upload. Each browser had 3 cold navigations, 9 warm reloads and 3 first-search interactions. Cold interactive-ready median: Chrome **4,106 ms main → 3,322 ms feature** (19.1% lower); Edge **4,095 → 3,331 ms** (18.7% lower). Warm reload medians: Chrome **133 → 172 ms**, Edge **139 → 150 ms**. First-search interaction medians: Chrome **63.9 → 91.4 ms**, Edge **79.8 → 88.4 ms**. Thus the cold gain is measurable, while warm/search are slightly slower in this small synthetic sample. Branch cold samples had no long tasks, failed requests or page errors. This is not a Production/physical-PC benchmark. Browser data came from application commit `f5bc58f131d69c011a224434a9c80c176c8ad861`; subsequent commits did not alter Dictionary-readiness application code.

### Lazy Japanese UI localization

The 73 KB Japanese UI catalogue is no longer downloaded for English UI sessions. A small shared loader reads the saved translation preference and loads the catalogue only when Japanese is selected or the user switches to Japanese. The main shell and standalone pages use the same loader. The PWA offline shell precaches the preference bridge, loader and Japanese catalogue so the fallback page can still localize while disconnected. Exact-head Windows browser instrumentation confirmed the loader was present and the Japanese catalogue was not requested (zero transfer bytes) for English sessions.

### PWA offline fallback

The service-worker browser regression exposed a stale cached app document being returned on offline navigation. The navigation handler now bypasses the HTTP cache with `cache: 'no-store'` and selects the precached offline document immediately when `WorkerNavigator.onLine` reports false, while retaining network-failure fallback. The verified Japanese offline page reports heading `現在オフラインです`, retry label `再試行`, `lang=ja`, and localized title `オフラインです — SwiftDictionary`. Current-head PWA run `49715749234` passed; the stronger test with the local server stopped also passed in `49715249714`. The workflow uses `ubuntu-24.04` with the pinned Playwright build.

### Migration ledger and database integration audit

- The duplicate U3.10 version `20261215260000` was resolved by moving Quiz translation batch 04 to `20261215261000_u310_japanese_quiz_translation_batch_04.sql`. The dependent batch test was updated.
- `scripts/japanese/validate-overlay-migrations.mjs` now checks unique 14-digit versions across all 26 U3.10 migrations. Its regression test rejects duplicate version prefixes. Exact-head workflow `49715749301` passed **373/373 tests**; the validator passed **19 content batch files / 705 rows**, checked **26 U3.10 migration files**, and returned zero errors.
- Production and Staging were inspected read-only. Neither ledger contains a U3.10 migration and neither `public.languages` table contains `ja`. Production `public.languages` has `name` and `native_name`; Staging has only `code` and `is_active`. The language-row insertion is therefore schema-aware and uses the extended fields only when both columns exist. Inspected `private.quiz_question_bank`, `private.educationtile_question_bank` and `private.learning_content_catalog` columns/constraints align except the pre-existing EducationTile status constraint: Staging includes `preview`, Production does not. The U3.10 helper `private.is_educationtile_source_eligible` accepts `approved/approved` everywhere and `preview/pending` only when the EducationTile status CHECK explicitly includes `preview` (Staging). EducationTile overlay triggers and runtime readiness/start/selection/snapshot functions use this helper, so Staging preview content can be exercised without promoting source rows; Production remains restricted to approved sources.
- The repository still contains a separate legacy U3.5 duplicate prefix `20261209150000` for Chinese Quiz selected-translation and Chinese Lessons batch 01. Neither database ledger uses that version; the same historical effects are recorded under different versions in Staging and Production. Renaming or replaying those files without a reviewed cross-environment ledger reconciliation could reapply deployed SQL. This was deliberately not changed as part of U3.10 and blocks broad migration pushes until separately reconciled and explicitly approved.
- No Staging/Production writes or migrations, Japanese learning-course activation, preview, merge or deployment occurred. The preview-aware path is code-only and remains un-deployed. The feature branch now allows Japanese as a translation target only; PR #58 remains draft. Release remains gated on the legacy U3.5 migration-history reconciliation, final integration review and explicit owner approval.
