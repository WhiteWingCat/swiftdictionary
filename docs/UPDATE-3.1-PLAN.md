# SwiftDictionary Update 3.1 — Fill-in-the-Blank Planning

**Status:** Planning started on 2026-11-29. Owner-confirmed scope is carried forward from the 2026-11-26 scope-confirmation archive. This document is a planning draft; implementation, database changes, staging deployment and production deployment have not been authorised by this planning entry.

## 1. Goal

Add typed-answer, Fill-in-the-Blank questions to both Lessons and Quiz through one reusable interaction component and language-specific validation adapters. The initial release supports exactly one missing word per question and is designed for English, Simplified Chinese and Malaysian Standard Malay.

The feature must feel consistent across learning courses without assuming that all three languages use English spelling, whitespace or word-boundary conventions.

## 2. Owner-confirmed scope

- Fill-in-the-Blank appears in **Lessons and Quiz**.
- Initial question format: **one missing word**.
- Supported course languages: English, Simplified Chinese and Malaysian Standard Malay, subject to content readiness.
- Prefer one shared typing-question interface, reused by both learning areas.
- Use language-specific validation rules/adapters.
- Defer multiple blanks per question.
- Begin with deterministic answer matching against the expected answer and explicitly reviewed accepted alternatives.
- AI/semantic grading is outside the initial scope.
- Quiz correct answers and accepted-answer lists must not be exposed to the browser before submission.

Source decision: `docs/conversation-archive/2026-11-26-update-3-1-fill-in-the-blank-scope-confirmation.md`.

## 3. Proposed product behaviour — for owner review

These are planning recommendations, not yet owner-approved implementation details.

### Lessons

- Present a sentence or prompt with one clearly indicated missing word and a labelled text input.
- Let learners submit, receive immediate correctness feedback and retry where the lesson design allows.
- On an incorrect attempt, provide a useful explanation or hint without silently revealing the answer before the learner has made an attempt.
- Preserve lesson navigation, translation switching, completion rules and existing lesson progress.
- A lesson is completed only when its required practice is correctly completed and the completion update is successfully saved, consistent with the existing Lessons contract.

### Quiz

- Use the same visual input and feedback component, but preserve Quiz's assessment/session lifecycle.
- Allow the learner to edit the response before final submission.
- After submission, show correctness and the permitted explanation; do not return the answer key before the server has evaluated the response.
- Treat a submitted typed response as one question response and preserve the existing session, scoring, history, allowance and abandonment rules unless a separate owner decision changes them.
- Do not let client-side code decide whether a Quiz response is correct.

### Shared interaction

- One text input, one submission action and a clear feedback state.
- Support keyboard and touch interaction, visible focus, screen-reader labels and responsive mobile layouts.
- Avoid colour-only correctness indicators.
- Handle Chinese IME composition correctly: Enter used to confirm an IME candidate must not accidentally submit the question.
- Keep the current course and translation selectors functional while the question is open; switching language must refresh all dependent prompt, hint, explanation and feedback text without stale content.

## 4. Proposed answer data and validation model

The final schema must be designed after inspecting the current Lessons content packages, Quiz question-bank schema, private tables, RPCs and migration history. Do not add a migration based only on this proposal.

A candidate question record should identify:

- Stable question ID and course/language code.
- Learning area and curriculum/topic linkage.
- Prompt structure with exactly one blank.
- Expected answer and a curated list of accepted alternatives.
- Optional hint and explanation.
- Content provenance/review status and schema version.

Accepted alternatives must be explicitly authored and reviewed. Do not infer broad equivalence through stemming, fuzzy matching or AI.

### Language-specific normalisation proposal

Normalisation should be conservative and deterministic. It must not change the meaning of a response.

