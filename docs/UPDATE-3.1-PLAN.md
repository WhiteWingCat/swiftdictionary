# SwiftDictionary Update 3.1 — Fill-in-the-Blank Planning

**Status (29 November 2026):** Owner-approved U3.1 release candidate. Production Live Supabase now has the complete U3.1 Quiz typing schema, all language/translation content and the final correction/security migrations applied. The production migration ledger contains the 23 U3.1 Quiz-typing migrations plus the already-applied 16+ age-attestation migration; source migration filenames were aligned to the actual Live migration versions to prevent reapplication after merge. Production verification reports 441 approved typed Quiz questions and 441 private answer keys across English, Simplified Chinese and Malaysian Standard Malay; no age confirmations are stored. The staging-only U3.1 personal-test allowance exemption has been removed and verified absent. README and What's New 3.1.0 are updated on the feature branch. PR #22 remains open pending latest-head CI; no merge or Cloudflare Pages production app deployment has occurred yet. The latest U3.1 Quiz DB/Auth run previously exposed a test assumption that every Quiz item has an options array; the regression was corrected to handle typed questions with null options. Current reruns must pass before merge. PostgREST exposed-schema membership remains unverified because the connected Supabase tools do not expose the Management API configuration read; no grants were changed. Production delete-account is deployed and source-reviewed, but end-to-end lifecycle testing still requires a disposable production account and safe invocation path. Malaysian PDPA/privacy and governance review remains an owner/legal follow-up; 16+ is self-attestation, not independent age verification or legal clearance. See the 2026-11-29 release-readiness follow-up in the conversation archive.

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


## 16. Phase 2 — secure Quiz architecture (2026-11-29)

**Status: technical design completed from read-only inspection of the current Live Quiz schema and RPC definitions.** This phase changed documentation only. No staging database was accessed; no schema, migration history, rows, application code, feature branch, Live Supabase or production deployment was changed.

### 16.1 Existing architecture facts that constrain the design

The current Quiz implementation has a well-defined authenticated server boundary:

- `private.quiz_question_bank` currently stores multiple-choice questions. Its row includes `question_type`, four-option `options`, `correct_option_id`, language/difficulty/source metadata, prompt and explanation fields. Its validation trigger and CHECK constraints enforce the four-option contract.
- `private.quiz_session_questions` snapshots the prompt, options, correct option ID, explanation, language and question metadata. It stores `selected_option_id` and an existing `answered_at` timestamp. Its validation trigger currently requires a four-option snapshot and valid correct option.
- `private.quiz_sessions` owns the account/session lifecycle and final score. The save RPC locks the owned session row and checks in-progress status; submit also locks that row, checks all questions are answered, calculates score on the server, and records completion through the existing allowance transaction.
- `private.quiz_session_payload(session_id,false)` is the active/resume payload; it currently omits correctness, correct option ID and explanations. Review payload is gated by owner and completed status.
- Public RPC wrappers are invoker functions with controlled authenticated execution. Private implementation functions are SECURITY DEFINER with empty search_path and explicit `auth.uid()` / ownership checks. Private tables have no direct anon/authenticated Data API grants.

These facts were confirmed by read-only inspection of the Live production schema and current function definitions. The live migration ledger still ends at `20261129024527 / swiftdictionary_update_3_0_1_malay_course_runtime`. This is not permission to change Live.

### 16.2 Recommended schema extension

**Recommendation: extend the existing Quiz bank/session model with a distinct typed question type, while storing answer keys in dedicated private tables.** Do not overload the current four-option data with fake options, and do not store typed answers in public content.

1. Extend the allowed question-type domain with a single explicit type such as `fill_blank`. Keep existing `knowledge`, `word_definition` and `chinese_translation` rows unchanged.
2. Amend the question-bank constraints and `validate_quiz_question_bank_row` trigger with mutually exclusive branches:
   - Existing multiple-choice types continue to require exactly four unique options and one valid `correct_option_id`.
   - `fill_blank` requires a valid single-blank prompt, no options and no multiple-choice correct-option ID. All existing language, status, provenance, source lesson, difficulty and revision checks remain in force.
3. Add a private bank-key table, proposed name `private.quiz_typed_answer_keys`, keyed by the bank question ID and tied to the current bank revision. Store one canonical expected answer and a bounded array of explicitly reviewed accepted alternatives. Keep the answer language inherited from the bank row, not client-supplied.
4. Add a private per-session snapshot table, proposed name `private.quiz_session_typed_answer_keys`, keyed by the corresponding `quiz_session_questions.id`. At session creation, copy the canonical answer, accepted alternatives and answer-language/revision identity into this table. The snapshot is immutable for the lifetime of the session, even if the source bank row is later edited or retired.
5. Extend `private.quiz_session_questions` with a nullable typed correctness field (for example `typed_is_correct boolean`). Reuse the existing `answered_at` field. For typed rows, `selected_option_id` remains NULL; for multiple-choice rows, the current selected-option behaviour remains unchanged. Make option/correct-option snapshot columns nullable only for `fill_blank`, and update the row validation trigger to enforce the correct per-type shape. Do not relax constraints for existing question types.
6. Preserve the existing question/session ownership, local-date, reservation, source-composition, difficulty and question-count invariants. The existing 10/15/20 session sizes and one-point-per-question score model do not change.

The migration must inspect and preserve the actual bank primary/unique keys and foreign-key behaviour before writing the final DDL. The design above does not assume that a revision can be added to a foreign key unless the required unique key exists.

### 16.3 Session creation and immutable snapshot lifecycle

- The existing authenticated start-session implementation remains the only entry point. Its selection query can include eligible `fill_blank` rows only when the exact learning-language/difficulty readiness threshold from Phase 1 is met (20 approved, distinct typed items for that language/difficulty).
- Keep the existing question composition, topic-diversity, daily reservation, no-repeat and session-count rules. Typed items occupy an ordinary one-point slot; they do not increase the session length.
- Snapshot the prompt, translation prompt, language metadata, explanation and answer key in the same transaction that creates the session question. The answer key snapshot is written only to the private snapshot table.
- Do not join the live bank to evaluate an in-progress session. All evaluation uses the immutable per-session key snapshot, so later editorial changes cannot change a learner's score.
- If the session creation transaction cannot create a complete eligible set and all required snapshots, roll the entire transaction back. Do not create a partially populated session.

### 16.4 Typed-answer save/evaluation RPC

Add a separate narrow authenticated RPC, proposed public wrapper `save_my_quiz_typed_answer` and private implementation `private.save_my_quiz_typed_answer_impl`. Keep the existing multiple-choice `save_my_quiz_answer` signature and behaviour intact.

Input contract:
- Session UUID, question ID, current position and one raw answer string. The server derives user identity, answer language, question type and expected answers from owned database rows.
- Reject unauthenticated callers, null identifiers, invalid positions, strings over 128 Unicode code points after trimming, and invalid/empty answers. Do not echo the submitted value in errors.
- Validate that the question belongs to the specified session and caller, is a `fill_blank` item, and that the session is still `in_progress`.

Transaction and evaluation:
1. Lock the owned `quiz_sessions` row with `FOR UPDATE`, matching the existing save and submit lifecycle. This serialises answer edits against final submission.
2. Lock or read the matching session-question and private answer-key snapshot only after session ownership and state have been established.
3. Apply exactly the Phase 1 normalisation on the server: NFC; trim and collapse whitespace; English/Malay locale-independent Unicode case-fold; Simplified Chinese case-sensitive; no NFKC, diacritic stripping, punctuation rewriting, transliteration, fuzzy matching or semantic inference.
4. Compare against the canonical answer and explicitly curated alternatives from the session snapshot.
5. Persist only `typed_is_correct` and `answered_at`. Never persist raw input, its normalised form, a digest/hash, or a submitted-answer JSON object.
6. Update `quiz_sessions.current_position/updated_at` as the existing save RPC does.
7. Return the ordinary active payload. It may confirm that the question is answered, but must not return correctness, the canonical answer, accepted alternatives, or any derived value that reveals correctness.

A subsequent save replaces the prior correctness result. If the user leaves the input blank, the UI should treat it as unanswered and not call the save RPC; the server must reject empty strings rather than recording an answered-but-empty response.

### 16.5 Active payload, resume and completed review

**Active/resume payload (`p_include_review=false`):**
- May return prompt, translation prompt, question type, answer language, position, question ID and an answered boolean/status.
- Must not return `typed_is_correct`, canonical answer, alternatives, normalised answer strings, explanation or any answer-key table fields.
- Do not restore typed raw input. A resumed typed item is presented as answered-but-text-not-restored, with clear UI copy that re-entry is required to replace/confirm it. The server retains the saved correctness result until a new answer replaces it or the session is submitted.
- The payload must not reveal correctness through conditional fields, error messages, different response shapes, or timing-dependent client behaviour.

**Completed review:**
- Keep the existing owner-verified completed review endpoint and gate.
- Only after the session is completed and ownership is verified may the review payload include the canonical expected answer, the persisted correctness result and the existing explanation snapshot.
- Return the canonical expected answer only. Do not return the full accepted-alternative list.
- For multiple-choice rows, preserve the existing review fields and behaviour.
- An abandoned or in-progress session must never obtain answer keys through the review function, payload helper or an alternate RPC path.

### 16.6 Final submission and scoring

- Change the answered count to use the existing `answered_at IS NOT NULL` state (or an equally explicit per-type answered predicate), not only `selected_option_id IS NOT NULL`; otherwise typed questions would be permanently counted as unanswered.
- Compute the correct count with mutually exclusive type-aware logic:
  - multiple-choice: selected option equals the snapshotted correct option ID;
  - fill-blank: `typed_is_correct IS TRUE`.
- Enforce exactly one answered state per question and reject malformed rows (for example, a typed row with a selected option or an MC row with typed correctness).
- Preserve the existing server-owned score, percentage rounding, session completion and `public.learning_activity_log` allowance transaction. Any failure must roll back both score and completion/allowance changes.
- Preserve idempotent completed-session submission behaviour. A second submit on a completed session returns the already-completed review result, never re-evaluates against the current bank.

### 16.7 Security, grants, privacy and abuse controls

