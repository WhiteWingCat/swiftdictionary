# Update 3.3 — EducationTile Plan

**Date:** 2026-12-01  
**Status:** Product direction and first-pass interaction/layout plan finalized by owner. Planning only; implementation, staging preview, database changes, merge and production deployment are not authorized by this record.

## 1. Release placement and identity

- U3.2 is the performance and page-lifecycle update.
- U3.3 is the Games experience update.
- The new game name is **EducationTile** (owner-selected).
- The existing Flashcards destination becomes **Games**; Flashcards remains available as an activity within Games.
- EducationTile is a separate game within Games.
- The name is approved as the product direction, not as a claim of trademark/domain uniqueness or legal clearance. Conduct appropriate name/trademark review before public release.
- EducationTile is inspired by the risk/reveal mechanic of a minefield-style tile game. Use original visual identity, code, artwork, sounds and presentation; do not copy another game's branding or protected expression.

## 2. Core board and tile model

- A new game begins with a centered board containing **nine square tiles**, arranged in a 3 × 3 grid.
- Tile positions remain stable during a game. A correctly answered tile is replaced in its existing position.
- Each unopened tile displays one label:
  - **Q — Multiple Choice:** one correct answer among four options.
  - **T — True / False:** choose whether a statement is true or false.
  - **L — Missing Letter:** complete a word by supplying its missing letter(s); a definition may be supplied as a hint.
  - **B — Sentence Blank:** supply the missing word to complete a sentence.
  - **R — Random:** when the R tile is selected, randomly choose one of Q, T, L or B and present that question type. The tile itself still represents one question attempt and one board position.
- Question content must match the selected learning course and translation settings and follow that language's content and validation rules.

## 3. Answer outcomes and board state

### Correct answer
- The question panel changes to a green success state and gives a light bounce animation.
- The selected board tile changes to green.
- The question panel then fades out; the board returns to its initial centered position (desktop and mobile return animations are specified below).
- Once the board is back in its resting position, the successful tile remains visibly green for **five seconds**.
- After the five-second confirmation, the same board position receives a brand-new tile with a newly randomised label (Q/T/L/B/R).
- A correct answer counts as one successful round.

### Incorrect answer
- The question panel changes to a red error state and gives a light shake animation.
- The selected tile changes to red and remains red/locked for the rest of the game.
- A red tile cannot be selected again and is never replaced.
- An incorrect answer does not count as a successful round.
- The fifth red tile immediately ends the game in defeat.

### Input and transition integrity
- Disable duplicate submissions immediately after the first answer is accepted.
- Animation callbacks must not submit, settle allowance, increment rounds or mutate a tile more than once.
- Respect reduced-motion preferences; feedback must remain understandable without animation.
- A viewport resize during a session must reflow the active board/question layout without resetting the game or changing its state.

## 4. Responsive layout and interaction choreography

The experience should fit within one viewport without page scrolling wherever practical. If question content exceeds the available threshold, scrolling is permitted inside the question panel; avoid forcing the entire game page to scroll.

### Desktop / window layout
1. Initial state: the nine-tile board is centered on screen.
2. When a tile is selected, the board slides from the center to the **left** side.
3. The board retains its original tile dimensions; do not shrink it to make room.
4. A wide, horizontal question panel fades in and slides **rightward from behind the board**, occupying the available space to the right.
5. On answer submission, show the green bounce or red shake feedback in the question panel.
6. The question panel fades out; the board slides back to its centered resting position.
7. For a correct answer, the green tile remains visible for five seconds after the board returns, then is replaced in place. For an incorrect answer, the red tile remains locked.

### Mobile layout
1. Initial state: the nine-tile board is centered in the available game area.
2. When a tile is selected, the board slides **upward**.
3. The board retains its original tile dimensions; do not shrink it to make room.
4. A question panel fades in and slides **downward from behind the board**, using the remaining vertical space.
5. On answer submission, show the green bounce or red shake feedback in the question panel.
6. The question panel fades out; the board returns to its centered resting position.
7. For a correct answer, the green tile remains visible for five seconds after the board returns, then is replaced in place. For an incorrect answer, the red tile remains locked.

### Responsive breakpoint behaviour
- Choose the layout based on available viewport dimensions rather than device identity alone. Narrow desktop windows and landscape tablets may need the mobile/stacked arrangement if the horizontal composition does not fit.
- Keep all nine tiles visible and usable without scrolling under normal supported viewport sizes.
- Preserve touch target size, readable question text, keyboard navigation and visible focus.
- If the question itself is unusually long, make only the question content region scrollable.