| Course | Initial normalisation proposal | Do not do automatically |
|---|---|---|
| English | Unicode NFC, trim outer whitespace, collapse repeated whitespace, case-insensitive comparison | Do not remove meaningful words or accept arbitrary synonyms |
| Simplified Chinese | Unicode NFC, trim outer whitespace, handle only explicitly approved width/format equivalences | Do not require spaces, convert to Traditional Chinese, or accept pinyin as a substitute |
| Malaysian Standard Malay | Unicode NFC, trim outer whitespace, collapse repeated whitespace, case-insensitive comparison | Do not strip affixes, remove diacritics, or accept Indonesian variants as equivalent |

- Punctuation policy remains an open decision and should be specified per content type.
- Accepted alternatives are the safe way to support legitimate variants.
- Validation must be deterministic and covered by language-specific unit tests.
- Avoid overly permissive normalisation that creates false positives.

## 5. Security and data architecture

### Lessons

Lesson answers may be evaluated in the client only if the content is intentionally public and doing so does not expose protected assessment material. The implementation should avoid duplicating answer data unnecessarily.

### Quiz

- Inspect the existing Quiz question-bank and authenticated RPC design before choosing the extension.
- Keep expected answers and accepted alternatives in a server-controlled/private data boundary.
- Submit the response to an authenticated server-side operation bound to the active user, session and question.
- Validate that the question belongs to the active session and that the session is still eligible for an answer.
- Return only the minimum result required by the UI (for example, correctness and post-submission feedback).
- Prevent answer enumeration, replay against unrelated sessions, cross-account access and client-supplied score manipulation.
- Preserve Row Level Security and existing private-schema privilege boundaries. Never weaken policies or expose service-role credentials to make the feature work.

### Data minimisation

- Prefer not to persist raw typed responses.
- Persist only the minimum assessment outcome needed for existing progress/statistics, such as correctness and attempt count, if that matches the current Quiz/Lessons data model.
- Do not introduce new tracking, analytics, third-party processing or AI grading as part of this feature.
- If raw answers are later proposed for storage, pause for a separate privacy, retention, deletion and security review.

## 6. Integration and compatibility

The implementation plan must preserve:

- All current dictionary, saved-word, account-switching and cross-device synchronisation behaviour.
- Existing Lessons progress, completion and daily allowance rules.
- Existing Quiz question selection, answer submission, score, session history, allowance and deletion behaviour.
- English, Simplified Chinese and Malay course switching and translation refresh.
- The shared UI patterns already used by Lessons and Quiz.
- Free and Premium allowance rules; no new allowance category should be introduced without owner approval.
- Unlimited, free dictionary word-grid search.

Typed-answer questions should be additive to the current question formats. Existing multiple-choice questions must continue to work unchanged.

## 7. Work phases proposed

1. **Phase 0 — codebase and data audit:** inspect current Lessons and Quiz rendering, question contracts, private database schema/RPCs, progress and allowance handling, migration history, test harnesses and current production/staging boundaries.
2. **Phase 1 — interaction and validation contract:** finalise the shared UI state machine, answer schema, language adapters, punctuation policy, retry rules and accessibility behaviour.
3. **Phase 2 — secure Quiz design:** specify server-side answer evaluation, session binding, result payload and abuse/race protections before implementation.
4. **Phase 3 — Lessons integration:** implement the shared component and deterministic validation for Lessons, with progress and translation regression coverage.
5. **Phase 4 — Quiz integration:** extend the private question bank and authenticated server-side submission flow without exposing answer keys.
6. **Phase 5 — multilingual content preparation:** author and validate English, Simplified Chinese and Malaysian Standard Malay items. Keep content unavailable rather than presenting unvalidated translations.
7. **Phase 6 — full regression and staging handoff:** validate desktop/mobile, keyboard/IME, screen readers, all course switches, translations, retries, progress, allowances, Quiz security, account isolation and all existing major-version suites.
8. **Phase 7 — release:** only after owner review and explicit approval; review/apply any required Live Supabase migration in the approved sequence, verify the live schema and deployment, and update README/What's New.

Phases are a proposed sequence. Do not begin implementation or database changes until the owner approves the detailed plan.

## 8. Acceptance criteria

