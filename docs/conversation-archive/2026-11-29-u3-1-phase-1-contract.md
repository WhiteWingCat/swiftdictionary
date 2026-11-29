# SwiftDictionary U3.1 — Phase 1 interaction and validation contract

**Date:** 2026-11-29  
**Phase:** 1 — interaction and validation contract  
**Status:** Owner-approved defaults documented; documentation-only change.

## Owner decision

The owner approved the recommended Phase 0 defaults and instructed continuation to Phase 1. This archive records the resulting implementable contract. It does not authorize production code, Live Supabase migrations, deployment or staging preview.

## Approved behaviour

### Shared typing interaction

- Same accessible one-blank typing UI/state model in Lessons and Quiz; separate evaluators and persistence.
- One blank only. Accessible label/focus, keyboard/mobile support, screen-reader status and reduced-motion support.
- Chinese IME composition must be respected: Enter used to select a candidate does not submit.
- No AI, fuzzy grading, auto-translation, auto-correction, stemming or inferred synonyms.

### Lessons

- Unlimited retries.
- Optional authored hint appears after the first incorrect attempt; no penalty.
- Client-side evaluation against public Lesson content remains the current non-secure practice model.
- Raw typed response remains transient; never persist it in progress, analytics, practice summary or logs.
- Preserve existing completion/progress and first-try/retry aggregates.

### Quiz

- One final session submission. Learners may edit/revisit answers until submitting.
- No correctness signal, answer key, accepted alternative or hint before final submission.
- Typed question worth one point, equal to other question types.
- Send typed answer transiently to an authenticated server RPC. Evaluate against private expected answer/alternatives and store only correctness boolean and answered timestamp; no raw response in tables, snapshots, errors, logs or analytics.
- Active-session payload never includes expected answers, accepted alternatives, normalized expected strings or correctness. Completed review may reveal the canonical expected answer after ownership/completed-state verification.
- On resume, raw text is unavailable by design; show an explanation and allow re-entry to change/confirm the saved answer.
- Preserve existing session ownership, one-active-session, answer-edit, abandon/resume, allowance and transaction semantics.

## Matching contract

- Strings only; reject empty and overlength values (initial target max 128 Unicode code points after trim).
- Unicode NFC; trim outer whitespace and collapse internal whitespace runs to one space.
- English/Malay use locale-independent Unicode case folding; do not strip diacritics.
- Simplified Chinese is case-sensitive; no Traditional/Simplified conversion, pinyin or transliteration.
- Punctuation outside blank is part of prompt; punctuation typed inside answer must match exactly after NFC. No apostrophe/hyphen/punctuation equivalence mapping.
- Only canonical expected answer and explicitly reviewed accepted alternatives are accepted. No fuzzy/substring/token reorder/synonym/stemming/semantic matching.

## Content readiness

- Dedicated typed-practice schema, separate from dictionary and existing multiple-choice contract.
- Each item has stable ID, language, lesson/course association, exactly one blank, expected answer, reviewed alternatives, optional Lesson hint, metadata and review/provenance status.
- Lesson typed mode: minimum 10 approved questions across at least 3 lesson units per language.
- Quiz typed mode: minimum 20 approved distinct questions per language and difficulty, sufficient for a 20-question session without repeats.
- Thresholds gate only typed question mode, never the language course or dictionary.

## Security/privacy/operations

- Quiz answers/alternatives remain in private bank and immutable private session snapshots. No keys in public assets, HTML, JS, browser storage, or pre-review payloads.
- Authenticated owner-bound RPC with in-progress/session/question validation, safe grants, SECURITY DEFINER with empty search_path and explicit auth checks. Private tables remain inaccessible directly.
- No raw response persistence or logging. Existing deletion/account-isolation controls apply to new correctness state.
- No new allowance, subscription or recurring paid service.

## Next step

Phase 1 is complete. Phase 2 must now design the Quiz typed-answer schema, session snapshots, transient answer RPC contract, payload boundaries, score/review behaviour, migration/backfill strategy, permissions and threat tests before implementation begins. No staging preview before Phase 5 plus successful Phase 6 internal verification.