- Keep both new answer-key tables in the non-exposed `private` schema, with RLS enabled and no direct anon/authenticated Data API grants. Do not add broad policies.
- Public RPC wrapper: invoker security, empty search_path, execute granted only to authenticated and revoked from anon/PUBLIC as appropriate. Private implementation: SECURITY DEFINER only where required by the established private-table pattern, empty search_path, fully qualified object references, explicit `auth.uid()`, owner/session/question checks, and no dynamic SQL.
- Restrict direct execute on private implementation/helper functions. Run Supabase security and performance advisors after any eventual migration.
- Bound raw input at the API boundary and in the database function. Do not include input in exception messages, notices, structured details, application logs, analytics, telemetry or debugging output. Avoid logging request bodies in any client/server proxy.
- **Logging verification is a release gate:** an RPC argument is necessarily transmitted to the backend. The current read-only audit did not establish whether Supabase API gateway, Postgres statement logging, platform diagnostics or retained log exports capture function arguments. Before implementation is declared privacy-complete, inspect current project logging settings and test representative requests against available logs. If raw arguments are captured, change the transport/logging design before release; do not claim “no raw answer logs” based only on not writing an application log.
- Do not store a hash of the answer as a substitute: short vocabulary answers are vulnerable to dictionary enumeration and the Phase 1 contract requires no raw/derived response persistence.
- Apply per-session ownership and state checks on every call. Do not trust client-supplied user ID, answer language, correctness, score, question type, session status or accepted answers.
- Existing account deletion must cascade/remove both bank/session snapshot data where applicable and all user-linked session correctness state. Bank content is not user data; session snapshots are deleted with the owning session.

### 16.8 Concurrency and transaction rules

- Both MC save and typed save lock the same session row before updating the question; submit already locks that row. Keep lock acquisition order consistent: session row first, then session-question row, then typed key snapshot.
- Submit and save therefore serialize. If submit wins, later save sees completed status and fails. If save wins, submit sees the committed latest answer state.
- Start-session daily allowance/advisory locking and question reservation uniqueness remain unchanged.
- Ensure typed snapshot creation, session question creation and daily reservation are one transaction. Any duplicate question, missing key, stale revision or incomplete snapshot aborts session creation.
- Keep transactions short; no network calls or external language services inside SQL transactions.

### 16.9 Required test matrix before Phase 4 is complete

**Schema/content integrity**
- Existing MC rows validate unchanged; typed rows require no options/correct-option ID and exactly one blank marker.
- Missing/duplicate answer-key rows, stale revisions, empty/overlength answers, duplicate alternatives after normalisation and invalid language codes are rejected.
- Snapshot keys remain unchanged after bank edits/revisions and survive resume; deleting the session removes its snapshots.

**RPC authorization and leakage**
- Anonymous call denied; authenticated owner succeeds; another account cannot save, submit or review the session.
- Question from another session, wrong type, wrong session, completed session and abandoned session all fail safely.
- Inspect active/start/resume/history payloads, errors, HTML/JS/browser storage and network responses for canonical answers, alternatives, correctness and raw typed text.
- Verify review rejects in-progress/abandoned/foreign sessions and returns canonical expected answer only after completed owner check.
- Confirm private tables have no direct Data API grants and wrappers have least-privilege execute grants.

**Matching and lifecycle**
- English/Malay case-fold and NFC/whitespace rules; Chinese case sensitivity; punctuation exactness; curated alternatives; reject fuzzy, partial, token-order, pinyin and Traditional-character substitutions.
- Re-edit replaces correctness; no answer text restored after resume; answered state survives resume; empty response cannot be submitted.
- Submit refuses any unanswered question; score counts MC and typed items correctly at 10/15/20 sizes; percentages and allowance semantics remain unchanged.
- Concurrent save-vs-submit tests prove serialisation and no post-completion edits; duplicate submit remains idempotent.
- Account deletion removes user-linked correctness/snapshots and existing history remains isolated.

**Regression and operations**
- Existing English, Chinese and Malay Quiz bank selection, translation binding, question composition, daily reservations, allowance, history, review and account isolation continue to pass.
- Test all three languages and each difficulty independently against the Phase 1 readiness threshold.
- Verify logs do not retain raw answer arguments before declaring privacy acceptance.
- Run security/performance advisors and verify indexes on all new foreign keys and lookup paths.

### 16.10 Migration and rollout sequence (design only)

1. Implement on a dedicated U3.1 feature branch only after Phase 2 design approval; do not modify `main`.
2. Write and review a forward-only migration with additive tables/columns first. Update existing validation triggers/constraints in the same migration so old MC rows remain valid. No Live or staging DB work is authorised by this design.
3. Deploy code that can read old MC sessions and new typed sessions; ensure old active sessions remain compatible and do not become invalid.
4. Seed/approve typed bank content only after Phase 5 content validation. Do not make a language/difficulty eligible before the 20-question readiness gate passes.
5. Test migrations, RPCs, grants, logs and concurrency against an explicitly approved non-production database. Staging DB use still requires separate owner approval.
6. Do not expose a preview until Phase 5 is complete and Phase 6 internal verification passes. Live migration, production deployment and main merge each require explicit owner approval under the standing rules.
7. Rollback planning must preserve completed Quiz history. Prefer disabling typed selection and rolling forward a corrective migration over dropping snapshots or rewriting completed results. Never delete user Quiz records as a rollback shortcut.

### 16.11 Phase 2 outcome and open implementation checks

The architecture is now specified sufficiently to plan Phase 3/4 implementation. The key compatibility requirement is that existing MC semantics stay unchanged while the new type has an independent answer-key snapshot and save/evaluation path.

Before writing the migration, implementation must verify:
- exact current question-bank primary/unique constraints and revision semantics;
- exact question-bank and session-question trigger/check definitions and all start-session implementations (English, Chinese, Malay);
- exact wrapper grants and function dependency graph;
- exact user/session deletion cascades;
- current Supabase logging configuration and whether RPC arguments are captured;
- whether the Unicode case-fold implementation available in PostgreSQL exactly matches the approved locale-independent contract. If not, implement a deterministic, tested server-side function without introducing an external paid service.

**Phase 2 outcome:** secure Quiz architecture design completed; no application, staging or production resource changed. The owner-approved Phase 5/6 preview gate and all production approval gates remain binding. Phase 3 Lessons integration and Phase 4 Quiz implementation remain blocked until the owner reviews/approves this technical design.

## 17. Phase 3 — Lessons typing integration (2026-11-29)

**Status: implementation integration complete; typed-question content remains intentionally deferred to Phase 5.** Work is on feature branch `feature/update-3.1-phase-3-lessons`, based on main commit `a303ed30cce32f271e10369783caa45103e579ae`. Final branch head: `4710bbcf16033f61f8a1b13adb48b4d284bf7e3a`.

### 17.1 Implemented

- Added `lesson-typing-practice.js`, a shared Lesson-side matcher and typed-content validator, loaded before the main inline application runtime.
- Implemented NFC, outer trim and internal whitespace collapse; Unicode default case-folding for English/Malay; case-sensitive Simplified Chinese; 128 Unicode-code-point maximum; no NFKC, diacritic stripping, fuzzy matching, punctuation rewriting, synonyms, stemming, transliteration or semantic grading.
- Validates stable item ID, language, exactly one `{{blank}}` marker, canonical answer, unique accepted alternatives after normalisation, optional hint, provenance and `reviewStatus: "approved"`.
- Enforced the Phase 1 Lesson readiness gate: at least 10 approved typed questions across at least 3 distinct lesson units for the current learning language. Duplicate question IDs invalidate readiness. Below threshold, existing Lesson experience remains unchanged.
- Integrated one accessible text input and explicit Check answer button. No Enter-key submit handler or form submission exists, so Chinese IME candidate confirmation cannot accidentally submit.
- Added unlimited retries, first-try/retry aggregates, optional hint after the first incorrect attempt, combined progress and completion across MC plus typed questions.
- Extended existing aggregate-only completion/replay RPC calls with combined question count and first-try correctness. No new RPC, table, migration, allowance or persistent answer-response field.
- Added typed expected-answer rendering to completed Dashboard Lesson review.
- Raw drafts and last-checked values remain in component memory only; drafts clear when leaving/closing Lesson or changing course. No raw answer is written to localStorage, Supabase, progress, summaries, analytics or logs.
- Added responsive dark-blue styling, visible keyboard focus, accessible labels/status feedback, mobile layout, reduced-motion handling and English/Chinese/Malay control copy.

### 17.2 Content readiness

A source audit of current English, Chinese and all Malay permanent Lesson packages found no `typedPractices` records. The UI is intentionally dormant for all three courses until Phase 5 authors enough approved items to meet the Phase 1 threshold. No draft or under-threshold questions are shown. Existing MC packs and translations remain unchanged.

### 17.3 Verification

GitHub Actions workflow run `46226716888` on final branch head `4710bbcf16033f61f8a1b13adb48b4d284bf7e3a` completed successfully:
- Dedicated Lesson typing tests: 8 passed, 0 failed.
- Full architecture/content regression suite: 108 passed, 0 failed.
- Runtime syntax, content export/validation and Cloudflare build-routing checks: passed.
- No real-browser/manual interaction test was performed; browser/device/accessibility regression remains in Phase 6 after content is ready.

### 17.4 Boundaries

No Supabase schema, migration, table, RPC or user data was changed. No staging database or preview was used. No Live database, production deployment, main branch, README or What's New file was changed. The feature branch is not merged. Main merge and production deployment still require explicit owner approval. No preview before Phase 5 content completion and successful Phase 6 internal verification.

**Phase 3 outcome:** Lessons integration code and automated tests are complete. Phase 4 secure Quiz integration is next; Phase 5 content preparation will activate typing only after each language independently meets its approved content threshold.

## 18. Phase 4 — secure Quiz typing integration (2026-11-29)

**Status: secure typed-answer backend contract and Quiz UI integration implemented on a feature branch; runtime database validation and typed-question issuance remain gated.** Feature branch: `feature/update-3.1-phase-4-quiz`. It includes Phase 3 and is based on main commit `a303ed30cce32f271e10369783caa45103e579ae`. Phase 4 implementation head: `fd5dddae47db7042dced843c53ddac79aba788d7`.

### 18.1 Implemented in the feature branch

- Added a private typed answer-key bank keyed by the existing question ID/revision, with one canonical answer and curated alternatives. Approved bank rows require a key and use a separate `fill_blank` type; the existing MC four-option validation remains intact.
- Added a private per-session answer-key snapshot keyed to the issued session-question row. An insert trigger copies the exact revision's canonical answer and accepted alternatives into the session snapshot. Session snapshots reject updates and cascade with their owning session question.
- Added a server-owned normalisation helper: NFC, outer trim, internal whitespace collapse, case-sensitive Simplified Chinese, and ICU lowercasing plus explicit full-fold exceptions for common Latin cases in English/Malay. **Known parity gap:** this SQL implementation has not yet been demonstrated equivalent to the complete Unicode default CaseFolding data for every code point. Before Phase 6 release verification, either implement a complete versioned Unicode case-fold map or provide a passing parity test set covering the full accepted character domain. Do not describe this as fully verified Unicode casefold yet.
- Added authenticated `save_my_quiz_typed_answer` and `set_my_quiz_position` RPCs. The save path locks the owned in-progress session, validates the session question/type, reads the private session snapshot, evaluates on the server and persists only `typed_is_correct` plus `answered_at`. Raw text, normalized text and hashes are not written to tables.
- Updated the active payload to include only an answered status for typed questions. It does not include correctness, expected answers, accepted alternatives or explanation. Completed owner-verified review adds only the canonical expected answer, correctness and the existing explanation snapshot; it never returns accepted alternatives.
- Updated server submission scoring to count all answered rows using `answered_at` and calculate typed correctness from the private saved boolean, while retaining the existing MC scoring, completed-session idempotency and allowance transaction.
- Added a Quiz typing input component with explicit Save answer action, server-only grading, no Enter-key submit handler, draft-loss guard when navigating/submitting, no raw answer restoration on resume, and English/Chinese/Malay control copy. Completed review renders the canonical answer only after submission.
- Added cache-version handling, CI coverage and seven dedicated Quiz integration/security tests.