- Exactly one blank is supported in the initial release; multiple blanks are rejected by schema validation.
- The same reusable interaction is used in Lessons and Quiz.
- English, Simplified Chinese and Malay each use tested language-specific validation.
- Accepted alternatives are explicit, curated and covered by tests.
- Chinese IME composition does not accidentally submit a response.
- Quiz answer keys are not present in pre-submission browser payloads, page source or client-side caches.
- Quiz correctness is decided server-side and bound to the authenticated active session.
- No raw typed answers are persisted unless separately approved.
- Existing progress, score, allowances, account isolation and deletion behaviour remain correct.
- Switching learning or translation language refreshes all relevant question content immediately.
- All existing application regression suites and new focused tests pass on the final implementation head.
- Staging and production database/deployment boundaries are respected.

## 9. Malaysia and general legal/privacy planning check

This is a preliminary risk checklist, not legal advice or a compliance certification.

- **Malaysia PDPA 2010 and 2024 amendments:** determine whether any new answer/attempt records are personal data when linked to an account; document purpose, necessity, retention, access controls, deletion behaviour and any processor/cross-border handling. Data minimisation favours not retaining raw typed answers.
- **International users and intended 16+ audience:** check applicable privacy, child/teen, notice and consent obligations for the locations served. Do not assume a 16+ label alone resolves every jurisdiction's requirements.
- **Copyright and content licensing:** ensure prompts, sentences, explanations and translations are original, licensed or otherwise lawfully used; preserve provenance and attribution where required. Review any third-party corpora or tooling before incorporating them.
- **Consumer/payment rules:** the feature should not alter allowances or Premium entitlements by default. If a later proposal changes paid access, assess consumer disclosures and payment obligations separately.
- **Accessibility:** include accessible input labels, keyboard operation, visible focus, assistive-technology feedback, mobile input behaviour and Chinese IME handling in acceptance testing.

## 10. Open owner decisions

The following should be resolved before implementation:

1. **Lessons retry behaviour:** unlimited retries, limited retries, or lesson-specific rules?
2. **Quiz submission:** one final submission per question, or allow edits/re-submission until the learner advances?
3. **Hints:** available before the first attempt, after an incorrect attempt, or controlled by each lesson?
4. **Punctuation:** should punctuation be required, ignored at the blank boundary, or handled per question?
5. **Scoring:** should typed questions carry the same weight as existing Quiz question types?
6. **Feedback:** should Quiz reveal the correct answer immediately after submission, or only after the full session?
7. **Content rollout:** should each language launch only after a minimum validated question-bank size is met?

## 11. Explicit non-goals for the initial release

- Multiple blanks in one question.
- AI/semantic/fuzzy grading.
- Automatic stemming, broad synonym acceptance or translation-based equivalence.
- Speech recognition or voice answers.
- New tracking or raw-response analytics.
- New subscription/allowance categories.
- Any change that gates or limits dictionary search.

## 12. Current release boundary

Update 3.0 is recorded as complete after Update 3.0.1 merged to `main` on 2026-11-29. The verified main README records merge commit `34a62af35440cfc4399016eb3583f8da56c7b3a3`. Cloudflare Pages deployment and the exact Live Supabase post-hotfix migration state were not independently verified during this planning session and remain operational verification items; they do not authorise any new production change.

Update 3.1 is now in planning only. No feature branch, application code, SQL migration, staging deployment or production change is authorised by this document.


## 13. Owner-approved execution controls (2026-11-29)

The owner approved the proposed Phase 0–7 development sequence and added the following binding delivery instruction:

- **No staging preview handoff before Phase 5 is complete.** After multilingual content preparation, Phase 6 internal regression and verification must also pass before a preview is presented for owner testing, in accordance with the standing staging-handoff rule.
- A preview must represent the consolidated, implemented feature—not a partial prototype, build-only success or unfinished integration.
- **Forward-progress / blocker policy:** investigate a surface issue proportionately. If the same issue repeatedly fails or a tool/environment/process step takes longer than reasonably expected, record the exact failure and evidence, time-box further attempts, then defer or route around it where safe and continue with independent work. Revisit the blocker at a planned checkpoint or when its dependency is reached.
- Do not conceal failures, weaken tests, change acceptance criteria silently, claim unverified success, or bypass security/data-integrity requirements. If a blocker is a genuine release/security/data-integrity gate, stop only the dependent work, explain the impact, and continue with unrelated tasks.
- Keep work in manageable sequential phases and deliver one consolidated result per phase. Maintain the MDR and dated conversation archive/index at meaningful milestones.