## 5. Game completion and results

- Beginner: win after **10** successful rounds.
- Intermediate: win after **15** successful rounds.
- Advanced: win after **20** successful rounds.
- Endless (EducationTile exclusive): no ordinary target; continue up to **100** successful rounds. Reaching 100 is a victory.
- In every mode, reaching five red tiles is a defeat, including Endless.
- No time limit.
- When a win or loss occurs:
  1. Prevent further tile/question interaction and finish any state update safely.
  2. Blur the game screen and display **“Game Over!”** briefly as a transition overlay.
  3. Transition to a result prompt showing the completed session outcome and summary.
  4. After the result prompt is dismissed/continued, return to the Games landing page. Do not add a mandatory retry step.
- This owner-approved result prompt supersedes the older preliminary note that the game should return directly to Games immediately after win/loss without an intervening result view.
- Save the completed game so it can be reviewed later through **Recent Games** in Games and **Daily History** in Dashboard.

## 6. Games page, allowance and historical data

- Rename the main navigation/page destination from Flashcards to **Games**.
- Retain the existing Flashcards activity and its established behaviour/data.
- Add EducationTile as a separate activity.
- Flashcards, EducationTile and future Games activities share one daily Games allowance.
- A completed EducationTile win or loss consumes one Games allowance use.
- Abandoning before a terminal outcome consumes no allowance; do not reserve/charge at game start.
- Settlement must be server-side and idempotent. UI transitions, retries, refreshes or repeated completion requests must never charge twice.
- Preserve the existing configured numeric Free/Premium quota values unless separately approved. Inspect the actual production schema, allowance limits, ledger and migration history before designing changes; do not assume historical values are current.
- Preserve historical Flashcards progress, game history and allowance records with a compatible mapping.
- Reset behaviour follows the existing effective user timezone/local-midnight policy.

## 7. Recent Games and Dashboard Daily History

Completed EducationTile sessions should appear in:
- **Games → Recent Games**
- **Dashboard → Daily History**

The exact card/table presentation remains to be designed, but the history should at minimum identify EducationTile, difficulty/mode, completion timestamp and win/loss outcome. Proposed additional session summary fields are successful rounds, red tiles/mistakes, total questions attempted and elapsed duration. Avoid storing raw answers unless a demonstrated feature need requires them; minimise account-linked activity data.

## 8. Question uniqueness and content selection

- A question must not repeat within one game.
- Once presented, its stable question identity is considered used whether answered correctly or incorrectly.
- Enforce uniqueness across Q, T, L, B and R outcomes, including all replacement tiles. An R tile's resolved question is the question that becomes used.
- Track presented question IDs for the active session.
- If the eligible pool is exhausted or cannot provide a valid unique question, handle this explicitly and safely; never silently repeat a question. Exact fallback/end-session behaviour remains an open design decision.
- Difficulty affects question complexity as well as the success target.
- Existing language/course selector changes must refresh the game content correctly without stale labels, prompts, questions or feedback.

## 9. Architecture, performance and implementation workstreams

- EducationTile must be a separate on-demand Games feature module, not part of the initial Dictionary load.
- Load only the selected learning-language package and data required by the active game.
- Reuse U3.2 page activation/deactivation and accessible route loading behaviour. Clean up game-only listeners, observers, timers and generated DOM when leaving the activity, while preserving only state that is explicitly designed to persist.
- Audit current Flashcards routes, data, allowance enforcement, progress and history before changing Games navigation.
- Define the Games landing page and backwards-compatible route handling.
- Design a language-aware source/validator for Q/T/L/B question types and the R resolver.
- Define deterministic session state, stable tile positions, question-ID exclusion, round/mistake counters, transitions and terminal-state guards.
- Inspect live Supabase schema/RLS/RPC/migrations and current allowance configuration before proposing any database work.
- Determine whether session state is persisted/resumable after refresh or treated as abandonment; no persistence policy is approved yet.
- Add Recent Games and Daily History support with minimal necessary data.
- Validate desktop/window/mobile, keyboard/touch/accessibility/reduced-motion, all supported courses/translations, account switching/isolation, no-repeat behaviour, insufficient-pool handling, allowance idempotency, history, and existing Flashcards/Quiz/Lessons/Dashboard regressions.
- Measure feature cold/warm load and runtime performance in line with the standing U3.2 performance requirements.

## 10. Legal, privacy, accessibility and content review

