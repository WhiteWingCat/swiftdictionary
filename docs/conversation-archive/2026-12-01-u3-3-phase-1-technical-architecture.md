# U3.3 — Phase 1 technical architecture and implementation blueprint

**Date:** 2026-12-01  
**Status:** Architecture blueprint prepared; no application/database implementation.

## Phase sequence

0. Assessment — complete.
1. Technical architecture — this document.
2. Backend foundation — EducationTile private schema/question bank/RPCs and compatibility-safe shared Games allowance, staged after migration-ledger reconciliation.
3. Frontend runtime — Games landing page, lazy EducationTile module, board/question-panel choreography, lifecycle, accessibility and results.
4. Content pipeline — reviewed Q/T/L/B banks for English, Simplified Chinese and Malaysian Standard Malay; validate 30+ per type/course and 80/20 source mix.
5. Full regression and release readiness — cross-course, auth, concurrency, allowance, history, accessibility, privacy/security and performance.
6. Release — reconciled live migration, README/What's New/MDR, merge and deployment under explicit approval.

Phase 2/3 may proceed in parallel only after contracts are stable. Production remains untouched; staging writes/previews are separate gates.

## Runtime ownership

- Existing SPA shell owns navigation, auth, course/translation selectors, loading overlay and lifecycle.
- Register `educationTile` with `SwiftDictionaryFeatureLoader`; never eagerly load its code/content.
- Add a Games landing page route and keep Flashcards and EducationTile as separate activities.
- Client owns presentation/input/animation only. Server owns selection, answer validation, board/session state, outcome, history and settlement.
- Freeze course, support language, mode, difficulty and content version at game start. Course switching does not mutate an active session.

## State machine

Session: `created → active → won | lost`; explicit abandon: `active → abandoned`. Terminal states are immutable.

Tile positions: `available`, `question_open`, `correct_waiting_replacement`, `incorrect_locked`.

- Mark a question used when presented, whether answered correctly or incorrectly.
- Correct answers update server counters; after feedback and a five-second green hold after board return, request same-position replacement.
- Incorrect tiles stay red/locked. Five mistakes is defeat.
- Beginner/Intermediate/Advanced targets are 10/15/20; Endless wins at 100. No timer.
- Server checks terminal outcome; client animations cannot mutate score or settle allowance.
- Question-pool exhaustion returns a typed incomplete/technical stop. Never repeat, substitute course/difficulty, or fabricate a question; do not charge a technical stop.

## Question bank and evaluation

Private versioned bank fields: stable ID/revision, course, Q/T/L/B type, difficulty/topic, prompt/options/hints, language payload, deterministic answer key and accepted variants, original/reused source metadata, review status and content version.

Never return answer keys or accepted variants to the browser. Active question payload returns prompt, display options/input requirements and opaque attempt token.

- Q: server-issued option ID.
- T: boolean.
- L: exact missing grapheme/character with reviewed variants and language-specific Unicode normalization. Chinese learner-facing exercise is “Missing character”; the internal bank type remains L.
- B: canonical word/phrase or explicitly reviewed alternatives; no AI semantic grading.
- R resolves server-side to eligible Q/T/L/B when presented; it is a selector, not an additional content type.
- No question ID/revision repeats within a game. A question is consumed when presented.
- Select approved questions matching course, type and difficulty, preferring least-recently-served and maintaining the overall 80/20 original/reused inventory target.

## Logical authenticated RPC contract

| Operation | Purpose |
|---|---|
| `get_my_games_overview` | Shared allowance and recent activity |
| `start_my_educationtile_game` | Validate inputs, check allowance without charging, create session/board |
| `present_my_educationtile_question` | Lock position, resolve R, issue unique question and attempt token |
| `submit_my_educationtile_answer` | Server-side evaluation, tile/counter update, terminal outcome |
| `replace_my_educationtile_tile` | Same-position replacement after green feedback interval |
| `abandon_my_educationtile_game` | Mark abandoned; no charge |
| `get_my_educationtile_game_review` | Owner-scoped completed review |
| `get_my_games_recent` | Mixed recent history retaining source-specific records |

These are logical labels only; final SQL signatures are Phase 2 work. Ownership derives from `auth.uid()`; use narrow grants, fixed search path, explicit auth checks, least privilege and RLS defence in depth. Never trust caller-supplied user IDs, correctness, score, answer keys or question IDs.

## Shared Games allowance

- Keep Free 3/day and Premium 10/day.
- Introduce a shared `games` policy bucket while preserving source-specific history events (`flashcard`, `educationtile`).
- Shared usage counts completed source events within the Asia/Kuala_Lumpur day window.
- Start, active, abandoned and technical-stop sessions are not charged. One terminal win/loss settles once, transactionally and idempotently.
- Preserve current-day Flashcards usage and all historical Flashcards records. Never bulk-rename or reset existing ledger events.
- Reconcile real Production/staging schema and migration ledgers before migration design/application.

## Client sequencing and history

- Start obtains server session and nine tile positions.
- Tile activation disables input before asking server to present a question.
- Answer controls disable before submission. Server response controls green/red and outcome.
- Correct panel feedback → fade/board return → five-second visible green tile → same-position replacement.
- Incorrect panel feedback → red locked tile, no replacement.
- Win/loss locks input, shows “Game Over!” and result prompt, then returns to Games.
- Navigation away preserves session; only explicit abandon changes state.
- Session/version/attempt IDs reject stale responses. Duplicate animation callbacks cannot double-submit or settle.
- Games landing page includes Flashcards, EducationTile, shared allowance and Recent Games. Dashboard Daily History includes source-specific review routes. Keep Flashcards history untouched.

## Accessibility, privacy and release safeguards

Keyboard/focus and screen-reader support; non-colour-only state; reduced-motion handling; original tile size; responsive horizontal/vertical choreography without session reset; no third-party analytics or recurring service; minimal session data; account deletion integration; private answer keys; RLS/ACL and Supabase advisors; Malaysia PDPA/privacy review.

## Exit boundary

Architecture is ready to guide Phase 2 backend and Phase 3 frontend work. No feature code, migration, database write, staging preview, Production change, merge or deployment was performed or authorized by this architecture document.