The owner has approved the development sequence only. This does not grant approval to modify production `main`, deploy production, or apply Live Supabase migrations. Existing production approval gates remain unchanged.


## 14. Phase 0 — codebase and data audit (2026-11-29)

**Status: source and production-schema audit completed; no application or database changes made.** The audit was read-only. No staging project was accessed, no production SQL was applied, and no user data was changed.

### Application architecture inspected on `main`

- The main application is a static website whose page markup, styles and most application logic are embedded in the approximately 4,200-line `index.html`. Lessons and Quiz are not separate application modules; the page loads supporting language/content registries, adapters, content files and feature scripts.
- The existing shared language registry supports `en`, `zh` and `ms`. `js/languages/adapters.js` currently provides search/display behaviour, not typed-answer validation. Its general search normalisers must not be reused as answer graders.
- `js/core/content-contracts.js` validates dictionary entries and translations, but has no Lesson-practice or Quiz typed-question contract.

### Lessons findings

- Lesson catalogues are loaded from language-owned static content: `data/languages/english-lessons.js`, `data/chinese-lessons.js`, `data/malay-lessons.js`, plus English and Malay expansion/translation files.
- Current practice records use `q`, `options` and a numeric `answer` index. Malay content can hold localized objects for prompts/options; the renderer resolves those through the selected learning/translation language.
- The browser currently renders radio options, evaluates the answer index locally, allows unlimited retries, tracks first-try/retry aggregates in memory, and calls authenticated RPCs to save completion and aggregate practice results.
- Lesson answer keys are part of the public static content sent to the browser. This is the existing trust model; it is acceptable only for non-secure learning practice, not for protected Quiz assessment material.
- Progress is stored separately in `public.lesson_progress`; scored summaries use `public.lesson_practice_results`; minimal attempt aggregates use `private.lesson_practice_attempts` through authenticated RPCs. The current aggregate model does not need raw response text.

### Quiz findings — production schema and runtime

- The frontend uses authenticated RPCs for availability, session start/resume, answer saving, submission, abandonment, history and completed review. The browser does not directly query the private Quiz tables.
- Production private tables are `private.quiz_question_bank` (717 rows), `private.quiz_sessions`, `private.quiz_session_questions` and `private.quiz_daily_question_reservations`. All have RLS enabled. Direct `anon` and `authenticated` SELECT/INSERT/UPDATE privileges on these private Quiz tables are false; no direct table access is granted to either role.
- The private Quiz tables have no RLS policies. This is consistent with the current deny-by-default private-schema model when combined with the absence of direct table grants and controlled RPC access; do not add broad policies as a shortcut.
- The inspected private Quiz RPC implementations are `SECURITY DEFINER`, use an empty `search_path`, require `auth.uid()`, and scope session reads/writes to the authenticated owner. Public wrapper RPCs are invoker functions with execute granted to authenticated and not anon.
- `private.quiz_session_payload(session_id,false)` omits correct option IDs, correctness flags and explanations. The review payload includes those fields only when `p_include_review=true`, and the review function first verifies that the session belongs to the caller and is completed. Submission computes correctness server-side from the private snapshot and enforces that all questions are answered before marking the session complete.
- Existing Quiz behaviour: one active session per account; answers can be edited before submission; session answer selections are saved as the learner progresses; fixed session sizes are 10/15/20; final scoring and allowance completion are server-side; completed answers are available through a separate review path.
- Current approved Quiz bank inventory from production: English 199 (114 knowledge, 15 word-definition, 70 Chinese-translation); Simplified Chinese 145; Malaysian Standard Malay 240. There are also 133 retired Chinese records. These are current live row counts, not content quality certification.
- The current typed-answer extension should reuse the session ownership, snapshot, answer-save and submit transaction boundaries. Expected answers and accepted alternatives must remain private; the active-session payload must not disclose correctness or answer variants.