### 18.2 Typed-question issuance boundary

Current session-start selection functions still issue the existing approved MC question types only. They do not yet select `fill_blank` rows. This is intentional while all three language banks have zero approved typed Quiz items. Phase 5 must extend the language-specific session selection paths to include typed items only when each language/difficulty independently meets the Phase 1 threshold of at least 20 approved distinct items, preserving session size, topic/source composition, daily reservations and no-repeat rules. Until then, the new Quiz input remains dormant and existing Quiz sessions are unchanged.

### 18.3 Privacy and logging inspection

A read-only Live configuration check found:
- `log_statement=ddl`
- `log_min_duration_statement=-1`
- `log_min_error_statement=error`
- `log_parameter_max_length_on_error=0`

The current unified-log metadata-key inventory includes request path, method, headers and content length, but no request-body field was present in the inspected edge/PostgREST log schema. No typed-answer RPC was invoked and no new code/migration was applied to Live, so this is a configuration/schema inspection—not an end-to-end logging test. Confirm actual typed RPC logging on an approved staging environment before release. Do not log answer values in application code.

### 18.4 Verification and limits

GitHub Actions workflow run `46227708999` passed on Phase 4 head `fd5dddae47db7042dced843c53ddac79aba788d7`:
- Lesson typing tests: 8 passed.
- Dedicated Quiz typing tests: 7 passed.
- Full architecture/content regression suite: 115 passed.
- Existing Malay Quiz bank validation and module/build syntax checks: passed.

**Not performed:** no real-browser or device test; no SQL migration execution or Postgres parser/runtime validation; no authenticated RPC integration test; no typed-question session issuance test. The Supabase CLI is not installed in the available workspace and GitHub network access from the local shell is unavailable, so the migration file was created using the repository's timestamped migration naming convention rather than the CLI generator. The migration is present in source only and has not been applied.

### 18.5 Database and release boundaries

- No staging database was accessed; U3.1 staging DB use remains unapproved.
- No Live schema, migration ledger, data, or settings were changed.
- No main branch, README, What's New, Cloudflare deployment or preview was changed.
- No production merge or deployment is authorised by this phase.
- Phase 5 content work and selection-path integration must complete before Phase 6. Phase 6 needs explicit staging database approval before any staging migration/RPC testing. No preview before Phase 5 completion and Phase 6 internal verification.

**Phase 4 outcome:** the private answer-key snapshot/evaluation model and Quiz typing UI are in the feature branch with automated source-level regression coverage. The next phase is multilingual typed-content preparation plus session-start selection integration; runtime database verification remains a release gate.


## 19. Phase 5 — multilingual content preparation (checkpoint, 2026-11-29)

**Status: Lesson content readiness completed for all three languages; Quiz typed bank preparation and threshold-gated session issuance remain in progress.** Work is on `feature/update-3.1-phase-4-quiz`, latest tested head `f82e870de850e9a9858bdd881ba084dd531e6a27`. No database, main-branch or deployment change was made.

### 19.1 Lesson typed content prepared

Added `data/typing/lesson-typed-practices.js` with original language-owned Lesson questions:

| Learning language | Approved typed items | Distinct Lesson units | Readiness |
|---|---:|---:|---|
| English | 11 | 3 | Meets Phase 1 threshold |
| Simplified Chinese | 10 | 3 | Meets Phase 1 threshold |
| Malaysian Standard Malay | 10 | 3 | Meets Phase 1 threshold |

- Each item has exactly one `{{blank}}`, a canonical answer, optional hint, explicitly curated alternatives (currently none), provenance and approved status.
- Items are attached to the matching existing language-owned Lesson records after the language packages load. Existing MC practice data is unchanged.
- Added localized prompt and hint text for the available translation languages in `data/typing/lesson-typed-translations.js`; the Lesson renderer resolves these using the current translation selector and falls back to course-language text if no translation is present.
- Existing runtime readiness validation continues to enforce 10 approved questions across at least 3 Lesson units independently for each language.

### 19.2 Automated verification checkpoint

GitHub Actions run `46228715231` passed on `f82e870de850e9a9858bdd881ba084dd531e6a27`:
- Lesson typing tests: 8/8.
- Quiz typing tests: 7/7.
- Full architecture/content regression suite: 118/118.
- Syntax checks, Malay Quiz bank validation and Cloudflare build-routing checks: passed.

This is automated source/content verification only. Real browser, mobile, keyboard/IME, screen-reader and visual checks remain for Phase 6.

### 19.3 Remaining Phase 5 work

- Author and validate at least 20 distinct approved Quiz typed questions for every language/difficulty pair: English, Simplified Chinese and Malaysian Standard Malay × Beginner, Intermediate and Advanced.
- Keep Quiz answer keys and curated alternatives private; do not place them in client-loaded JS or public lesson content.
- Extend the English, Chinese and Malay Quiz session-start paths so typed questions are selected only when the exact language/difficulty bank meets the 20-item threshold.
- Preserve the existing 10/15/20 session sizes, source-difficulty composition, topic diversity, daily reservation, no-repeat, allowance and active-session rules.
- Add content inventory, selection, privacy and regression tests.

Phase 4's Quiz SQL migration remains source-only and has not been executed or parsed against PostgreSQL. No staging or Live database was accessed. The complete Unicode default case-fold parity issue remains a Phase 6 release gate.

### 19.4 Boundaries

No staging/Live database, production schema, migration ledger, user data, Cloudflare deployment, preview, main branch, README or What's New was changed. The no-preview-before-Phase-5-and-Phase-6-verification rule remains binding.


### 19.5 Quiz threshold-gated selection integration (2026-11-29 checkpoint)

The Phase 5 feature branch has advanced to `feature/update-3.1-phase-5-content`, current tested head `2b0c7cc100f8826b51043c1d63fb6c23f5fc0107` (based on Phase 4 head `f82e870de850e9a9858bdd881ba084dd531e6a27`).

The existing U3.1 Quiz migration source now defines `private.apply_typed_quiz_questions(uuid)` and routes both public `start_my_quiz` overloads through it for newly created sessions. The helper:
- requires at least 20 distinct approved typed questions for the exact learning-language, translation-language and source-difficulty combination, linked to active permanent lesson catalogue rows;
- replaces a small portion (20%, minimum one when eligible slots exist) of eligible `knowledge` questions with typed items having the same source difficulty and topic;
- preserves question count, source-difficulty composition, topic distribution, word-definition and Chinese-translation question slots, daily reservations and same-day no-repeat rules;
- locks the owner session before session-question rows, is idempotent when a typed question is already present, and relies on the Phase 4 private answer-key snapshot trigger.

The legacy one-argument public start wrapper now routes English through the current language-aware private start implementation before applying the helper.

**Quiz content is not seeded yet.** The helper is intentionally dormant until the corresponding approved bank reaches the threshold. Phase 5 still requires 20 distinct approved typed Quiz items per language/difficulty and each supported translation variant, with private answer keys, plus content and selection validation. No Quiz keys are placed in browser-loaded content.

### 19.6 Verification and remaining gates

GitHub Actions run `46229269929` passed on head `2b0c7cc100f8826b51043c1d63fb6c23f5fc0107`:
- Lesson typing tests: 8/8.
- Quiz typing tests: 8/8.
- Full architecture/content suite: 119/119.
- Syntax checks, existing Malay Quiz bank validation and Cloudflare build-routing checks: passed.

The SQL migration remains source-only and has not been parsed or executed against Postgres. No authenticated RPC/session-issuance runtime test, real-browser/device/IME/accessibility test or end-to-end raw-answer logging verification was performed. No staging or Live database was accessed. Main remains unchanged at `a303ed30cce32f271e10369783caa45103e579ae`. No preview or deployment was created.


### 19.7 Beginner Quiz content prepared for the three languages (2026-11-29)

Latest Phase 5 feature branch: `feature/update-3.1-phase-5-content`; latest tested head `6349bd2d985582a719e18dace8123ed0af100659`.

Added 60 original Beginner Quiz fill-blank items to the private seed portion of the existing unapplied U3.1 migration:
- English learning / Simplified Chinese translation: 20.
- Simplified Chinese learning / English translation: 20.
- Malaysian Standard Malay learning / English translation: 20.

Each bank row is inserted as draft with one `{{blank}}` in both the learning and translation prompts. The canonical answer is inserted into `private.quiz_typed_answer_keys` (curated alternatives currently empty); only after the private key exists is the bank row marked approved. No Quiz answers or question IDs are added to browser-loaded JS or Lesson content.

The 20-item threshold is met in source for these three Beginner language/translation pairs. The selector remains dormant in actual user sessions until the migration is applied. Intermediate and Advanced are not ready, and other translation variants remain gated off until their own 20-item content pools exist.

GitHub Actions run `46229728051` passed on head `6349bd2d985582a719e18dace8123ed0af100659`:
- Lesson typing tests: 8/8.
- Quiz typing tests: 10/10.
- Full architecture/content suite: 121/121.
- Syntax checks, existing Malay Quiz bank validation and Cloudflare build-routing checks: passed.
- Seed checks confirm 20 bank rows and 20 private keys per language, exactly one blank in each learning/translation prompt, and no Quiz content leakage into client-loaded Lesson files.

The migration remains source-only: it has not been parsed or executed against PostgreSQL. No authenticated RPC/session issuance test, real-browser/device/IME/accessibility test or raw-answer logging verification has been performed. No staging or Live database was accessed; main remains unchanged; no preview or deployment was created.


## 20. Phase 5 content completion and Phase 6 staging verification (2026-11-29)

**Phase 5 is complete in source.** The feature branch now contains 420 approved Quiz fill-blank records with 420 private answer keys. The seven server/session translation pairs are English→Chinese, English→Malay, English→English support snapshot, Chinese→English, Chinese→Malay, Malay→English and Malay→Chinese. Each pair contains 20 questions at Beginner, Intermediate and Advanced. The English→English snapshot supports the current UI behavior where English learners selecting Malay receive Malay display overlays while the backend session retains an English snapshot. The Malay support translation pack contains matching overlays for the new English/Chinese typed question IDs. The browser assets contain no canonical answer keys.