Before implementation/release, include Malaysia-specific and general international legal-risk review, including PDPA where applicable, cross-border data handling, intended 16+ audience safeguards, retention/transparency for game history and allowance records, and content licensing/provenance. This is a planning requirement, not legal advice or legal clearance. Review name/trademark availability for EducationTile before public release. Keep all visual assets, UI, code and game identity original. Support keyboard use, screen readers, clear non-colour-only state cues, adequate contrast, reduced motion and touch-friendly controls.

## 11. Confirmed owner decisions

- U3.3 is the EducationTile/Games update following U3.2 performance.
- The selected game name is **EducationTile**.
- The five tile labels are Q, T, L, B and R; R resolves to one randomly selected Q/T/L/B question type when opened.
- The game starts with nine square tiles in a centered 3 × 3 board.
- Desktop: board slides left without shrinking; horizontal question panel fades/slides right from behind it.
- Mobile: board slides up without shrinking; question panel fades/slides down from behind it.
- The board returns to its original position after each question panel fades out.
- Correct: green bounce feedback in the question panel; tile becomes green for five seconds after board return, then is replaced in place.
- Incorrect: red shake feedback; tile becomes red and stays locked.
- Fit the game into one viewport wherever practical; only long question content may require internal question-panel scrolling.
- Win targets are 10/15/20 successful rounds for Beginner/Intermediate/Advanced; Endless reaches victory at 100; five red tiles means defeat in all modes.
- No timer.
- Terminal sequence: blur game screen, briefly show “Game Over!”, then show a result prompt, then return to Games.
- Completed sessions are reviewable in Games Recent Games and Dashboard Daily History.
- Shared Games allowance rules from the prior Games concept remain in effect.

## 12. Open decisions for later design

1. Exact distribution/weighting of Q/T/L/B labels; whether labels are uniform or balanced.
2. Whether the R resolver samples uniformly or uses balancing to ensure question-type variety.
3. Exact question complexity/content standards and eligible pools per difficulty and language.
4. Behaviour when a unique eligible question cannot be supplied (pause, early terminal state, or another explicit safe fallback).
5. Session persistence after refresh/device interruption and how interrupted games are classified.
6. Exact result prompt layout, result metrics, and whether the user must tap Continue or the prompt auto-returns after a short display.
7. Exact Recent Games and Daily History presentation and retention.
8. Exact horizontal/vertical dimensions, breakpoints, spacing, motion durations and easing; implementation should derive these from real viewport testing.
9. Migration/ledger compatibility strategy after inspecting current production database state.

## 13. Authorization and recovery boundary

This is the finalized first-pass product/layout plan. It records decisions and acceptance expectations but **does not authorize implementation, a staging preview, production database changes, merge or deployment**. Those steps require their own explicit approval and the standing release gates.

No application code, Supabase project, production data, Cloudflare Pages configuration or production branch was changed while preparing this plan. Documentation changes belong only on `docs/master-development-record`.


## 14. EducationTile question-bank volume and originality (owner decision, 2026-12-01)

### Minimum content pool
- Each of the four concrete question types **Q, T, L and B** must have at least **30 eligible questions per existing course** before that course is considered ready for EducationTile.
- Apply this minimum independently to every currently supported course (currently English, Simplified Chinese and Malay). This is a per-type, per-course minimum, not 30 questions shared across all languages.
- This establishes a minimum of 120 questions per course across Q/T/L/B, and 360 minimum across the three currently existing courses. R is a selector/resolver, not a fifth question-content type or separate question pool.
- Do not treat the minimum as a target ceiling. Larger pools are preferred to support long-term variety, difficulty bands and reduced repetition.
- Every question must be tagged with course/language, type, difficulty/eligibility, stable question ID, provenance, validation status and any required accepted-answer variants.

### Source mix and originality target
- Target composition for questions served by EducationTile: **80% newly created specifically for EducationTile and 20% reused from existing Lessons and Quiz content**.
- Calculate the ratio across the eligible/served EducationTile question inventory and selection over a representative sample, not as a forced exact ratio in every short individual game.
- Newly created means original EducationTile content that is not copied or lightly reworded from existing Lessons/Quiz items. It must be reviewed and validated for linguistic correctness, answer uniqueness, distractor quality, ambiguity, course alignment and difficulty before release.
- Reused content may be sourced from existing Lessons and Quiz banks, but must be selected sparingly and tracked by stable source identity. Avoid repeatedly surfacing the same reused question across multiple SwiftDictionary features or EducationTile sessions.
- Use selection rotation, exposure tracking and per-session no-repeat IDs to reduce repeated exposure. Prioritize unused/least-recently-served eligible items. Define cross-feature/user exposure limits during architecture work after inspecting available data and storage costs.
- Preserve the existing no-repeat-within-one-game rule across all types, R resolutions and replacement tiles. A question counts as used as soon as it is presented, whether answered correctly or incorrectly.