### Production migration and security inspection

- The production migration ledger was read successfully. Its latest entry is `20261129024527 / swiftdictionary_update_3_0_1_malay_course_runtime`, confirming that the U3.0.1 runtime migration is recorded in Live Supabase. This verifies the migration ledger only; it does not verify the Cloudflare Pages deployment.
- Production table metadata confirms RLS is enabled for Lesson progress/results and Quiz private tables. Lesson progress policies are owner-scoped for SELECT/UPDATE and permit owner INSERT only for in-progress rows. Quiz private tables deny direct Data API access as described above.
- The Supabase security advisor reports ten informational `RLS enabled, no policy` findings across private-schema tables, including the Quiz tables. These are consistent with the private-table access model after checking direct grants. It also reports leaked-password protection disabled; this is an existing owner-excluded item and was not changed or brought into U3.1 scope.
- No staging database was accessed. U3.1 staging database use remains subject to explicit approval; production changes remain separately gated.

### Test and implementation readiness

- The repository includes a Quiz frontend validator at `scripts/quiz/validate-quiz-frontend.mjs` and Node test files using `node:test`. The validator asserts the authenticated Quiz RPC boundary, absence of direct private-table queries, session/review UI hooks and existing course-switch safeguards.
- The audit inspected the test source but did not execute the repository test suite: this session used GitHub file inspection and read-only Supabase metadata/query access, not a checked-out local runtime. No test pass is claimed.
- No separate root `package.json` was found at the expected path; the repository's test/run commands and complete workflow inventory still need to be confirmed from the repository's actual CI configuration before Phase 6.

### Phase 0 design conclusions

1. Reuse one accessible typing UI and shared input state machine, but keep separate Lessons and Quiz answer evaluators.
2. Lesson answers may remain in the public lesson content package under the existing client-evaluated practice model. Keep progress writes and attempt aggregates minimal; do not persist raw typed responses.
3. Quiz accepted-answer sets must live only in the private bank and immutable per-session snapshots. Add a server-side typed-answer save/evaluation path that stores only the minimum result required for later scoring/review, returns no pre-submission correctness signal, and preserves session ownership and transaction/allowance safeguards.
4. Add an explicit typed-practice schema contract instead of overloading the current dictionary contract. The existing search normalisers are not answer validators.
5. English, Chinese and Malay require distinct deterministic answer-normalisation tests. Chinese IME composition handling is a UI-level requirement; it must not submit when Enter merely confirms an IME candidate.
6. Phase 1 must settle retry/resubmission, hint, punctuation, scoring, answer-reveal and content-rollout behaviour before implementation. The existing Lessons unlimited-retry and Quiz edit-until-final-submit behaviours are sensible compatibility defaults, not yet newly approved U3.1 requirements.

**Phase 0 outcome:** architecture and production schema baseline are now documented. No U3.1 feature branch, application code, SQL migration or staging deployment was created. Proceed to Phase 1 only after the product contract is approved; then complete the detailed secure Quiz design before implementation.


## 15. Phase 1 — interaction and validation contract (owner-approved 2026-11-29)

**Status: approved product contract documented.** The owner approved the recommended defaults from the Phase 0 review. The details below convert those defaults into implementable acceptance rules. No application code, SQL, staging or production resource was changed in Phase 1.

### 15.1 Shared interaction contract

- Lessons and Quiz use the same accessible one-blank typing interaction and shared input component/state model. The evaluator and persistence path remain separate.
- Exactly one blank is supported in this release. A typed question must identify one answer slot; multiple/missing blank definitions fail content validation.
- The blank has a programmatic label, visible focus, keyboard support, mobile-friendly text input, clear correct/incorrect feedback where allowed, and screen-reader status announcements. Respect reduced-motion preferences.
- Enter submits only when the input is not in an active IME composition. For Chinese, composition start/end must be tracked; Enter used to select a candidate must never submit the answer.
- The component must not auto-translate, autocorrect, stem words, infer synonyms, or call AI. Do not silently replace user-entered characters.