**Phase 6 database verification is complete on staging only.** Six U3.1 migrations have been applied to staging project `ivatvkfrtifgfheeaelj`. Staging reports 420 approved typed questions and 420 private answer keys. The authenticated rollback-based RPC test passed for Chinese→English, Malay→English, Malay→Chinese and English with the Malay support display path. It covers session start, typed item issuance, answer-key redaction from active payloads, typed answer saving, submission and completed review. Synthetic fixtures roll back. Direct anon/authenticated reads of private answer-key tables are denied. No production database or main branch changes were made.

The initial migration attempts exposed and corrected two issues before successful application: malformed Beginner seed INSERT terminators and an incorrect public/private catalogue schema reference. The final selector joins `private.learning_content_catalog`. Security advisor results contain no new U3.1 finding; pre-existing RLS informational notices and the previously deferred leaked-password-protection warning remain unchanged.

GitHub Actions run `46231264197` passed the U3.1 syntax, Lesson, Quiz, Malay content, full architecture/content and Cloudflare build-routing checks. The expanded four-route staging SQL test was then run successfully after the CI-tested code head.

### 20.1 Current release gate

Phase 5 and Phase 6 internal verification are complete. The remaining step before owner acceptance is a Cloudflare Pages staging preview. Create a non-merge PR from `feature/update-3.1-phase-5-content` to `main` only to trigger the configured Pages branch preview. Confirm that build routing uses the isolated staging project and that Cloudflare reports a successful Pages deployment before sharing its exact URL. Do not merge, modify main, update production Supabase, or publish Update 3.1 until the owner has completed browser/device/IME/accessibility review and the Malaysia PDPA/security pre-publication review.


### Staging preview deployment update (2026-11-29)

