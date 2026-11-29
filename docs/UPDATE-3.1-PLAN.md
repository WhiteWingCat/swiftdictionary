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