### 15.2 Lessons behaviour

- Unlimited retries, preserving current practice behaviour.
- A hint becomes available only after the first incorrect attempt. A hint is optional authored content; if absent, do not render a dead hint control. Hints do not affect completion or scoring.
- Check correctness locally against the public Lesson typed-answer content, consistent with the existing public lesson-practice trust model. Do not treat this as a secure assessment boundary.
- On a correct response, show success feedback and continue through the existing lesson flow. Incorrect responses allow another attempt.
- Keep the raw response only in transient component memory for the active interaction. Do not add raw typed responses to progress, practice summaries, analytics or logs.
- Existing completion, lesson progress and first-try/retry aggregate behaviour must remain intact. For new typed questions, first-try correctness and retry count may be aggregated without retaining the response text.

### 15.3 Quiz behaviour

- One final session submission. Before final submission, a learner may revisit and edit any answer, including a typed answer. No per-question resubmission/finalisation.
- Do not reveal correctness, accepted alternatives, answer hints or answer keys while the session is in progress. Do not show green/red correctness feedback on each typed answer.
- Typed questions carry the same one-point weight as every other Quiz question. Existing session totals, percentage rounding and completion/allowance transaction remain authoritative.
- A typed answer is sent transiently to an authenticated server-side evaluation RPC. The server compares it to the private expected answer/accepted-alternative snapshot and stores only the resulting correctness boolean and answered timestamp (plus existing question/session metadata). It must not store raw typed text in a table, JSON snapshot, error detail, analytics or logs.
- The active-session payload may return prompt, input type, position and saved/answered status, but must never return expected answers, accepted alternatives, normalised expected strings, correctness booleans or explanation/review fields.
- If an unfinished session is resumed, the previously entered raw text is not restored because it is intentionally not persisted. Show the question as requiring re-entry to change/confirm the answer; saving a new answer replaces the stored correctness result. Explain this in the UI when a saved typed response cannot be restored. Do not imply the previous text is recoverable.
- Final submit validates every question is answered, calculates the score on the server and commits the completion/allowance transaction atomically. Only the completed review endpoint may return the expected answer and explanation, after verifying session ownership and completed status. Review displays the canonical expected answer; accepted alternatives are not exposed as an exhaustive list unless separately approved.
- Preserve existing one-active-session-per-account, answer-editing, abandon/resume, session snapshots, course/translation language binding and ownership checks.

### 15.4 Deterministic answer normalisation and matching

Normalisation is deliberately narrow and identical in client Lesson checks and server Quiz checks where the language rules overlap. The server is authoritative for Quiz.

1. Require a string input; reject non-string values, empty values and values over the agreed safe input-length bound (initial implementation target: 128 Unicode code points after trimming).
2. Apply Unicode NFC canonical composition. Do not use NFKC compatibility folding because it may merge visually/semantically distinct characters.
3. Trim leading/trailing Unicode whitespace and collapse each internal whitespace run to one ordinary space. Do not strip internal spaces.
4. English and Malay: compare with locale-independent Unicode case folding. Do not strip accents/diacritics, remove punctuation, stem words, or transliterate.
5. Simplified Chinese: compare case-sensitively after NFC and whitespace handling. Do not convert Traditional/Simplified characters, remove tone marks, transliterate pinyin, or perform character/word segmentation.
6. Punctuation adjacent to the blank belongs to the surrounding prompt and is not part of the answer. Punctuation typed inside the answer must match exactly after NFC. Do not silently map straight/curly apostrophes, hyphen variants or full-width punctuation.
7. An answer is accepted only if it matches the canonical expected answer or one explicitly curated accepted alternative after the above language normalisation. No fuzzy threshold, substring match, token reorder, synonym lookup or semantic grading.
8. Apply the same length and normalisation contract server-side. Avoid returning normalised submitted/expected text in errors or logs.