### Generation and quality safeguards
- "Newly generated" refers to content authored through a controlled content-generation and review pipeline, then stored as versioned EducationTile content. Do not rely on unconstrained live AI generation at tile-selection time.
- No question enters the playable pool until it passes deterministic answer validation and appropriate language/content review. For L and B, store canonical expected answers and explicitly reviewed acceptable variants; for Q, validate exactly one correct option; for T, validate the statement and truth value.
- If the 80/20 target cannot be met for a course/type/difficulty without repeating questions or lowering quality, prefer a smaller safe eligible pool or explicitly report the pool gap. Never pad the pool with duplicates, weak paraphrases or unreviewed generated content.
- Content-generation tooling, review workflow, source-attribution fields, exposure policy and content QA automation remain architecture/content work items.

### Readiness gate
- A course is not EducationTile-ready until each Q/T/L/B pool meets the 30-question minimum and the questions pass language-specific QA.
- Report the count of original and reused items separately by course, type and difficulty. Demonstrate the 80/20 target at the overall EducationTile inventory/serving level and document any justified temporary variance.
- This owner decision supplements the earlier uniqueness, difficulty, language-awareness and quality requirements; it does not relax them.


**Question-bank update:** The owner subsequently approved the per-course Q/T/L/B minimum and 80/20 original/reused target in Section 14. These supersede any earlier assumptions about relying primarily on existing Lessons/Quiz content.


## 15. Phase 0 — codebase, content and database assessment (2026-12-01)

**Status:** Complete — read-only assessment. No repository application files, database objects/data, staging configuration, production configuration or deployments were changed.

### Repository and release baseline

- Repository: `WhiteWingCat/swiftdictionary`; default branch is `main`.
- Current `main` HEAD at audit time: `3ca8fa0e7d9a6b2dd27d7fc64c002aa990ce59ed` (README/deployment-confirmation documentation commit). The U3.2.1 application release commit `ec494254927e9e38b67e8981d8717364b6ec2e13` is confirmed deployed to the Cloudflare Pages project `swiftdictionary`.
- Cloudflare Pages is the active deployment path. `build.sh` pins `main` to Production Supabase (`pzymiesazmpyvnfvsbsc`) and non-main branches to the staging project (`ivatvkfrtifgfheeaelj`); do not change this routing.
- Production Supabase is active in `ap-northeast-1`; the existing staging project is active in `ap-southeast-1`. Phase 0 used read-only inspection only.
- The current application is a single-page shell. U3.2.0/U3.2.1 already provide on-demand feature loading, content-package loading, route loading coordination and page activation/deactivation hooks. The feature loader currently registers Flashcards as its own lazy feature (`flashcards.js`); EducationTile has no existing implementation or registered module.
- The U3.2.1 lifecycle design deliberately retains stable page roots and shared loaded scripts/caches. It releases safe transient DOM and deactivates page-owned observers/realtime work while preserving active learning/game state. EducationTile should use these existing route/lifecycle contracts rather than introduce a second navigation or loading system.
- Add EducationTile as a separate on-demand feature module. Do not add its game code, styles or language question banks to the initial Dictionary shell. Keep the Games landing page and Flashcards activity separate from the EducationTile runtime where practical.

### Existing game and allowance architecture

- Flashcards uses account-owned tables in the non-exposed `private` schema: `flashcard_sessions`, `flashcard_session_items`, `flashcard_mastery`, `flashcard_review_items`, and custom-card/collection tables. Relevant tables have RLS enabled.
- Flashcards start/completion/abandonment are mediated by narrow RPCs. Private implementation functions derive the account from `auth.uid()`; the browser does not supply a user ID. Completion validates the submitted snapshots and recomputes correctness for snapshot-backed results. Completion is idempotent: an already-completed session returns its stored summary. Abandonment marks the active session abandoned and does not write a completed activity event.
- Starting a Flashcards game checks the current allowance but does not charge it. A completed game writes one `learning_activity_log` completion event; abandonment does not. Starting another game abandons an earlier in-progress Flashcards session for that account. This is a useful lifecycle pattern, but EducationTile's terminal win/loss and no-charge abandonment semantics need their own explicit server-side state machine and idempotent settlement.
- Current configured limits are unchanged: `flashcard` is 3/day Free and 10/day Premium; Lessons are 5/15 and Daily Learning categories are 1/3. The UI should relabel the shared activity as Games without changing these numbers.
- The database currently has a Flashcards-specific allowance key (`activity_type='flashcard'`) and a corresponding plan-limit row. A genuinely shared Games allowance needs a compatibility design so Flashcards and EducationTile draw from one quota, existing current-day Flashcards usage is not reset, and historical Flashcards/Daily History records remain distinguishable. Do not simply rename the key or reset the ledger. Design and test the migration/backward-compatibility mapping before any schema change.
- Keep Flashcards session/history data intact. EducationTile has materially different board state, tile outcomes, question snapshots and result metrics; do not force it into `flashcard_sessions` merely because both are games. Prefer a dedicated EducationTile session/history model and a narrow server-authoritative RPC surface, while sharing the allowance policy.