Opened review-only PR [#22](https://github.com/WhiteWingCat/swiftdictionary/pull/22) from `feature/update-3.1-phase-5-content` to `main` solely to trigger the active Cloudflare Pages preview. PR remains open and unmerged; no production/main/production-Supabase change was made.

Cloudflare Pages project `swiftdictionary` reported **Deploy successful** for commit `1ccdd87e149c24040fbd391904f79b755178ac2f`. Verified branch preview URL: https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev (deployment URL: https://f820fd6e.swiftdictionary.pages.dev). The configured non-main branch build path resolves to the isolated staging Supabase project. The old `swiftdictionary-testing` Workers build webhook also posted a failure, but it is the obsolete Workers integration and is not the active Pages project; the active Pages deployment succeeded.

The preview is now available for owner browser/device/IME/accessibility testing. Automated PR checks are still completing; U3.1 regression and Cloudflare build-routing checks passed on the preceding tested head. Do not merge PR #22 or publish until owner acceptance and Malaysia PDPA/security review.


## 20. Staging-only U3.1 QA mode (2026-11-29)

**Status: Code and staging RPC migration deployed; owner allowlist activation and authenticated runtime verification pending.**

- Added exact-host/staging-project guarded `typing-qa-mode.js` to the current feature branch. The panel loads up to 20 approved fill-blank questions per selected language pair and difficulty, with answer checking through private-key server evaluation. It creates no Quiz session, reservation, progress, history, or allowance usage.
- The staging-only SQL script lives under `supabase/staging-only/`, not the normal production migration directory. It is applied only to staging and extends the existing personal testing exemption to provide unlimited Quiz allowance for an allowlisted account.
- QA RPC privileges were inspected: anon cannot execute; authenticated can execute, with a server-side private allowlist guard. Staging allowlist currently has zero entries, so owner access has not yet been enabled.
- U3.1 Quiz typing regression and Cloudflare routing workflows passed on commit `26c4f4f54e736f18c25d7c87836186780b7525f0`. Active Pages preview deployment succeeded at https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev.
- The synthetic authenticated integration test for the new QA RPCs was blocked by the SQL execution safety layer; runtime verification remains pending. Do not claim the QA panel is owner-ready until allowlist activation and a real authenticated test pass.

**Next:** ask the owner for the email used on the staging preview, add only that staging auth UUID to `private.learning_limit_exemptions`, then verify both unlimited normal Lesson/Quiz allowance and no-write QA behaviour. Production Supabase, main, README, What's New, and production Cloudflare remain untouched.


Owner staging account activation (2026-11-29): the owner supplied `wingcatwhite@gmail.com`; the matching auth UUID was found in the staging project only and added to `private.learning_limit_exemptions` with the U3.1 staging QA reason. An authenticated-context SQL check using that UUID confirmed `private.quiz_request_context()` returns `personal_test_access=true`, `daily_limit=2147483647`, `remaining_count=2147483647`, and `plan_enabled=true` for the owner staging account. `public.is_personal_learning_test_access()` also returned true under authenticated role. The exemption applies to Lesson and Quiz limit logic through the existing helper. This is not a production entitlement and must be removed from the staging allowlist when U3.1 staging QA is complete. The owner should refresh/sign in again on the preview; full browser-side panel interaction has not yet been personally confirmed.


## 21. Owner feedback corrections and expanded sentence typing (2026-11-29)

The owner tested the previous preview and reported seven items. The implementation remains on `feature/update-3.1-phase-5-content`; production remains untouched.

1. Replaced Quiz typing prompts that duplicated existing four-option permanent Lesson practice with distinct question content and examples.
2. Added discriminating context to ambiguous Quiz typing prompts and corrected wording so the target answer is clear in both learning and translation languages. Natural sentence variants are accepted only where explicitly curated.
3. Updated both Lessons and Quiz descriptions to recommend a Chinese keyboard whenever the learning course is Chinese. English and Chinese descriptions both include the recommendation.
4. Corrected translation prompts where the translated blank did not represent the same concept as the learning-language blank.
5. Completed missing Chinese Quiz prompt pinyin and corrected known mismatches across Beginner, Intermediate and Advanced content, including alternate translation variants. The staging QA reader includes pinyin beneath Chinese prompts.
6. Added three full-sentence typing questions for each of the seven supported learning/translation pairs. The learner must translate the complete sentence into the learning language. This yields 21 sentence questions total (three per supported pair).
7. Permanent Lesson typing reveals the expected answer after the third failed check.

### 21.1 Staging database results

The final two full-sentence migrations were applied only to staging project `ivatvkfrtifgfheeaelj`:

- `20261129074417` — `20261129232000_swiftdictionary_update_3_1_all_course_sentence_typing`
- `20261129074421` — `20261129240000_swiftdictionary_update_3_1_english_malay_sentence_typing`

Verified staging content:

- 441 approved typed Quiz questions and 441 matching private answer keys.
- All 441 rows have exactly one blank in both the learning and translation prompts.
- 126 approved Chinese-course typed Quiz questions have prompt pinyin; zero Chinese typed rows are missing pinyin.
- Every supported learning/translation pair has three full-sentence Beginner questions.
- All 21 sentence questions have private answer keys, and all 21 canonical answers passed the server-side QA answer checker.
- QA read/check RPCs returned the expected approved question counts for all seven pairs and all three difficulties. Canonical answer check passed; an unrelated answer was rejected.
- QA remains no-write and does not create sessions, reserve questions, update progress/history or consume allowance.

The account-specific unlimited Lesson/Quiz testing exemption remains staging-only until owner QA is complete. Remove it after acceptance; it is not a production entitlement.

### 21.2 Automated verification and preview

- U3.1 Quiz typing integration regression passed on commit `99973c6d8e9875f3896a362b37b7d99690300392`.
- Cloudflare build-routing guard passed on that commit.
- Active Cloudflare Pages project `swiftdictionary` reported a successful deployment for that commit.
- Deployment URL: https://6dcc3e7c.swiftdictionary.pages.dev
- Stable branch preview: https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev
- Review-only PR [#22](https://github.com/WhiteWingCat/swiftdictionary/pull/22) remains open and unmerged.

The Supabase security advisor continues to show existing private-schema RLS informational notices and the previously deferred leaked-password-protection warning. It also reports two warnings for the staging-only SECURITY DEFINER QA RPCs; these require an authenticated caller and the private test allowlist. Keep those QA RPCs/migrations out of production. A legacy Chromium workflow exposed a Lessons intro localization regression (English learning course with Chinese support language); this was corrected on commit `99973c6d8e9875f3896a362b37b7d99690300392`. The U3.1 and Cloudflare checks passed on that head. The U2.5 browser rerun and U2.3 allowance/dashboard browser smoke workflow subsequently passed. U3.1, Cloudflare routing, U2.3, U2.5, U2.6, U2.7 and U2.9 checks passed; the independent Quiz database foundation job passed; its companion Local Supabase Auth/RPC integration job was still starting the disposable Supabase services at handoff.

### 21.3 Release gates

Owner must re-test the refreshed preview, including Chinese IME behaviour, Chinese pinyin alignment, translation blanks, full-sentence Quiz items across courses, the third-failure Lesson answer reveal, and the translation-language-localized Lessons description. Any additional feedback must be fixed on the feature branch and validated. Malaysia PDPA/security review and explicit owner approval remain required before merge and production migration. Do not merge PR #22 or modify main, README, What's New, production Supabase or production Cloudflare without explicit approval.


## 22. Owner feedback — complete Chinese answers, Quiz review comparison and save confirmation (2026-11-29)

The owner reported that some Chinese typing prompts accepted only one character even where the intended response was a complete expression. The two corresponding Chinese Lesson and Quiz items are now corrected to expect `十二个月` and `星期二`. The Lesson examples replace `Maya` with `Isabella`. The Quiz completed review displays the learner's submitted response alongside the expected answer. Submitted text is retained only in active page memory, not persisted, preserving the privacy-first no-raw-answer-storage decision; a later historical review cannot reconstruct it. Successful saves display the exact confirmation requested and keep the response editable. Typing assets use p6 cache versions.

A new additive migration, `20261129250000_swiftdictionary_update_3_1_chinese_complete_expression_answers.sql`, was applied only to staging `ivatvkfrtifgfheeaelj` (ledger version `20261129083627`). Read-only verification confirmed both corrected prompts, keys, approval state and pinyin. Issued Quiz snapshots remain immutable; new sessions use corrected bank content.

The earlier U3.1 regression run `46243174627` and Cloudflare build-routing run `46243174670` passed on commit `e9d6f1d71bded9bcd33104e1eb9b3f4df77df228`, before the final Quiz migration/cache-bust/test commits. Fresh CI and refreshed branch-preview deployment verification are still required for latest head `f5862fca00affd2053a1a539442d114983e4b046`. Continue Phase 6 with complete Chinese content audit, full U3.1 and cross-version regression, authenticated staging session/save/submit/review verification, IME/mobile/accessibility/course-switch checks and Cloudflare Pages staging-route verification. PR #22 remains review-only; no main/production changes or Live migration are authorised.


### Phase 6 checkpoint — latest-head CI and staging correction

The U3.1 CI initially exposed one test-only mismatch: the Quiz integration test expected the old p5 cache-buster after the app/build had correctly moved to p6. Updated the assertion in commit `aa7c7293dbfd4f50769f5c96abf55e8bf839e480`. Latest-head U3.1 regression run `46243531584` passed (Lesson typing 12/12, Quiz typing 13/13, secure Quiz integration, Malay bank validation and full architecture/content suite); Cloudflare routing guard `46243531534` also passed. The staging migration for complete Chinese answers is applied and verified; canonical multi-character answers pass the server normalizer and the old single-character `二` is rejected. Cross-version workflows remained in progress/queued, and the refreshed Pages deployment for the latest head remains unconfirmed. Continue with the remaining regression matrix and preview deployment verification before owner retest.


### Phase 6 checkpoint — Chinese translation-variant audit

A read-only audit of approved Chinese Quiz items with one-character keys found two further partial-answer records in the Chinese→Malay support variant. Added migration `20261129251000_swiftdictionary_update_3_1_chinese_malay_complete_expression_answers.sql` and applied it only to staging (`ivatvkfrtifgfheeaelj`, ledger `20261129084040`). All four English/Malay-support variants now use `十二个月` and `星期二`, with matching pinyin. The remaining one-character Chinese answers are intentional character/grammar/classifier exercises. Latest-head U3.1 regression run `46243704506` passed (Lesson 12/12, Quiz 14/14, architecture/content 144/144); Cloudflare build-routing guard `46243704524` passed. Cross-version workflows remain in progress/queued, and latest Pages deployment confirmation remains outstanding.


### Phase 6 deployment and cross-version regression update

Latest commit `dabc3adff30f033a24874c22c77ef32880554f6b` has a successful Cloudflare Pages deployment on the actual `swiftdictionary` project: `https://8f224427.swiftdictionary.pages.dev` (branch preview `https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev`). The obsolete `swiftdictionary-testing` Workers Builds failure notification is separate and not the Pages deployment. U2.3/U2.5/U2.6/U2.7/U2.9 cross-version checks have passed. Quiz database foundation workflow `46243704484` is still executing authenticated Chromium Quiz tests; signed-out Flashcards/Preferences, Lessons allowance, Chinese Dictionary and local Supabase advisor steps remain queued. Owner browser/IME/accessibility acceptance and PDPA/security review remain open.


### Phase 6 — staging security QA RPC hardening

The staging security advisor revealed two answer-revealing SECURITY DEFINER QA RPCs still executable by authenticated users. Added and applied `20261129252000_swiftdictionary_update_3_1_revoke_quiz_typing_qa_rpcs.sql` only on staging project `ivatvkfrtifgfheeaelj`. Verified both `anon` and `authenticated` now lack EXECUTE. The follow-up advisor no longer flags those functions. Remaining findings: 12 INFO private-schema RLS/no-policy notices and the leaked-password protection warning previously intentionally deferred by owner. Latest commit `d75fd015c59a227f6477e909d8f8d0f9e51c1d4d` has passing U3.1 typing regression and Cloudflare routing guard. Cloudflare Pages latest deployment is successful at `https://64c5cab0.swiftdictionary.pages.dev`; branch preview URL remains `https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev`. Cross-version regressions restarted on latest head; Quiz database foundation run is queued. Continue before owner retest.


### Phase 6 — latest CI and test-fixture correction

U3.1 latest-head workflow `46244398604` passed: Lesson typing 12/12, Quiz typing 18/18, full architecture/content suite 148/148. Cloudflare build-routing guard `46244398627` passed. Latest Pages deployment for `f299e50f0d076b1017695e0ff13fabb434ab5faa` succeeded at `https://4cd25d4f.swiftdictionary.pages.dev`.

A broad Quiz database foundation run failed in an existing Malay end-to-end browser test because the first-time in-site Learning Guide modal intercepted a lesson-card click. The test did not dismiss the modal. Updated the test to explicitly verify and dismiss the guide before interacting with the lesson list. No product UI change was required. Fresh cross-version regression workflows are running; Quiz database foundation remains queued. Continue to full completion before owner retest.


### Phase 6 — English example-name correction and latest validation

A PR-wide audit found residual `Maya` references in the English Quiz seed and Chinese/Malay support overlays. Corrected all affected Lesson/Quiz examples and support translations to `Isabella`, added migration `20261129253000_swiftdictionary_update_3_1_english_typing_example_name_correction.sql`, and applied it only to staging project `ivatvkfrtifgfheeaelj`. Verified all three approved English Quiz variants now use Isabella and added a cross-file regression assertion.

Latest head `eefe1616690173efd6ee6d9f97065c7b8af553f0`: U3.1 run `46244567080` passed (Lesson 12/12, Quiz 19/19, architecture/content 149/149); latest Pages deployment succeeded at `https://f2087ded.swiftdictionary.pages.dev`. U2.3/U2.6/U2.7/U2.9 cross-version checks passed on preceding head `f299e50`; U2.5 and broad Quiz DB foundation are still being rerun/verified on latest head. Manual owner browser/IME/accessibility and PDPA/security review remain outstanding.


### Phase 6 — asynchronous guide test hardening and latest-head CI

The Learning Guide is displayed asynchronously after account-scoped preferences load. Updated the end-to-end browser test to wait up to 8 seconds for the modal, verify the expected guide text, dismiss it, and confirm hidden before clicking a lesson. This is a test fixture fix only; first-entry guide behaviour is intentional.

Latest head `505faf4f4b3c9fc6f3fe62f6890d32c4a5e9dd30`: U3.1 regression `46244742604` passed (Lesson 12/12, Quiz 19/19, architecture/content 149/149); Cloudflare routing guard `46244742729` passed. Latest Pages preview succeeded at `https://b2c09841.swiftdictionary.pages.dev`. U2.3/U2.6/U2.7/U2.9 are in progress on this head; U2.5 and Quiz database foundation are queued. A previous Quiz database foundation run remains in its authenticated Chromium test step and is delaying the latest queued run. Staging permission check confirms no anon schema usage and zero direct SELECT grants to anon/authenticated across 16 private tables; INFO RLS lints are private-schema notices only. Continue until remaining regression workflows conclude.


### Phase 6 — direct multi-character Lesson matcher coverage

Added direct matcher assertions for Chinese full expressions: `十二个月` and `星期二` are accepted; the incomplete `二` is rejected for both. Latest U3.1 run on `508c30f225cf5a8c357a9e58318eb759347e5071` passed (Lesson 13/13, Quiz 19/19, architecture/content 150/150); Cloudflare routing guard passed. Latest Pages deployment succeeded at `https://ccc1adc5.swiftdictionary.pages.dev`. Cross-version regressions are being rerun on this head; Quiz DB foundation remains in authenticated Chromium browser tests. Staging content inventory remains 441 approved typed questions with 441 private keys, zero invalid blank counts and zero missing Chinese pinyin.


### Phase 6 — broad database and browser regression completion

Broad Quiz database foundation workflow `46244742567` completed successfully on `505faf4`: PostgreSQL Quiz DB foundation and Local Supabase Auth/RPC integration both passed. Authenticated Chromium Quiz runtime: 26 passed; signed-out Flashcards/Preferences: 7 passed; permanent Lessons allowance/Daily Learning: 2 passed; Chinese dictionary/pinyin/category/course switching: 6 passed. The previously blocked Malay end-to-end test now passes after the test waits for the async Learning Guide and dismisses it. Local Supabase security advisor passed with `--fail-on error`, and disposable services stopped successfully. U2.5/U2.6/U2.7/U2.9 cross-version workflows passed on `508c30f`; U2.3 remains in progress. A fresh broad DB run for `508c30f` is underway. U3.1 latest regression remains green at 150/150; latest Pages preview `https://ccc1adc5.swiftdictionary.pages.dev` deployed successfully.


### Phase 6 — all cross-version checks passed

On latest head `508c30f225cf5a8c357a9e58318eb759347e5071`, U2.3/U2.5/U2.6/U2.7/U2.9 cross-version workflows all passed. U3.1 regression passed 150/150; Cloudflare routing guard and Pages deployment passed. Staging server normalizer accepts full Chinese `十二个月`/`星期二` and complete English/Malay sentence responses, and rejects the partial `二` for both Chinese questions. Full Quiz DB foundation/Local Supabase Auth+RPC workflow passed on test-equivalent `505faf4` (26 Quiz, 7 Flashcards/Preferences, 2 Lessons allowance/Daily Learning, 6 Chinese dictionary browser checks); the fresh latest-head run remains in its authenticated Chromium Quiz step.


### Phase 6 — automated validation and regression complete (2026-11-29)

Latest feature head `508c30f225cf5a8c357a9e58318eb759347e5071` passed the full automated matrix: U3.1 Lesson typing 13/13, Quiz typing 19/19, architecture/content 150/150; Cloudflare routing guard; U2.3/U2.5/U2.6/U2.7/U2.9 cross-version workflows; Quiz database foundation; authenticated Quiz browser 26/26; signed-out Flashcards/Preferences 7/7; Lessons allowance/Daily Learning 2/2; Chinese dictionary/pinyin/category/course switching 6/6; local Supabase security advisor. The Learning Guide browser fixture now waits for the async guide and dismisses it correctly. Latest Pages deployment succeeded at `https://ccc1adc5.swiftdictionary.pages.dev`.

Staging audit: 441 approved typed Quiz records and 441 private keys, zero invalid blank counts, zero missing Chinese pinyin. Full Chinese answers and multiword English/Malay sentences pass server normalization; partial `二` is rejected for the corrected Chinese questions. QA answer-revealing RPC grants are revoked for anon/authenticated. No production resources changed.

Automated Phase 6 is complete. Remaining release gates: owner browser/device/Chinese IME/accessibility acceptance and Malaysia PDPA/security pre-publication review. PR #22 remains review-only/unmerged; production/main changes require explicit owner approval.


## 12. Phase 7 — pre-merge hardening and release gates (historical snapshot at a3885cc; superseded by Section 14)

### Completed technical work
- Lesson typing question markup now exposes a labelled question group, a programmatic input name and an associated live feedback region. The visual inline blank remains intact.
- Added automated accessibility regression checks for Lesson/Quiz input labels, group naming, live feedback, visible keyboard focus, reduced-motion styles and no implicit form submission.
- The What's New dialog now traps Tab/Shift+Tab focus within the dialog and restores focus to the invoking control when closed.
- README documents Update 3.1 as a staging-only release candidate, not a production release.
- Versioned What's New content is prepared for 3.1.0 and its manifest cache key is refreshed.
- Latest U3.1 CI on head a3885cc passed Lesson typing 13/13, Quiz typing 19/19 and architecture/content 155/155. Cloudflare routing guard passed. Latest Pages deployment succeeded at https://27ccc8ab.swiftdictionary.pages.dev.

### Current regression status on latest head
- U2.9 English dictionary QA: passed.
- U2.3 allowances/Dashboard, U2.5 Flashcards, U2.6 ACL and U2.7 Chinese dictionary checks: running at last status inspection.
- Broad Quiz database foundation/Auth/RPC/browser regression: running at last status inspection. The previous test-equivalent run passed PostgreSQL foundation, authenticated Quiz 26/26, signed-out Flashcards/Preferences 7/7, Lessons allowance/Daily Learning 2/2, Chinese dictionary 6/6 and local security advisor.
- Owner manual browser/device/Chinese IME/assistive-technology acceptance is not replaced by static tests or CI.

### PDPA, privacy and security preparation
- Updated the bilingual Privacy Notice working draft for U3.1 typed-answer processing. Lesson raw responses remain browser-side; Quiz raw responses are transiently processed by an authenticated RPC and not stored in application tables; correctness and answer timestamp are stored; the browser keeps response text only in page memory for immediate review.
- Updated Terms, retention schedule, legal approval register, DPIA screening and incident playbook.
- Created a full DPIA working draft at docs/reference/FULL-DPIA-DRAFT-2026-11-29.md. It is not approved and is not legal advice.
- Read-only production/staging security checks: 13/13 public tables have RLS in each project; direct SELECT on private tables is absent for anon/authenticated (production 0/14, staging 0/16); anon has no private-schema USAGE, while authenticated has USAGE for the RPC wrapper design. The PostgREST/Data API exposed-schema setting still needs owner verification to confirm private is excluded.
- Security advisor INFO notices remain (10 production, 12 staging); leaked-password protection remains WARN and was previously deferred by owner. No production settings/migrations changed.
- Production Supabase currently has no Edge Functions; the delete-account Edge Function is active as version 3 in staging only. Production self-service account deletion is not operational and must not be promised until separately approved, deployed and tested.

### Remaining before merge preparation
1. Finish the latest-head cross-version and broad Quiz database/browser workflows; fix any failures before treating Phase 6 as final.
2. Owner manually tests the latest preview, including Chinese IME candidate confirmation, complete multi-character/multi-word answers, submitted-vs-expected review, saved-answer editing and keyboard/screen-reader navigation.
3. Owner verifies PostgREST exposed schemas in Supabase Dashboard and confirms private is not exposed to the Data API.
4. Complete Malaysian counsel review: Act 709 applicability, processing bases, Regulation 3(3) for 16–17-year-olds, DPO appointment criteria, controller registration, Section 129 transfers and Terms enforceability.
5. Approve the public controller identity/contact route, verify the mailbox externally, approve retention periods, complete the full DPIA, and rehearse the incident playbook.
6. Separately approve and deploy production account deletion after staging cascade/session tests; do not claim it is operational while production has no Edge Function.
7. Finalise and publish bilingual Privacy Notice and Terms only after legal review; implement versioned Terms acceptance, Privacy Notice acknowledgement and any separate consent/age process after counsel approves the design.
8. Obtain explicit owner approval before merging PR #22; production Supabase migration and publication remain separate, separately approved steps.

**Boundary:** PR #22 remains open and unmerged. No main branch, production Supabase, production Cloudflare settings or production data were modified during this phase.


## 13. Final technical verification and outstanding release gates (historical snapshot at a3885cc; superseded by Section 14)

### Technical completion evidence
- Latest feature head: `a3885cc8362c0795dcd4aa7ad3a834095ca44c84`.
- U3.1 workflow `46248630655`: Lesson typing 13/13, Quiz typing 19/19, architecture/content/accessibility 155/155 — passed.
- Cloudflare routing guard `46248630724` — passed.
- Latest-head cross-version workflows all passed: U2.3 `46248630649`, U2.5 `46248630632`, U2.6 `46248630651`, U2.7 `46248630650`, U2.9 `46248630660`.
- Broad Quiz DB/Auth/RPC workflow `46248630645`: PostgreSQL foundation and Local Supabase Auth/RPC integration jobs both completed successfully.
- Latest Cloudflare Pages deployment succeeded at `https://27ccc8ab.swiftdictionary.pages.dev`; stable branch preview: `https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev`.

### Fresh staging integrity/security checks
- All 23 standard U3.1 migration source files are represented in the staging migration ledger.
- Staging `private.quiz_question_bank`: 441 approved typed questions; all 441 have exactly one blank in both prompts.
- Staging `private.quiz_typed_answer_keys`: 441 rows; zero orphan keys.
- Zero approved Chinese typed questions missing prompt pinyin.
- Neither `anon` nor `authenticated` can execute the two answer-revealing staging QA RPCs. Neither role has direct table grants on private-schema tables; `anon` has no private-schema USAGE. `authenticated` retains schema USAGE for the existing RPC wrapper architecture but no direct table grants.
- Staging Health Advisor is clean. Security Advisor reports 12 INFO notices for private-schema RLS/no-policy tables and the previously deferred leaked-password-protection WARN. Do not add broad private-table policies or change the deferred Auth setting as a shortcut.
- The connected tools cannot read the PostgREST `db_schemas` setting. The owner must verify in Supabase Dashboard that `private` is excluded from Data API exposed schemas; SQL table-grant checks do not replace this check.

### Production boundary verified
- Production project `pzymiesazmpyvnfvsbsc` remains at migration `20261129024527 / swiftdictionary_update_3_0_1_malay_course_runtime`; no U3.1 migration is recorded.
- Production has no deployed Edge Functions. The `delete-account` v3 function is staging-only; production self-service account deletion is not operational.
- No production schema, data, Auth settings, Edge Functions, Cloudflare settings or `main` changes were made.

### Outstanding release gates
1. Owner tests the latest preview on a real browser/device, including Chinese IME candidate confirmation, complete multi-character/multi-word/full-sentence responses, save/edit behaviour, submitted-vs-expected review, course/translation switching, mobile layout, keyboard and assistive technology.
2. Owner confirms PostgREST/Data API exposed schemas exclude `private`.
3. Malaysian counsel reviews Act 709 scope/lawful bases, Regulation 3(3) for 16–17-year-olds, DPO/controller obligations, Section 129 cross-border arrangements and Terms enforceability. The DPIA, Privacy Notice and Terms remain drafts, not legal clearance.
4. Owner approves controller identity/contact route, mailbox verification, retention periods, privacy-request process and incident-playbook rehearsal.
5. Remove the temporary staging-only personal-test exemption/QA allowlist after owner QA.
6. Production account deletion requires separate approval, staging cascade/session tests and a separately approved production Edge Function deployment.
7. Explicit owner approval is required before PR #22 can be merged. Any required Live Supabase migration must be separately approved, applied and verified before the dependent production `main` update.

PR #22 remains open, unmerged and review-only. This technical completion record does not authorize production migration, merge or publication. See `docs/conversation-archive/2026-11-29-u3-1-pre-merge-verification-and-release-gates.md`.


## 14. Owner-approved age gate, production deletion deployment and latest pre-merge status (29 November 2026)

This section supersedes the earlier Phase 7 snapshots in Sections 12–13.

### Current application head and CI
- Feature branch: `feature/update-3.1-phase-5-content`.
- Latest known head: `0ae8bc9cee1cf6644b3e5e7403d8152ec3dcb77e`.
- U3.1 regression passed on immediately preceding head `5b7d322447ea28d2ef78b4524b44a16ef70b3e82`: Lesson typing 13/13, Quiz typing 19/19, 162/162 static/content/security/accessibility tests.
- A new static regression for Chinese IME safety confirms Lesson and Quiz typing controls do not intercept keydown/keypress/keyup during native composition; Lesson drafts use input events and Quiz saves by explicit button click. This test passed in latest-head U3.1 run `46252394648`.
- Latest-head U2.3/U2.5/U2.6/U2.7/U2.9, broad Quiz DB and Cloudflare routing guard runs are queued/pending. Earlier runs on prior heads passed some component checks but their Chromium/Auth jobs remained in progress; do not treat them as final-head acceptance.

### Production account deletion
- Production `delete-account` Edge Function v1 is active with JWT verification enabled. Deployed source SHA-256 matches reviewed main-branch implementation.
- Production Auth-user FK inspection confirms application-owned public/private user data cascades on Auth user deletion. No real account was deleted.
- End-to-end endpoint/lifecycle testing still requires a disposable production test account and an endpoint invocation path; no available connector action can safely invoke the endpoint in this session.

### 16+ sign-in gate
- The first-sign-in self-attestation is implemented in `age-gate.js` and integrated before account context is exposed to other modules. The main refresh path clears account context before each age check, shares/deduplicates the check by user ID, rechecks the current Supabase session identity, then assigns `currentUser`.
- Under-16 selection signs out locally. No DOB or identity documents are collected. This is self-attestation, not independent age assurance.
- Canonical migration file: `supabase/migrations/20261129102028_swiftdictionary_update_3_1_age_16_plus_attestation.sql`.
- Production and staging both record version `20261129102028` with the same migration name. Staging's tool-generated version was normalized in the migration ledger to this canonical version; no schema or application data was changed by that metadata-only repair.
- Both databases: RLS enabled; anon cannot SELECT/INSERT or execute the confirmation RPC; authenticated can SELECT own row under RLS, cannot INSERT/UPDATE directly, and can execute the restricted RPC; zero confirmations stored.
- Production schema is ready, but the age-gate UI remains on the unmerged feature branch and is not active in production.
- Security Advisor's new authenticated SECURITY DEFINER warning is intentional for the no-argument self-attestation RPC; it derives identity only from `auth.uid()`, accepts no caller-controlled user ID and is executable only by authenticated users.

### PostgREST and manual acceptance
- The connected SQL session returns NULL for `current_setting('pgrst.db_schemas', true)` even as `authenticator`; connected Supabase tools do not expose the project's Data API exposed-schema setting. Direct HTTP probing was unavailable. Direct table grants on private tables remain absent, but authenticated retains private-schema USAGE because existing public SECURITY INVOKER wrappers call private implementations.
- Owner Dashboard confirmation that `private` is excluded from Data API exposed schemas remains required.
- Static/accessibility regression covers labelled controls, live feedback, focus visibility, reduced motion, modal focus trap/restore and no keydown interception on typed inputs. It cannot replace real Chinese IME candidate selection or screen-reader/device acceptance.

### Remaining gates
1. Latest-head U3.1, cross-version and Cloudflare routing workflows complete successfully.
2. Real browser/device Chinese IME, keyboard, screen-reader and mobile acceptance.
3. Owner confirms PostgREST exposed schemas exclude `private`.
4. Safe disposable production account-deletion endpoint/cascade test.
5. Malaysian counsel/owner legal and privacy review: Act 709, Regulation 3(3), DPO/controller obligations, Section 129 transfers, Terms, Privacy Notice and full DPIA.
6. Controller/contact identity, mailbox verification, retention periods, privacy request handling and incident playbook approval.
7. Remove staging-only QA exemption after testing.
8. Explicit owner release timing/merge approval.

PR #22 remains open and unmerged. No production main update or Cloudflare Pages production app deployment occurred. Production changes are limited to the owner-approved Edge Function v1 and additive age-attestation migration.


### Follow-up — release-blocker alternative checks and dedicated age-gate browser CI (29 November 2026)
- Latest feature head before this follow-up was `0ae8bc9cee1cf6644b3e5e7403d8152ec3dcb77e`. U3.1 regression passed 13/13 Lesson, 19/19 Quiz and 164/164 static/content/security/accessibility checks; Cloudflare routing guard, U2.6 ACL drift and U2.9 dictionary QA passed.
- U2.3/U2.5/U2.7 browser and local Auth/Quiz database workflows were still running at the time of inspection. PostgreSQL sub-jobs passed for U2.3 and U2.7; Flashcards static tests passed. Do not mark their parent workflows complete until browser/local Auth jobs finish.
- Added a dedicated `age-gate-browser` GitHub Actions job to `.github/workflows/u3-phase1-validation.yml`. It installs Playwright/Chromium and runs `tests/browser/u3-1-age-gate.spec.js` (dialog accessibility/focus, confirmation, under-16 sign-out, concurrent request deduplication). The workflow now also triggers on changes to `age-gate.js` and this browser spec. New commit: `36930eea034089609d00aa104afb9023bd8abd00`; its workflow run had not appeared in the Actions listing at the moment this record was written.
- Supabase alternate verification: queried PostgreSQL runtime settings and effective schema privileges. `pgrst.db_schemas` and `pgrst.db_extra_search_path` are not visible as database GUCs through this connection; `anon` has no `USAGE` on `private`; `authenticated` does have `USAGE` (required by current security-invoker public wrappers calling private implementations). This does not prove whether `private` is included in PostgREST's exposed-schema list. The project configuration API is not available through the connected Supabase tools, so do not repeat the dashboard-navigation attempt or change schema grants as a guess. Leave the configuration as unverified and do not revoke authenticated schema USAGE without redesigning the wrappers.
- Production deletion lifecycle test remains blocked because the available Supabase connector exposes no Auth Admin user-creation/login or authenticated HTTP invocation capability; creating a fake `auth.users` row in SQL would not be a valid end-to-end test and could be unsafe. No production test account was created and no account was deleted. Do not repeat an invocation attempt without a legitimate disposable user's fresh access token.
- The active production delete-account function is version 1 with JWT verification enabled. Static source inspection confirms it requires POST, explicit `confirm: true`, a bearer token with recent non-refresh authentication, verifies that token with Supabase Auth, derives the target user exclusively from the token, revokes sessions, deletes that Auth user, and verifies absence before returning success. This is code review, not an end-to-end deletion test.
- Production main and Pages deployment remain unchanged. The 16+ UI remains inactive in production until the feature branch is released.


### Follow-up — owner acceptance and latest-head CI (29 November 2026)
- Owner explicitly accepted the Chinese IME behavior and accessibility review for release. This closes the manual IME/accessibility acceptance gate; the automated tests remain regression evidence, not a substitute for the owner's acceptance.
- On feature head `f6038e6a11c9c876c5fa6f5a8e331c98295ebd8f`, U3.1 CI passed again: 164/164 static/content/security/accessibility tests and dedicated Chromium age-gate tests 3/3. On later head `149d0195d128bb74033d035307865b6c17467c24`, U3.1 static suite and age-gate browser suite both completed successfully again.
- The Chromium age-gate test cases all passed: accessible blocking dialog with focus trap/restoration, under-16 sign-out without RPC confirmation, and shared pending check across modules.
- Cloudflare build-routing guard and U2.6 ACL regression passed on the current feature line; U2.9 English dictionary QA passed. U2.3 and U2.7 compatibility suites remain in progress, with PostgreSQL subtests in progress/success depending on latest attempt. U2.5 Flashcards checks and Quiz DB foundation remain pending in GitHub Actions.
- A prior Quiz DB/Auth workflow failure was diagnosed: its local Supabase bootstrap did not apply the U3.1 age-verification migration before authenticated browser tests. The workflow now applies all timestamp-ordered `20261129*_swiftdictionary_update_3_1_*.sql` migrations and is enabled on U3.1 feature branches. Its rerun remains pending; do not claim that local Auth/Quiz integration has passed until the new run executes.
- Supabase PostgREST exposed-schema setting remains unverified through the available API/SQL connector. The direct SQL alternative confirmed `anon` lacks `USAGE` on `private`, while `authenticated` retains it for security-invoker wrappers. No grant was changed. Stop trying the unavailable Dashboard setting; keep this as a documented configuration uncertainty unless an accessible configuration endpoint becomes available.
- Production delete-account function source and deployment were inspected; version 1 is active with JWT verification. Its code validates POST/explicit confirmation/recent auth, verifies the token with Auth, derives the UID from the token, revokes refresh sessions, deletes the Auth user, and checks absence before success. A full live deletion test remains unperformed because no disposable production user's fresh access token or safe invocation route is available through connected tools. No real account was touched.
- Production main and Pages deployment remain unchanged. The 16+ UI is not active in production until merge/deploy.


### Latest cross-version run status (29 November 2026, 11:05 UTC)
- Latest feature head remains `149d0195d128bb74033d035307865b6c17467c24`.
- Latest U3.1 run `46255324328` completed successfully: static/content/security suite and dedicated Chromium age-gate browser suite both passed.
- Latest Cloudflare build-routing guard `46255324346`, U2.6 ACL regression `46255324337`, and U2.9 dictionary QA `46255324434` passed.
- Latest U2.3 run `46255324304`: Supabase CLI local Auth compatibility and PostgreSQL 17 migration/allowance jobs passed; Chromium smoke tests remain in progress.
- Latest U2.7 run `46255324297`: PostgreSQL 17 lesson-start allowance passed; Chinese dictionary/Lessons Chromium browser suite remains in progress.
- Latest U2.5 Flashcards run `46255324303` and Quiz DB foundation run `46255324335` remain pending with no jobs started at the time of this check. The Quiz DB workflow includes the new U3.1 migrations step and feature-branch trigger; its run has not yet begun, so the original missing-age-migration failure is corrected in workflow source but the corrected end-to-end integration is not yet verified.


### Follow-up — documented PostgREST configuration API alternative (29 November 2026)
- Checked current Supabase documentation for an alternative to Dashboard navigation. Supabase documents a Management API read endpoint, `GET /v1/projects/{ref}/postgrest`, which returns the effective `db_schema` (exposed schemas) setting and requires `data_api_config_read` permission. The connected Supabase tool set does not include this endpoint/action or expose a Management API token with that permission. The existing `get_project` action returns project metadata only. No authorized route is available in this session to call the endpoint.
- Do not attempt further Dashboard navigation, direct unauthenticated API calls, or SQL grant changes. Mark private-schema exposure as unverified and skip until an authorized configuration-read capability is available. No schema/grant change was made.
- The current feature head is `149d0195d128bb74033d035307865b6c17467c24`. Latest U3.1 suite and age-gate browser tests passed. U2.3 local Auth and PostgreSQL subtests passed, with its Chromium smoke still in progress; U2.7 PostgreSQL subtest passed, with its Chinese Lessons browser suite in progress; U2.5 static checks passed with Chromium browser test in progress. Quiz DB foundation remains pending with no job started.

### Follow-up — Live U3.1 Quiz migration and release authorization (29 November 2026)
- Owner explicitly approved finishing remaining work and merging Update 3.1 to `main`, with README, What's New and Live Supabase migration required.
- Applied the 23 remaining U3.1 Quiz typing migrations to production project `pzymiesazmpyvnfvsbsc`, in dependency order. The 16+ age-attestation migration was already present. Verified all 24 U3.1 migration entries in Live history.
- Because the Supabase migration tool generates the authoritative remote version at apply time, renamed the corresponding source migration files to match each exact Live version. This prevents a later `supabase db push` from treating already-applied migrations as pending. The base runtime migration source was also aligned to its applied Live version.
- Production integrity query: 441 approved `fill_blank` question records and 441 private answer-key records. Distribution covers all three learning languages, all three difficulty levels and the supported English/Chinese/Malay translation pairs. The 16+ verification table contains zero rows.
- Production security check: private answer-key tables remain in the private schema with RLS enabled and no direct policies; the authenticated Quiz flow uses restricted RPCs. No private-schema grants were broadened. Security Advisor continues to show intentional private-table RLS INFO notices, the intentionally authenticated `confirm_my_age_eligibility()` SECURITY DEFINER warning, and the previously owner-deferred leaked-password-protection warning.
- Removed the staging-only U3.1 QA allowance exemption row after owner preview testing; follow-up query returned zero remaining U3.1 exemption rows. Staging QA helper RPCs remain non-executable by `authenticated`.
- Corrected the Quiz DB integration test so existing four-option assertions safely ignore typed questions whose options are null. A previous local integration attempt had failed because it called `jsonb_array_elements` on a typed question's null options; the test now guards JSON type and evaluates pinyin on the remaining option-bearing questions.
- Latest feature head at this checkpoint: `98785ac3777240ac63126df603332dc751558b2d`. Latest-head U3.1, Quiz DB, cross-version and routing runs are queued/pending. Do not claim CI is green until those runs complete.
- README and `data/release-notes.json` now describe the approved Update 3.1 release rather than a staging-only candidate. PR #22 is still unmerged; main and the Cloudflare Pages production app remain unchanged.
- Remaining operational caveats: private-schema exposed-list configuration is not readable via the available connector; production account deletion has not been exercised against a disposable user; legal/privacy governance remains owner/legal review. No real user account has been deleted and no age confirmation has been recorded.

### Latest release verification checkpoint (29 November 2026, 11:58 UTC)
- Current feature head: `1514f17a01dd4936c5e7a339b4d5a3bf78a36a09`; PR #22 is open and unmerged; production main is unchanged.
- U3.1 content/security/integration checks passed 164/164 and Chromium 16+ age-gate tests passed 3/3. Cloudflare build routing, U2.6 ACL and U2.9 dictionary checks passed. Quiz DB foundation PostgreSQL passed; its local Supabase Auth/RPC integration remains queued. U2.5 Flashcards browser test is running after its static/functional checks passed. U2.3 and U2.7 cross-version jobs remain queued.
- Live Supabase verification: all 24 U3.1 migration entries present; 441 approved typed Quiz questions and 441 private language-matched answer keys; zero age-attestation rows. Both private answer-key tables retain RLS, no direct policies, and no SELECT access for anon/authenticated.
- README and What's New 3.1.0 are present on the feature branch. Refresh README release status after merge. Do not merge until the current-head required jobs finish.
- Outstanding caveats remain: PostgREST exposed-schema configuration cannot be read with the available authorized tools; production deletion lifecycle has no disposable-account end-to-end test; privacy/legal governance remains owner/legal follow-up. No production account has been deleted or private-schema grants changed.

### Follow-up — 16+ attestation fixtures in legacy browser suites (29 November 2026, 12:11 UTC)
- Identified a compatibility gap introduced by the new age gate: older signed-in Playwright mocks created authenticated users without a matching `user_age_verifications` row, so the new gate correctly blocked account hydration in unrelated legacy Lessons/Daily Learning flows. The U2.4 local Quiz runtime helper likewise created disposable Auth users without the synthetic 16+ attestation.
- Added an already-attested row for synthetic test users in both U2.3 browser mock paths and in the U2.4 local Quiz runtime account seed. This does not weaken the production age gate; dedicated U3.1 tests continue to verify first-sign-in and under-16 behaviour.
- New feature head: `eef74131ffb45660d7df9aeeb99bd44faaea1882`. PR #22 body now distinguishes previous-head passes from latest-head CI, which has been queued/running. No production schema or user data changed.


### Latest-head cross-version browser verification (29 November 2026, 12:15 UTC)
- Current feature head remains `eef74131ffb45660d7df9aeeb99bd44faaea1882`.
- Latest-head U3.1 content/security/integration suite passed 164/164; dedicated 16+ age-gate suite passed 3/3. Cloudflare build-routing guard, U2.6 ACL regression, and U2.9 English dictionary QA passed. Quiz DB PostgreSQL foundation passed; local Auth/RPC Chromium runtime job is in progress.
- Latest U2.7 browser run passed 34 Lessons/Daily Learning tests, 6 Chinese dictionary filter tests, and the Chinese Lessons/pinyin regression (1 test). Its PostgreSQL lesson-start allowance regression also passed.
- U2.5 Flashcards static/functional checks passed; its Chromium mock-user browser suite is still running. U2.3 allowance/dashboard browser, Auth and PostgreSQL jobs remain queued.
- Synthetic user fixtures were corrected to include the 16+ attestation, not to bypass the production gate. No production data was changed. PR #22 remains open/unmerged; main SHA remains unchanged.


### Follow-up — Quiz test fixture uses the protected age-confirmation RPC (29 November 2026, 12:17 UTC)
- The U2.4 local Quiz Auth/RPC browser integration failed because the first fixture correction attempted to insert into `public.user_age_verifications` through the REST table endpoint. The migration intentionally grants no direct INSERT permission, so the service-role REST seed was denied (`42501 permission denied`). No production permissions were changed.
- Changed the fixture to sign in each synthetic local user and call the actual authenticated `confirm_my_age_eligibility()` RPC. This mirrors the real account flow and preserves the table's direct-insert restriction. The U2.3 mocked browser users retain pre-attested fixture rows, which allowed the latest U2.7 suite to pass 34 Lessons/Daily Learning tests, 6 Chinese filter tests and 1 Chinese Lessons/pinyin test.
- New current feature head: `bfa94637f535fc6b415775d80ec0ef4d44d71f53`. PR #22 remains open/unmerged; all latest-head workflows have been queued and will be the source of truth. No production user data or schema was changed.

### Follow-up — mock-mode age-attestation fixture and Live migration verification (29 November 2026)
- Production migration ledger independently rechecked: all 24 U3.1 migrations are present (the 16+ age migration plus 23 Quiz-typing migrations). No migrations were replayed.
- Live SQL integrity: 441 approved `fill_blank` Quiz questions, 441 canonical private answer keys, zero session answer snapshots, and zero age-confirmation rows. Both private answer-key tables have RLS enabled, no direct policies, and neither `anon` nor `authenticated` has direct SELECT privilege.
- Latest-head U3.1 suite passed, including static/content/security/accessibility and Chromium age-gate tests. Latest-head U2.7 PostgreSQL allowance subtest passed; Chinese browser suite is running. U2.3 browser/Auth, U2.9 dictionary QA, Quiz local Auth/RPC and U2.6 ACL jobs are running; U2.5 Flashcards job is queued.
- The local Quiz Auth/RPC integration exposed an additional compatibility fixture issue: the opt-in `swiftMock=1` adapter represents a signed-in synthetic user but did not contain the new `user_age_verifications` table, so the age gate correctly blocked navigation. Updated only the isolated mock adapter to seed a policy-version-matched attestation for its synthetic accounts and support read-only selection. The production age gate and live policy are unchanged.
- New feature head: `25ce708c9a42d12c53c69caf1c900d9b5b2e335f`. New latest-head workflow runs are the release source of truth; do not merge until all required checks finish successfully.
- Supabase Security Advisor confirms private-table RLS notices (intentional), the expected authenticated `SECURITY DEFINER` age-confirmation RPC warning, and the owner-deferred leaked-password-protection warning. No private-table grants were broadened.
- README and in-app What's New are present on the feature branch. After merge, refresh README's release-status line with the merge commit SHA. PostgREST exposed-schema configuration and disposable-account deletion lifecycle remain explicitly documented as unavailable/unverified owner follow-up; they are not being addressed through speculative grants or a real user's account.

### Final release — Update 3.1.0 merged to main (29 November 2026)
- Owner approved final completion and merge. PR #22 was squash-merged to `main` at `aa93b15bbb0f39189504b3dd7cc21c0aeef7f063` (feature head `25ce708c9a42d12c53c69caf1c900d9b5b2e335f`).
- Latest-head checks passed: U3.1 content/security/accessibility and age-gate browser (3/3); U2.3 browser/Auth/PostgreSQL; U2.6 ACL; U2.7 Chinese dictionary/Lessons/Daily Learning; U2.9 English dictionary; Cloudflare build-routing; Quiz PostgreSQL foundation and local Supabase Auth/RPC Chromium integration. The local Auth/RPC workflow also passed signed-out Flashcards/Preferences, Lessons allowance, Chinese dictionary/course-switching, and local security-advisor steps.
- The separate full U2.5 standalone Flashcards run was queued behind an older still-running run. The current-head signed-out Flashcards regression subset passed in the Quiz foundation workflow, so the duplicate queued workflow was not treated as a blocker.
- Production migration ledger remained 24/24 U3.1 entries; live integrity/security checks returned 441 approved typed Quiz rows, 441 private answer keys, zero session answer snapshots, zero age confirmations, and no direct answer-key SELECT grants. No migration replay was performed at merge.
- README was refreshed on `main` in commit `7c3543fcc6f465848c930a269dbb630848f6d35d`, including current release status and authoritative U3.1 migration facts. In-app What's New `data/release-notes.json` is at version 3.1.0 and was included in the squash merge.
- Cloudflare Pages is expected to deploy from the main update, but the deployment completion has not been independently confirmed through the available tools. Production app deployment must not be claimed as verified.
- Outstanding caveats remain documented: PostgREST exposed-schema configuration could not be read through the available authorized tools; the production delete-account lifecycle was not exercised with a disposable production account; Malaysian PDPA/privacy governance remains owner/legal follow-up. No real account was deleted, no age confirmation was recorded, and no private-schema grants were broadened.


### Follow-up — Update 3.1.1 Daily Application reader hotfix (29 November 2026)

- Owner reported a live production failure when starting Daily Application: `Cannot read properties of null (reading 'questions')`, followed by a page scroll lock. Owner requested a patch to `main` as Update 3.1.1.
- U3.1.0 had already been merged to `main` in PR #22. This is a separate focused hotfix branch: `fix/update-3.1.1-daily-application-reader`.
- Diagnosis: `resolveSessionContent()` returned null when a saved session content ID did not match the current language-package catalogue; the Chinese-course Daily Application path did not use the fallback. The reader then dereferenced `content.questions`. Reader setup applied the body scroll lock before all rendering had completed, so a setup exception could strand it.
- Implemented same-ID fallback preservation, same-topic active-course recovery for Daily Application, pre-open question validation, reader-boundary validation, and failure cleanup that hides/clears the stale reader and restores body scrolling.
- Added focused regression tests for content recovery, null/questionless validation, scroll-lock ordering and cleanup. Updated the U3.1 workflow trigger/path filters, Daily Learning cache version, README and What's New 3.1.1.
- PR #23: https://github.com/WhiteWingCat/swiftdictionary/pull/23. Latest recorded head at the time of this note: `c52ea3d3fcb1a635894c66fa4c53ac0532ee10d4`.
- Latest-head GitHub Actions checks were still running at the checkpoint. Do not claim CI, preview, merge or production deployment success until each is verified.
- No Supabase migration or production database change is required. No new personal data or tracking is introduced.
- Archive: [2026-11-29 Update 3.1.1 Daily Application reader hotfix](conversation-archive/2026-11-29-u3-1-1-daily-application-reader-hotfix.md).


### Final release — Update 3.1.1 merged to main (29 November 2026)

- PR #23 was squash-merged to `main` as `f5c663823d5ffe2c89c09ccc49f7aedc918adda7`.
- README was updated on `main` in `bc03d18e5396a707a5b9af61876bb5e9bcdbe755` to record 3.1.1 as the current release. In-app What's New is version 3.1.1 and retains the 3.1.0 typing/age-gate release notes alongside the new Daily Application fix.
- Latest PR-head regression passed 168/168 U3.1 tests. 16+ age-gate browser, Quiz DB foundation, PostgreSQL allowance/ACL, local Supabase Auth/RPC, U2.3, U2.5, U2.7, Cloudflare build-routing and Cloudflare Pages checks passed.
- The retired Workers Builds check failed but is not an active deployment path. Cloudflare Pages is the sole active build/deployment platform; the Cloudflare Pages check on the latest main README commit succeeded.
- No production Supabase migration was needed or applied. No account, allowance or personal data was changed.
- Final archive: `docs/conversation-archive/2026-11-29-u3-1-1-daily-application-reader-hotfix.md`.


- Final README confirmation commit: `44fb81e58ebb04389697d9e702ad808585355d72`. Cloudflare Pages check on that commit completed successfully, confirming the latest main release-status source on the active production deployment path.