### 15.5 Content contract and readiness thresholds

- Introduce a dedicated typed-practice content schema rather than overloading the dictionary entry/translation contracts or current multiple-choice 'q/options/answer' shape.
- Each record must have a stable unique ID, learning language, course/lesson association, prompt with exactly one blank marker, expected answer, optional explicitly reviewed accepted alternatives, optional Lesson hint, difficulty/topic metadata where applicable, and provenance/review status.
- Expected answers and alternatives must be strings, non-empty after normalisation, unique after normalisation, within the length bound and not contain the blank marker. Reject duplicate IDs and contradictory answer definitions.
- Every alternative must be explicitly authored/reviewed for the exact prompt and intended learning objective. No auto-generated alternative expansion.
- Lessons typed practice can be enabled for a language only when at least 10 approved typed questions exist and they are distributed across at least 3 lesson units. This gates only the typed question mode, not the course or dictionary.
- Quiz typed question selection can be enabled for a language/difficulty only when at least 20 approved, distinct typed questions exist for that exact language and difficulty, sufficient to fill the largest existing 20-question session without repeats. If the threshold is not met, omit typed questions for that language/difficulty; do not lower the threshold or repeat items to fill a session.
- English, Simplified Chinese and Malaysian Standard Malay are validated independently. A language failing readiness remains unavailable for this question type only; other language features continue normally.

### 15.6 Security, privacy, retention and operational rules

- Quiz expected answers and accepted alternatives live only in the private Quiz bank and immutable per-session private snapshots. No expected answer may appear in public static files, HTML, JavaScript bundles, browser storage, network payloads before final review, or error text.
- The Quiz RPC must authenticate the caller, lock/verify the owned in-progress session, verify the question belongs to that session and is a typed question, evaluate server-side, update only correctness/answered state, and return no correctness signal before submission.
- Keep private tables inaccessible through direct anon/authenticated Data API grants. Use narrow authenticated RPC wrappers; SECURITY DEFINER functions must retain an empty search_path, explicit auth.uid()/owner checks, and safe grants.
- Do not store raw typed responses, including temporary JSON/session columns. Do not add answer-text logging or telemetry. Existing data deletion/account isolation rules must cover any new boolean answer state and snapshots.
- No new allowance category or charge is introduced. Existing server-side completion and Asia/Kuala_Lumpur reset rules remain unchanged.
- Do not use paid services or introduce recurring costs for answer evaluation.

### 15.7 Phase 1 acceptance checklist

- [ ] Shared single-blank input and state contract; separate Lesson and Quiz evaluation/persistence.
- [ ] Lessons: unlimited retries; optional hint after first incorrect attempt; no hint penalty.
- [ ] Quiz: one final submission; edits allowed until submission; no pre-submit correctness; equal point weight.
- [ ] Quiz raw input transient only; server stores correctness state only; resume clearly requests re-entry if editing.
- [ ] Correct answers revealed only in owner-verified completed review.
- [ ] NFC + whitespace rules and distinct English/Malay case folding vs Chinese case-sensitive rules covered by tests.
- [ ] Punctuation boundary/internal punctuation behaviour specified; no fuzzy, stemming, synonym or transliteration acceptance.
- [ ] Lesson and Quiz per-language readiness thresholds enforced without gating the rest of a course.
- [ ] Accessibility, keyboard, mobile, screen-reader, reduced-motion and Chinese IME behaviours included in implementation tests.
- [ ] Privacy/legal and content provenance checks retained for Phase 5/6/release review.

**Phase 1 outcome:** product interaction and validation defaults are now approved and sufficiently specified for Phase 2 secure Quiz architecture design. Implementation still must not begin until Phase 2 is designed and reviewed. Staging preview remains blocked until Phase 5 is complete and Phase 6 internal verification passes. Production 'main', Live Supabase and production deployment remain separately approval-gated.