### Existing Quiz/content inventory — reuse candidates only

The production private Quiz bank contains approved items that may be candidates for EducationTile reuse after question-level review. Current raw approved counts are:

| Learning course | Multiple-choice candidates (`knowledge`) | Sentence-blank candidates (`fill_blank`) |
|---|---:|---:|
| English | 114 | 189 |
| Simplified Chinese | 128 | 126 |
| Malaysian Standard Malay | 240 | 126 |

- These raw counts meet the numeric 30-item minimum for Q and B in each course, but they are not yet certified as EducationTile-ready. Verify exact prompt shape, language pair, difficulty, ambiguity, answer integrity and content eligibility before reuse.
- No existing approved Quiz type directly supplies the EducationTile T (True/False) or L (Missing Letter) banks. These require original EducationTile content and validation.
- Existing `word_definition` and Chinese-translation question types are not counted toward Q/T/L/B readiness unless a later explicit content mapping and review demonstrates that an item fits the relevant type.
- The approved Quiz bank also includes existing `fill_blank` material from U3.1. Reuse must retain source question IDs/revisions and must not copy or lightly paraphrase an existing prompt into the “original” 80% allocation.
- Production's Quiz schema is already language-aware for English (`en`), Simplified Chinese (`zh`) and Malay (`ms`). It stores Quiz content in `private` tables and keeps typed answer keys in private tables. This is a strong security precedent, but EducationTile should have a type model suited to Q/T/L/B, provenance, original/reused classification, review status, and per-question accepted answer variants.

### Database and environment observations

- Production and staging are both active. The production database has 30 tables across the inspected `public`/`private` schemas; the relevant private Quiz and Flashcards tables have RLS enabled.
- Production migration history currently reports 122 entries; staging reports 105. Their migration histories are not identical (including environment-specific entries and different applied migration versions). Treat this as a pre-migration reconciliation requirement; never assume staging is a byte-for-byte migration mirror of Production.
- No EducationTile-specific tables, functions or migrations exist in Production at the time of this audit.
- No SQL writes, migrations, branch creation, staging resets, project changes or production operations were performed.

### Recommended architecture direction for Phase 1

1. Keep the board/game UI in a separately lazy-loaded EducationTile module registered with the existing feature loader and route lifecycle coordinator.
2. Use a dedicated private EducationTile question bank with stable IDs/revisions, course/type/difficulty, source provenance, original-vs-reused flag, review/approval state, language/translation payloads, and deterministic answer metadata. Keep answer keys inaccessible to browser table reads.
3. Use dedicated private session and question-snapshot records. The server should own selected questions, R resolution, question uniqueness, tile outcomes, round count, red-tile count, terminal outcome and result persistence. Browser animation callbacks must not be authoritative.
4. Expose narrow authenticated RPC wrappers backed by private implementations. Derive ownership from `auth.uid()`; use fixed search paths, RLS/least privilege, server-side answer evaluation and idempotent terminal settlement. Do not return answer keys in active question payloads.
5. Design one Games allowance bucket shared by Flashcards and EducationTile. Preserve the existing 3/10 Free/Premium quotas, existing current-day usage, historical Flashcards records, and the rule that starting/abandoning a game costs nothing while a terminal win/loss costs one use.
6. Integrate completed EducationTile sessions with Games → Recent Games and Dashboard → Daily History without changing the meaning or deleting historical Flashcards records.
7. Reconcile Production/staging migration ledgers and schema before drafting any migration. Stage and production operations remain separate approval gates.

### Phase 0 completion boundary

- Phase 0 is complete. Phase 1 architecture and implementation planning can proceed from the findings above.
- No implementation branch was created and no application code, production or staging database, Cloudflare configuration, main branch or deployment was changed.
- Phase 1 implementation, staging writes/previews, Supabase migrations, production changes and merge/deployment remain separate authorization gates.
