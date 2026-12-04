# Update 3.3 — EducationTile Plan

**Date:** 2026-12-01  
**Status:** U3.3 Phase 0 assessment, Phase 1 architecture, Phase 2 Production backend foundation, Phase 3 frontend/runtime implementation and Phase 4 content pipeline are implemented and merged to `main` (PR #29, merge commit `43af157ebcf0ea53ecaa252430037d678f0715ed`). The complete expanded bank of 2,160 questions is now in Live Production and approved under the owner's explicit release authorization. It covers nine course/translation pairs, with 240 questions per pair (60 each Q/T/L/B) and 20 questions per type at each of Beginner, Intermediate and Advanced. Production data was imported in three 720-row batches; a verification migration `20261204052734_u33_educationtile_question_bank_content_release_verification` is recorded in the Production ledger. Hash comparisons confirm that all question content and provenance fields match Staging except intentionally changed release metadata. Staging remains unchanged. Database readiness is verified for all nine pairs. Authenticated user-scoped Production gameplay and Cloudflare Pages Production deployment status remain to be independently confirmed.

## Production EducationTile question-bank release — 2026-12-04

The owner explicitly authorized promotion of all existing 2,160 Staging EducationTile questions into Live Production as approved content, based on hands-on staging testing and without waiting for a separate human linguistic review.

- Production Supabase project: `pzymiesazmpyvnfvsbsc`; staging source: `ivatvkfrtifgfheeaelj`.
- Imported only `private.educationtile_question_bank`; no session, tile, attempt, exposure, question-use or user-owned records were copied.
- Nine pairs: en→en, en→ms, en→zh, ms→en, ms→ms, ms→zh, zh→en, zh→ms, zh→zh. Each has 240 unique questions, split evenly across Q/T/L/B (60 each).
- Every pair has 20 questions per type at each difficulty level.
- Imported rows are `status='approved'`, `review_status='approved'`, and have non-null `approved_at`. Existing question IDs/revisions, content, translations, answer keys, explanations, difficulty, source provenance and creation timestamps were preserved.
- Production verification: 2,160 total / 2,160 approved / 0 unapproved; all nine staging-vs-production content hashes match after excluding intentionally updated release fields.
- Production migration ledger records the release assertion `20261204052734_u33_educationtile_question_bank_content_release_verification` and three payload migrations: `20261204053154_u33_educationtile_approved_content_en`, `20261204053200_u33_educationtile_approved_content_ms`, and `20261204053205_u33_educationtile_approved_content_zh`. Their matching SQL files, containing the complete 2,160-row source payload in three 720-row course batches, are committed under `supabase/migrations/` on `main`. Each migration checks existing rows for content conflicts, inserts only missing records, and validates its three language pairs. They were applied successfully against the already-populated Production bank (no-op for matching existing rows), so the exact applied ledger versions now match the committed filenames and future clean environments can reproduce the approved bank. The original initial data transfer was performed in three bounded direct SQL batches before these reproducible migrations were committed.
- Database readiness function threshold (at least 30 of each Q/T/L/B) and all three difficulty-level checks are satisfied for all nine pairs.
- Authenticated user-scoped gameplay and live Cloudflare Pages Production deployment still need independent confirmation; neither is claimed passed by the data import.



## Latest owner-feedback correction follow-up — 2026-12-02

The owner reported that Q/T selections were not consistently obvious and that the nine-tile panel still appeared static. Inspection found a transform conflict: on question open/close, the board was receiving the CSS slide, a FLIP animation and a third `animateBoardPanel` Web Animations API transform. The last transform competed with and obscured the intended full board movement. Removed that extra panel transform from question transitions; the board's layout FLIP/CSS choreography now owns the slide, while tile animations travel in the same direction rather than opposing the board.

- Initial tile entrance now uses a separate staggered rise, with 70ms offsets across nine tiles; the board frame has its own entrance motion.
- Question open/close uses directional tile movement coordinated with the board's desktop left/right and mobile up/down transitions.
- Q and T options expose `data-selected`, retain `aria-pressed` and `is-selected`, and show a stronger outline/background plus a visible checkmark. The Games style-node guard and ID now share the same version, preventing stale-style detection from skipping the refreshed rules.
- Green tile pop, red tile shake and replacement pop remain in place. Reduced-motion mode retains a shorter, visible response.
- Playwright coverage instruments `Element.prototype.animate` to verify all nine tile entrance animations, their keyframes/stagger delays, question-open tile motion, and Q/T selected checkmarks.
- Cache revisions: Games `3.3.0-p36`, Flashcards `3.2.1-p12`, feature-loader `3.2.1-p37`.
- Latest successful Cloudflare Pages branch deployment: `89dd657ec73850b6bc4957f60c2620d0ec7a5969`; immutable preview https://ac570a24.swiftdictionary.pages.dev.
- No Production Supabase, `main` merge or Production deployment. Latest GitHub Actions status remains unverified; deployment success is not test-suite success.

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


## 16. Phase 1 — technical architecture and implementation blueprint (2026-12-01)

**Status:** Architecture baseline defined. This phase is design/specification only. No application implementation, migration file, database write, staging preview or deployment has been made.

### 16.1 Overall phase sequence

| Phase | Scope | Exit gate |
|---|---|---|
| 0 — Assessment | Read-only codebase, content, schema, environment and migration audit | Complete; findings archived |
| 1 — Architecture | Define client/server boundaries, state machine, schema model, RPC contracts, shared Games allowance compatibility, UI/lifecycle integration and test strategy | Architecture documented; unresolved owner decisions surfaced |
| 2 — Backend foundation | Implement EducationTile private schema, question-bank storage, authenticated RPCs, idempotent settlement and shared Games allowance compatibility; apply only to approved staging after migration reconciliation | SQL tests, RLS/privilege checks, concurrency and allowance tests pass in staging |
| 3 — Frontend runtime | Add lazy-loaded EducationTile module, Games landing-page integration, responsive board/question panel, transitions, accessibility and result/recent-game UI using the backend contract | Browser tests pass against staging; no production changes |
| 4 — Content pipeline and release inventory | Build reviewed Q/T/L/B pools for English, Simplified Chinese and Malaysian Standard Malay; provenance/reuse rotation and validation | Every course has 30+ approved questions per Q/T/L/B; 80/20 source mix validated |
| 5 — Full regression and release readiness | Cross-course/auth/navigation/allowance/history/accessibility/security/performance regression; review deployment and migration sequence | Release checklist signed off; production approval requested separately |
| 6 — Release | Apply reconciled live migration, update README/What's New/MDR, merge and deploy under explicit approval | Live migration verified before main merge is treated as complete |

Phase 2 and Phase 3 can be developed in parallel only after their contracts are frozen; staging database work and staging preview remain separate operational gates. Phase 4 content production can proceed alongside implementation, but content is not exposed until reviewed and release-ready.

### 16.2 Runtime ownership and boundaries

- The existing single-page shell owns navigation, authentication, global course/translation selectors, loading overlay, and route lifecycle.
- The existing `SwiftDictionaryFeatureLoader` owns EducationTile's on-demand script/style loading. Register a new `educationTile` feature; do not eagerly load its runtime or content in the initial shell.
- The existing `showPage`, `requestFeatureForPage`, `deactivatePage` and `activatePage` patterns own route transitions. Add a Games page route and call the EducationTile lifecycle through the feature module; do not introduce a second router or page lifecycle system.
- A small Games page/landing view owns activity selection, allowance display and recent-game list. Flashcards remains a distinct activity module; EducationTile is a separate activity module.
- The EducationTile client runtime owns rendering, input, keyboard/focus handling, reduced-motion presentation, and animation timing only. It must not decide correctness, select authoritative question IDs, increment authoritative rounds, mark tiles permanently incorrect, decide victory/defeat, or settle allowance.
- Supabase owns the question bank, question selection, R resolution, question presentation/uniqueness, answer evaluation, tile/session state, terminal result, history record and Games allowance settlement.
- A session freezes learning course, support/translation language, mode, difficulty and content/schema version at start. Changing global course/translation while a session is active must not mutate the current game; the next game uses the new selectors.

### 16.3 Server-authoritative state machine

Session lifecycle:

`created → active → won | lost`

An active session may instead be explicitly abandoned:

`active → abandoned`

Terminal states are immutable. Abandoned sessions are not completed games and do not consume a Games allowance.

Each of the nine board positions has one of these states:

- `available`: a live tile may be selected.
- `question_open`: the server has issued one question attempt for that position; duplicate presentation/submission is rejected or returns the stored idempotent response.
- `correct_waiting_replacement`: the answer is correct; client shows green feedback and waits five seconds after the board returns before requesting a replacement.
- `incorrect_locked`: the answer is incorrect; the position remains red and cannot be selected again.

Replacement changes only the same board position from `correct_waiting_replacement` to `available`, assigns a fresh tile type and never resets other positions. The question already presented is permanently included in the session's used-question set regardless of answer outcome.

Terminal outcome is calculated server-side after a valid submission:
- Win when successful rounds reach the selected mode target (10/15/20) or Endless reaches 100.
- Loss when red/incorrect locked positions reach five.
- A terminal outcome stops all further question, answer and replacement actions.
- If both terminal conditions could occur in one transition, the server applies the explicit transition order: validate answer → update tile and counters → evaluate loss threshold → evaluate round target; five mistakes is a loss and a target reached before the fifth mistake is a win. A single submission cannot produce both because only one outcome transition is accepted.

No timer applies to the game. Duration is measured from server session creation to terminal completion; abandoned duration is not shown as a completed-game statistic.

### 16.4 Question delivery and answer contract

Use a private, versioned EducationTile question bank with fields conceptually covering:

- Stable question ID and revision.
- Course language (`en`, `zh`, `ms`) and optional support-language payload.
- Type (`Q`, `T`, `L`, `B`), difficulty, topic/skill and prompt/answer payload.
- Original/reused source class; reused source table, source ID and source revision.
- Draft/reviewed/approved/retired lifecycle, reviewer and content version.
- Deterministic evaluation metadata and explicitly reviewed accepted answer variants.

The private answer key and evaluation metadata must never be sent to the browser. An active-question response includes only the prompt, required input shape, display options/hints and an opaque attempt token. For Q, options are shuffled server-side and the correct option is not disclosed. For T, the response offers true/false controls. For L/B, it supplies the prompt and any approved hint but not the expected answer or accepted variants.

Language evaluation is deterministic and authored per question:
- Q validates a server-issued option ID.
- T validates a boolean choice.
- L validates the exact missing grapheme/character or reviewed answer variant after language-specific Unicode normalization.
- B validates the canonical answer or explicitly reviewed accepted variants; no AI/semantic grading.
- Simplified Chinese L uses a missing-character exercise rather than pretending Chinese writing uses alphabetic letters. The internal type remains L so all three course banks retain the same Q/T/L/B model; learner-facing wording is localized to “Missing character” for Chinese.
- Never accept client-supplied correctness, score, answer key or question identity as authority.

Question selection:
- A question is marked used when first presented, not after answer.
- No question ID/revision may repeat within one session, across any tile/type or replacement round.
- R is a displayed selector tile; when its question is requested the server resolves it uniformly among eligible Q/T/L/B types with sufficient eligible content, and the resolved question is consumed exactly once.
- Select from approved, eligible, not-yet-used questions matching course, difficulty and type; rotation prefers least-recently-served while respecting the approved 80/20 inventory target.
- If no eligible question remains, the server must return a typed `content_pool_exhausted` state. It must not silently repeat, substitute another course, downgrade difficulty or invent a question. The UX should end safely as an incomplete/technical stop without recording a win/loss or charging allowance. This edge case is a Phase 2/4 test gate.

### 16.5 RPC contract (logical names; final SQL signatures are Phase 2 work)

Use authenticated public-schema wrappers that delegate to private implementations only where the current project's established RPC pattern requires it. Derive user ownership from `auth.uid()`; do not accept a caller-supplied user ID. Use fixed `search_path`, narrow grants, explicit auth checks, least privilege and RLS as defence in depth. No direct browser table access to private answer keys.

| Operation | Responsibility | Idempotency / security |
|---|---|---|
| `get_my_games_overview` | Return shared Games allowance and recent activity summary | Authenticated owner only; no account-wide data |
| `start_my_educationtile_game` | Validate mode/difficulty/course, check Games quota without reserving/charging, freeze settings and create session/initial 3×3 board | Request key prevents duplicate start if retried; server owns session |
| `present_my_educationtile_question` | Lock available position, resolve R if needed, choose unique approved question and issue sanitized prompt + attempt token | Unique attempt token; concurrent requests for same tile cannot issue two questions |
| `submit_my_educationtile_answer` | Evaluate answer, persist tile outcome and counters, decide terminal state | Token-scoped, one accepted submission; retry returns stored outcome |
| `replace_my_educationtile_tile` | Replace a correct tile at same position after client feedback interval | Only valid from correct-waiting state; repeated request returns same replacement |
| `abandon_my_educationtile_game` | Mark active session abandoned | Idempotent; no allowance charge or completed activity |
| `get_my_educationtile_game_review` | Return owner-scoped completed session and reviewed question/result details | Owner-only; no cross-account IDOR |
| `get_my_games_recent` | Return mixed Flashcards/EducationTile history in one Games recent list | Preserve source-specific historic fields and review routes |

Names above are logical API labels, not approved SQL names. Final signatures, grants, RLS policies and wrapper security are to be validated against current project schema and Supabase guidance before Phase 2 migration creation.

### 16.6 Shared Games allowance compatibility model

- Keep the current numeric limits unchanged: Free 3/day and Premium 10/day.
- Introduce one policy bucket named `games`, while retaining source-specific activity records (existing `flashcard`, new `educationtile`) so historical records remain distinguishable.
- Shared usage calculation must include all completed game source events in the current Asia/Kuala_Lumpur day window. Starting, in-progress, failed technical sessions and abandoned sessions are not charged.
- One terminal win or loss inserts exactly one source-specific completion event and increments the shared Games usage exactly once. A unique session/settlement constraint and transactionally coupled update/insert prevents double charge.
- Flashcards start and completion continue to use their existing session tables and history representation, but their allowance check reads the shared Games bucket. EducationTile uses its dedicated session table and settlement event.
- Preserve the current-day Flashcards count when the migration is applied; do not reset or rewrite old events. Historical dates and activity source labels remain unchanged.
- The final migration must account for the actual differences between Production and staging migration ledgers, not assume matching migration versions. Before Phase 2 writes, compare actual schema/ACL/ledger and test the migration against a production-shaped staging fixture.
- If existing allowance implementation cannot be safely adapted without rewriting prior ledger semantics, stop and design a compatibility view/function that counts legacy Flashcards plus new EducationTile events rather than bulk-renaming stored activity types.

### 16.7 Client API and animation sequencing

1. Start call creates the server session and initial nine positions. The client renders them and records the returned session version.
2. On tile activation, immediately disable all board inputs and request that position's question. The server returns a sanitized question/attempt token. The question panel opens only after the request succeeds.
3. On answer, immediately disable all answer controls before sending the attempt token and answer. Only the server response determines correct/incorrect and any terminal outcome.
4. Correct: show green panel, gentle bounce and selected green tile; panel fades away and board recentres; start the five-second visible-green interval only after the board has returned. Then request same-position replacement and re-enable the tile after a successful server response.
5. Incorrect: show red panel and subtle shake; selected tile becomes red/locked. Do not replace it.
6. If server reports win/loss, lock all interaction immediately, finish feedback safely, show the blur + “Game Over!” transition and result prompt. On dismissal, return to Games landing page.
7. A navigation/unmount during a non-terminal game preserves server state and the client resumes by fetching the session snapshot. A user may explicitly abandon from the game UI; only that explicit action marks abandoned. Navigating away is not abandonment.
8. All asynchronous responses carry session/version/attempt identifiers. Ignore stale responses after a route change or newer state version. Animation completion callbacks may trigger a single replacement request but cannot mutate score or settle a game.

### 16.8 Games page, recent history and Dashboard integration

- Rename the top navigation entry from Flashcards to Games only when the Games landing page and existing Flashcards activity route are ready together.
- Games landing page contains Flashcards and EducationTile activity cards, the shared allowance display and Recent Games list.
- Flashcards activity retains its current setup, active game, review and historical data.
- EducationTile history stores mode, difficulty, course/translation snapshot, outcome, successful rounds, mistakes/red tiles, total presented questions, start/completion timestamps and duration. Store only minimal question review snapshots necessary for a user to understand the completed result.
- Recent Games and Dashboard Daily History display source-specific entries. Dashboard review action routes to the matching game review module, not to a generic Flashcards review.
- Existing Flashcards history rows must continue to display and open exactly as before. No migration may drop or rewrite these rows.

### 16.9 Accessibility, privacy and operational constraints

- Preserve the dark overall background and dark-blue panel design.
- All tile and answer controls are keyboard operable with visible focus; announce question, correctness, terminal state and errors through appropriate live regions.
- Use text/icons/patterns as well as colour for correct, incorrect, disabled and selected states. Never communicate correctness only through green/red.
- Respect `prefers-reduced-motion`; retain clear state transitions without bounce/shake/slide when requested.
- Keep the original tile size; use horizontal composition only when viewport width supports it, otherwise use the approved vertical board-above-question layout. Do not reset a game on resize.
- Use server-side authorization and minimal personal data. No third-party analytics or new recurring-cost service. Store no unnecessary device/location data or free-form answer history. Account deletion must remove EducationTile sessions/history consistently with the existing account deletion contract.
- Avoid public Data API exposure for answer keys. Private schema, narrow RPCs, fixed search paths, ownership checks, RLS/ACL assertions and Supabase security advisors are required.
- Content review is language-specific. Chinese Missing Character wording and Unicode handling must be explicit; Malay and English must not accept ambiguous or accidental variants.
- Include Malaysia PDPA, terms/privacy disclosures and account-deletion review in release readiness.

### 16.10 Phase 1 exit criteria

- [x] Existing architecture and environment audited in Phase 0.
- [x] Client/server ownership and lifecycle boundaries defined.
- [x] Server-authoritative state machine defined.
- [x] Question schema/provenance and no-repeat rules defined.
- [x] Logical RPC responsibilities defined.
- [x] Shared Games allowance compatibility model defined without changing quota values.
- [x] Frontend animation, route and history integration sequence defined.
- [x] Accessibility, privacy and security requirements defined.
- [ ] Final SQL schema and RPC signatures implemented/tested — Phase 2.
- [ ] Owner review of any newly surfaced gameplay/content decision, if required, before it becomes a release blocker.

**Phase 1 completion boundary:** The technical architecture is documented and ready to guide Phase 2 backend foundation and Phase 3 frontend runtime. This does not authorize Production changes, live migrations, merge or deployment. Staging schema writes/previews are to be performed only in the corresponding implementation phase and kept separate from Production.


## 17. Phase 2 backend implementation checkpoint (2026-12-01)

**Status: In progress — staging schema and initial RPC foundation applied; runtime verification remains open.**

### Owner authorization and environment boundary
- Owner approved Phase 2 database implementation on the staging project only.
- Staging project: ivatvkfrtifgfheeaelj (SwiftDictionary Indie Staging).
- Production project: pzymiesazmpyvnfvsbsc remains untouched.
- A focused feature branch u3.3-phase-2-backend-foundation was created from current production main; no application code has yet been committed to it.

### Staging database work completed
- Added six private tables for versioned Q/T/L/B questions, game sessions, nine board tiles, per-session no-repeat question usage, answer attempts and per-user question exposure.
- Enabled RLS and revoked direct anon/authenticated table access. Answer keys and accepted typed variants remain in the private question bank.
- Added authenticated RPCs for Games overview/recent activity, EducationTile start, active-session retrieval, question presentation, answer submission, same-position tile replacement, abandonment and completed-session review.
- Server validates mode, selected course/translation, minimum content inventory, fixed-mode question eligibility, question identity/revision uniqueness, attempt tokens, Q/T/L/B answers, five-mistake defeat and 10/15/20/100 success targets.
- R resolves to Q/T/L/B server-side. Question selection tracks per-user exposure and prefers least-served questions; source-mix preference steers served content toward the 80/20 target when eligible inventory exists.
- Question-pool exhaustion transitions to a technical stop without a completion event or allowance charge.
- Correct tile replacement is rejected until at least five seconds after its accepted answer.
- Recent Games is restricted to completed Flashcards sessions and EducationTile wins/losses; EducationTile review is owner-scoped.

### Shared Games allowance
- Added games plan-limit rows copied from existing flashcard values: Free 3 and Premium 10.
- Expanded the private allowance ledger and activity-log type constraints.
- Flashcards and EducationTile completion events retain their original source activity labels but both settle into games.
- Existing current-window Flashcards ledger usage was copied to games; the legacy flashcard row and all historical activity records were retained.
- Flashcards allowance reads now resolve to the shared Games bucket through the common usage helper. Existing flashcard plan-limit rows remain for compatibility.

### Reconciliation and verification
- Initial ledger comparison showed staging at 105 entries and Production at 122; version timestamps and staging-only QA entries differ. No blind migration replay or ledger reset was performed.
- Twelve successful staging migrations are now recorded, bringing staging to 117 entries. One initial migration attempt failed on the existing plan-limit activity-type check; it rolled back, and the corrected migration succeeded.
- Verified all six EducationTile tables have RLS enabled and no direct SELECT privilege for anon/authenticated. Verified public wrappers are invoker functions with authenticated-only execute; internal functions use fixed empty search paths and explicit authenticated ownership checks. Verified all EducationTile foreign keys are indexed.
- Supabase advisors show expected INFO findings for private tables with RLS but no policies plus unrelated/pre-existing warnings; no EducationTile unindexed FK remains.
- Production remains at 122 migrations, latest 20261129112340, unchanged.

### Remaining Phase 2 work
- Captured a consolidated staging schema snapshot and committed structural plus transactional RPC integration tests to the feature branch. The snapshot is a catalog reconstruction, not the original twelve individual migration scripts; the Supabase migration ledger records version/name metadata rather than the original SQL text. The snapshot is explicitly staging-only.
- Completed database RPC integration tests using synthetic authenticated identities and temporary fixtures inside rolled-back transactions. Covered Q/T/L/B and R, duplicate replay, stale tokens, question no-repeat, exposure tracking, replacement timing, ownership isolation, win/loss settlement, abandonment, technical-stop, allowance exhaustion and history. Parallel same-token submissions and parallel starts were also tested; fixtures and synthetic accounts were cleaned up.
- Confirmed the legacy Flashcards allowance API and Games overview report the same shared Games usage; EducationTile quota errors expose the expected games/daily_limit/used detail payload.
- Completed the targeted Production-versus-staging function, trigger, privilege, plan-limit and constraint diff. Production's allowance helper and daily-limit trigger differ from staging; a future Production migration must merge the Games bucket logic while preserving Production's lesson-only testing exemption. No Production migration has been applied.
- Phase 3 frontend and Phase 4 reviewed multilingual content are not complete; no staging preview is authorized or claimed.

**Phase 2 completion archive:** docs/conversation-archive/2026-12-01-u3-3-phase-2-completion.md. The earlier backend-foundation archive remains as the chronological implementation checkpoint.


### Phase 2 follow-up — concurrency and selection hardening (2026-12-01)
- Enforced one active game session per account across Flashcards and EducationTile using reciprocal session-start triggers. Switching activity abandons the prior session without charging.
- Prevented multiple simultaneous open EducationTile questions in one session.
- Changed the 80/20 source preference to a per-question weighted preference so the target is measured over many serves, not forced exactly inside every short game.
- Added the read-only staging assertion script at supabase/tests/educationtile_backend_foundation.sql; it passed.
- Staging migration ledger is now 117 entries, with 12 successful U3.3 Phase 2 migrations. Production remains at 122 and untouched.


## 18. Phase 2 completion checkpoint — 2026-12-01

**Status: COMPLETE — staging backend foundation and database-level verification.** This does not mean the EducationTile feature is ready for users: the real approved question bank is still empty, the frontend is not implemented, and no preview has been created.

### Staging implementation
- Twelve successful U3.3 migrations are recorded on staging, bringing its ledger to 117 entries. Production remains at 122 entries, latest 20261129112340.
- Six private EducationTile tables, 22 related/helper RPC and trigger functions, 19 indexes, 46 table constraints and four EducationTile/shared-game triggers are captured in `supabase/staging-only/20261201_u33_educationtile_phase2_schema_snapshot.sql`.
- The snapshot is a consolidated export of the live staging catalog, not a reconstruction of the exact original twelve migration scripts. It is an audit/recovery reference and is explicitly not a Production migration.
- Structural/security assertions pass: RLS enabled; no direct anon/authenticated table access; public wrappers are invoker functions with authenticated-only execute; private implementation functions use fixed empty search paths; foreign-key indexes are present.
- Shared Games allowance limits remain Free 3/day and Premium 10/day. Flashcards and EducationTile retain their source activity log labels but settle into the shared Games bucket.

### Test evidence
- `supabase/tests/educationtile_backend_foundation.sql` — PASS.
- `supabase/tests/educationtile_rpc_integration_transactional.sql` — PASS. Temporary auth identities and 120 temporary questions were transactionally rolled back.
- `supabase/tests/educationtile_shared_active_game_guard.sql` — PASS.
- `supabase/tests/educationtile_language_pair_readiness.sql` — PASS for all six directional pairs: en/zh, zh/en, ms/en, en/ms, zh/ms and ms/zh.
- `supabase/tests/educationtile_games_allowance_compatibility.sql` — PASS for legacy Flashcards allowance, Games overview and quota error detail.
- Verified Q/T/L/B answers, R resolution, duplicate idempotency, stale-token rejection, five-second replacement guard, no-repeat identity, exposure tracking, uncharged abandonment, technical-stop, 10-round win, five-mistake loss, exactly-once terminal settlement, completed-only history and cross-account review isolation.
- True concurrent database requests were also exercised: two same-token answer submissions produced one attempt/one successful round; two concurrent start requests left exactly one active session and abandoned the prior sessions. The synthetic user and question fixtures were then removed.
- A cleanup check confirmed no concurrent-test user, questions or sessions remained.

### Production reconciliation
- Production's `private.current_learning_allowance_usage` does not yet map Flashcards to Games; staging maps the legacy `flashcard` lookup to `games`.
- Production's `public.enforce_learning_daily_limit` still charges directly by source activity type. Staging maps both Flashcards and EducationTile to Games.
- The staging trigger contains a broader QA exemption for lessons and quizzes; Production has only the lesson exemption. Do not copy the staging trigger definition into Production. A future Production migration must preserve Production's lesson-only exemption while adding the shared Games bucket logic.
- The legacy Flashcards allowance implementation and public wrapper are unchanged between environments. The helper mapping is what makes the existing Flashcards allowance response compatible with the shared Games bucket.
- Production's activity/plan/ledger constraints and plan-limit rows do not yet include Games/EducationTile. No Production change was made.

### Remaining release work
- Phase 3 frontend/runtime implementation and real client/API/browser testing.
- Phase 4 reviewed multilingual question-bank production and release. Real approved content must satisfy at least 30 unique questions per Q/T/L/B type for each selected course/translation pair, with content for the selected difficulty.
- No staging preview, Production migration, main merge or deployment has occurred. Each remains a separate approval gate.


## 19. Phase 3 frontend implementation checkpoint (2026-12-01)

**Status: IN PROGRESS — first frontend integration slice committed on a dedicated feature branch.** This is not a staging preview or a completed user-testable release.

### Branch and boundaries
- Phase 3 branch: u3.3-phase-3-frontend, created from u3.3-phase-2-backend-foundation.
- Phase 2 and Phase 3 staging database work remains isolated to SwiftDictionary Indie Staging. One Phase 3 migration (20261201080854_u33_phase3_educationtile_history_deletion) extends Delete Learning History to remove EducationTile sessions and per-user question exposure; child attempts, tiles and question-use rows cascade from session deletion. The recent-authentication requirement is unchanged.
- Production Supabase, main, Cloudflare Pages and deployment remain untouched.
- The real approved EducationTile question bank remains empty. The Phase 2 server readiness gate still requires at least 30 approved questions per Q/T/L/B type for each course/translation pair. Therefore a working visual shell does not mean the game can yet start with real content.

### Implemented frontend slice
- Renamed the existing Flashcards navigation destination to **Games** in English, Simplified Chinese and Malay; the internal route remains backwards-compatible as #flashcards.
- Added an on-demand Games client runtime loaded after the existing Flashcards runtime through the U3.2 feature loader.
- Added a Games landing view with Flashcards and EducationTile activity entry points, shared Games allowance summary and mixed Recent Games listing.
- Preserved the existing Flashcards implementation as an activity within Games; added a return-to-Games affordance and retained the old route.
- Added EducationTile client calls to the Phase 2 authenticated RPC surface: start, active-session recovery, question presentation, answer submission, replacement, explicit abandonment, completed review and mixed recent history.
- Q/T/L/B answer payloads are sent to the server with the opaque attempt token. The browser does not receive or calculate answer keys/correctness. R resolution remains server-side.
- Added the 3 × 3 board, question panel, answer controls, green/red tile states, feedback, result transition, result summary and completed-session review.
- Correct-tile replacement waits for the server's five-second gate; explicit abandonment calls the uncharged server RPC. Returning to the Games hub preserves the active session for resumption.
- Added EducationTile entries to Dashboard Daily History and a matching review action. Dashboard allowance/progress presentation now recognises the shared Games bucket instead of presenting Flashcards as a separate daily quota.
- Updated the Games learning introduction and EducationTile help FAQs in English, Simplified Chinese and Malay.
- Extended the learning-history deletion confirmation copy to include Flashcards and EducationTile history.
- Verified account-deletion cascade paths: EducationTile sessions and per-user question exposure reference auth.users with ON DELETE CASCADE; session-owned attempts, tiles and question-use rows cascade from sessions.

### Verification completed
- Added tests/u3-3-games-runtime.test.cjs covering navigation labels, on-demand loading, authenticated RPC use, answer-token contract, Dashboard history integration and shared Games allowance display.
- Added CI workflow .github/workflows/u3-3-phase3-frontend.yml, Games hub browser test tests/browser/u3-3-games-hub.spec.js, updated U3.2 lifecycle assertions and adapted the existing Flashcards browser suite to enter Flashcards from the Games hub.
- Added two staging readiness migrations (20261201081952 and 20261201082220). The authenticated Games overview now reports approved Q/T/L/B counts and readiness by difficulty for the user’s selected learning/translation pair; no question prompts or answer keys are returned. The Games hub keeps EducationTile disabled until the required 30 approved questions per Q/T/L/B type are present and the selected difficulty has all four types.
- Course and translation preference updates refresh readiness; account changes clear stale account-scoped state. Open questions and five-second replacement waits can be recovered after navigation or refresh.
- Latest successful workflow run: https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46601746425. It includes node --check games.js, Games integration assertions, JavaScript syntax parsing of inline application scripts, and a Playwright browser smoke test confirming that the Games hub loads on demand, the legacy app remains hidden in hub mode, signed-out EducationTile access is gated, and repeated navigation loads games.js only once.
- Earlier run 46600759277 failed during the initial test-authoring iteration; corrected test assertions passed in subsequent runs. The latest run is the authoritative result.
- The signed-out Games hub browser smoke test passes, including the return-to-Games overlay lifecycle. The updated U3.2 page lifecycle browser regression also passes. The full 42-case Flashcards browser regression is running in the latest CI run; older runs failed because their test helper still expected the previous direct-to-Flashcards navigation, and those assertions have been updated.
- Added and ran supabase/tests/educationtile_history_deletion_transactional.sql against staging. It created a synthetic user/session/question/educationtile session/exposure inside a transaction, called Delete Learning History with a recent-auth session claim, confirmed session and exposure removal while preserving the auth session and shared question bank, then rolled back. Follow-up counts confirmed zero synthetic rows remain.
- Extended supabase/tests/educationtile_language_pair_readiness.sql to assert the Games overview readiness payload for all six en/zh/ms directional pairs. With 30 temporary approved questions per Q/T/L/B type and Beginner-only fixtures, the test confirmed available=true, Beginner/Endless ready, Intermediate/Advanced not ready, and successful uncharged start/abandon. It passed on staging; follow-up counts confirmed zero synthetic users, questions, sessions or exposure rows remain.
- Staging migration ledger is now 120 entries (latest 20261201082220); Production remains at 122 entries (latest 20261129112340). No Production migration or data change was made.
- Authenticated browser gameplay, real JWT/API behaviour, EducationTile answer/replacement/result flows and real-question gameplay remain unverified.

### Remaining Phase 3 work
- Run browser-level tests for Games navigation, Flashcards preservation, education tile selection, answer states, session recovery, explicit abandonment, review flows, Dashboard Daily History and responsive/reduced-motion behaviour.
- Validate against real staging JWT/API calls using synthetic test accounts and temporary approved content fixtures, without adding real learner content or modifying Production.
- Complete desktop/mobile animation choreography and accessibility review, including focus return, live announcements, keyboard operation, reduced motion and panel overflow.
- Verify Flashcards-to-EducationTile switching and the reciprocal shared active-game guard from the browser, including timer/lifecycle cleanup.
- Verify account switching, sign-out, history deletion and account deletion behaviour for EducationTile-owned records.
- Confirm mixed Recent Games actions and Dashboard review routes for both Flashcards and EducationTile.
- Continue with Phase 4 content authoring/review only after frontend integration is sufficiently stable; the empty approved content pool remains a hard playability gate.
- No staging preview, Production migration, merge or deployment is authorized by this checkpoint.

**Phase 3 implementation branch head at checkpoint:** 267fbba6ec22543f317fc736526da77bfbc67e71. Latest CI run 46605332814 has passed the Games hub smoke test and U3.2 lifecycle regression; the existing Flashcards regression is still running. Check the live branch head and CI result before continuing.


## 20. Phase 3 frontend QA follow-up — 2026-12-01

**Status: IN PROGRESS — frontend interaction and browser-test coverage strengthened.** This remains implementation work only, not a staging preview or release.

### Follow-up fixes on `u3.3-phase-3-frontend`
- The EducationTile game now starts with the centered 3 × 3 board only. The question panel is not rendered until a tile is selected; this removes the placeholder panel that previously appeared below the board at game start.
- Added a mobile-specific question-panel entrance animation that moves downward from behind the board. The existing board dimensions are preserved when the question panel opens, and reduced-motion preferences still disable motion.
- Constrained long question panels to a scrollable viewport height on desktop and mobile, added safe wrapping for long prompts/answers, and made round/mistake counters polite live regions for assistive technology.
- Added shared dialog keyboard handling for abandonment, result and review prompts: initial focus, Tab/Shift+Tab focus containment, Escape handling where dismissal is safe, and focus restoration/return after closing.
- Corrected Dashboard allowance helper copy to describe the shared Games allowance rather than Flashcards alone.
- Extended the mock adapter so completed EducationTile wins/losses appear in Recent Games and consume one shared Games allowance use. This is test-only behaviour; it does not change staging or Production allowance data.
- Switching from an active EducationTile session into Flashcards now calls the uncharged EducationTile abandonment RPC and clears pending client replacement state.
- Switching from an active Flashcards game into EducationTile now calls a new `SwiftDictionaryFlashcards.abandonActiveGame()` API. It stops local timers, clears active client-game state and stale notices, calls the uncharged Flashcards abandonment RPC and refreshes Flashcards data before EducationTile starts. An account-change guard prevents a delayed abandonment from starting a game for a newly signed-in account; the server-side reciprocal guard remains the fallback for stale clients.

### Expanded verification coverage authored
- Static runtime assertions now check the board-only start state, mobile panel animation and dialog keyboard-focus handling.
- Playwright Games tests now assert that no question panel appears before selection, that the mobile board retains its dimensions when a question opens, and that the desktop board shifts left into the two-column layout without shrinking.
- Added a sign-out/account-switch browser test: signing out clears local EducationTile state; a second mock account cannot see or resume the first account's active session; the owner can sign back in and resume it.
- The simulated five-mistake path now checks the Game Over/result prompt, keyboard focus/activation, completed Recent Games entry and one-time shared Games allowance settlement.
- Added a simulated ten-round victory path that checks the victory summary, completed Recent Games entry and shared Games allowance settlement.
- Added an abandonment-dialog browser test for initial focus, Shift+Tab/Tab containment, Escape cancellation, uncharged confirmation and automatic abandonment when switching to Flashcards.
- Added a reciprocal Flashcards browser regression: start Flashcards, switch to EducationTile, verify the Flashcards session and local timer are abandoned, then switch back and verify EducationTile is abandoned without charging either game.
- The workflow concurrency setting is now `cancel-in-progress: false` so subsequent branch pushes do not cancel the longer frontend regression run. It also runs syntax checks for games.js, flashcards.js and mock-testing.js.
- The current test inventory includes seven Games hub/browser scenarios and 41 existing Flashcards browser scenarios (including the new reciprocal switching test). The latest edited JavaScript and test sources passed an isolated syntax-parse check, but this does not replace a full CI run.

### Verification status and boundaries
- The earlier CI run 46601746425 passed the initial syntax/static checks and signed-out Games hub smoke test; it did not exercise the full newly expanded gameplay suite.
- Expanded runs 46605332814 and 46607460547 were cancelled before the full workflow completed. They are not evidence of a complete regression pass. The latest branch commits include the new test cases, but a complete successful CI result has not yet been confirmed.
- The staging database remains at 120 migration entries, latest 20261201082220. This follow-up added no Supabase migrations and changed no staging data.
- The real approved EducationTile question bank remains empty (zero rows). No real learner content or answer keys were seeded.
- Production remains at 122 migrations, latest 20261129112340. No Production database, Production data, main branch, Cloudflare Pages project or deployment was modified.
- No staging preview was created.

### Remaining Phase 3 exit work
- Obtain one complete successful CI run covering the Games browser suite, U3.2 lifecycle regression and the existing Flashcards regression; fix any failures rather than treating cancelled runs as passes.
- Verify browser-level Flashcards/EducationTile switching and reciprocal one-active-game behaviour, including pending replacement/timer lifecycle.
- Complete browser checks for Dashboard EducationTile review, Flashcards review, account switching, sign-out, Delete Learning History and account deletion.
- Complete desktop and mobile choreography, panel overflow, keyboard navigation, focus return, live announcements, reduced-motion and screen-reader checks.
- Validate authenticated staging JWT/API behaviour with a synthetic account and temporary test content if a safe staging sign-in path is available. Keep all fixtures synthetic and remove them after testing. The current connector does not provide a dedicated Auth-user/token administration action, so do not claim this validation has been completed.
- Keep EducationTile start disabled for every language pair/difficulty until the real approved question bank satisfies the owner-approved content gate. Phase 4 content authoring/review remains a separate phase.

**Latest frontend branch commit recorded in this checkpoint:** `4fa4bf09802c260ac109d8d0584bf36db07afd04`.

**Authorization boundary:** Phase 3 implementation is approved. This does not authorize a staging preview, Production migration, main merge or deployment. Obtain separate approval before any of those release actions.


## 21. Phase 3 completion — frontend runtime and automated regression (2026-12-01)

**Status: COMPLETE — implementation and automated regression.** This closes Phase 3 code work. It does not authorize a staging preview, Production migration, merge or deployment.

### Final implementation state

- Games hub and EducationTile remain on-demand modules within the existing U3.2 feature-loader/page-lifecycle architecture.
- Flashcards remains a separate activity within Games and the legacy `#flashcards` route remains compatible.
- EducationTile client uses only the authenticated RPC contract. Opaque attempt tokens and typed answers are submitted; correctness, question resolution, no-repeat, terminal state and allowance settlement remain server-authoritative.
- The 3 × 3 board, Q/T/L/B inputs, server-side R resolution, answer feedback, correct/incorrect tile states, per-tile five-second replacement wait, session resume, explicit uncharged abandonment, terminal result/review, Recent Games and Dashboard Daily History integration are implemented.
- Corrected the replacement wait so each correct tile has its own pending replacement timer. A correct tile waiting for replacement no longer disables the other eight available tiles. Pending replacement keys are cleared when a session is reset, abandoned or account state is cleared.
- Updated the Games runtime asset query to `games.js?v=3.3.0-p5` so browsers do not retain the previous runtime after the replacement fix.
- Flashcards/EducationTile switching abandons the previous active session without charging the shared Games allowance and clears the corresponding client timer/state.
- Desktop/mobile layout, board-preserving panel transitions, bounded question-panel overflow, reduced-motion handling, keyboard focus management, dialog focus containment and polite round/mistake announcements are included.
- Games, Dashboard history/review and allowance UI strings are present in English, Simplified Chinese and Malay. The EducationTile readiness gate is refreshed when the course or translation preference changes.

### Final CI evidence

Latest branch head: `502138ddaa49cab18e5835584cdac817297b9f80`.

Latest complete workflow: [GitHub Actions run 46628187789](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46628187789) — **PASS**.

| Validation | Result |
|---|---:|
| Node static/runtime contract tests | 19 passed, 0 failed |
| EducationTile/Games Playwright browser scenarios | 7 passed |
| U3.2 feature lifecycle browser regression | 15 passed |
| Existing Flashcards browser regression | 41 passed |
| Runtime syntax checks (`games.js`, `flashcards.js`, `mock-testing.js`) | Passed |
| Inline application script syntax validation | Passed |

The seven Games browser scenarios include lazy loading and signed-out gating, readiness gating/account-scoped Recent Games, Q/T/L/B/R interaction, five-second replacement timing, simulated victory/allowance settlement, abandonment-dialog keyboard behaviour, desktop board movement, mobile board geometry and account switching/session resume. The 41-case Flashcards regression includes the new reciprocal Flashcards/EducationTile switching test. The 15-case lifecycle suite passed unchanged.

### Failures found and corrected

- An earlier Games browser run exposed that a single global replacement-pending flag disabled every tile while one correct tile waited. Replaced it with a per-session/per-position Set so other available tiles remain playable during the five-second wait.
- The subsequent static test run exposed stale test expectations for the new Games asset version and replacement-state Set. Updated the loader cache version and static assertions; the latest full workflow then passed.
- Earlier cancelled/failed CI runs are retained as historical evidence and are not counted as passes. Only run 46628187789 is the final complete result.

### Environment, security and release boundary

- Staging migration ledger: 120 entries, latest `20261201082220` (`u33_phase3_games_overview_educationtile_readiness`).
- Production migration ledger: 122 entries, latest `20261129112340`; unchanged.
- The three already-applied Phase 3 staging migrations remain the history-deletion extension and Games readiness/overview additions. No additional migration was applied during final QA.
- No synthetic user, question, session or exposure fixture was added by the final browser workflow; its frontend gameplay paths use the test mock adapter.
- The real approved EducationTile question bank remains empty. The backend readiness gate requires at least 30 approved questions per Q/T/L/B type for each selected course/translation pair and selected difficulty. Do not seed unreviewed content or bypass this gate.
- Authenticated browser gameplay with a real staging JWT/PostgREST session was not performed. The current connected Supabase tools do not provide a safe Auth-user/token administration path, and a staging preview is not authorized. Do not claim this validation passed. Carry it into Phase 5 after a safe synthetic sign-in route and the preview approval are available.
- Manual screen-reader/device acceptance remains a Phase 5 release-validation task; automated keyboard, focus and reduced-motion checks passed.
- No main-branch write was made during Phase 3 closeout. Current `main` HEAD is `110a13c35a3a9e5d3ba55ed5db2dd57176a8384b`, a test-only commit adding `tests/browser/u3-3-games-hub.spec.js` on top of `3ca8fa0e7d9a6b2dd27d7fc64c002aa990ce59ed`; it contains no U3.3 application runtime change. The confirmed deployed Pages application remains U3.2.1 commit `ec494254927e9e38b67e8981d8717364b6ec2e13`. Production Supabase/data, Cloudflare Pages configuration and deployment remain untouched. No staging preview was created.

### Phase 3 exit and next phase

Phase 3 frontend implementation and automated regression are closed. Phase 4 is the separate reviewed-content phase: create and approve the per-course Q/T/L/B pools, meeting the owner-approved minimum of 30 per type per course and the overall 80% original / 20% reused target. Phase 5 must complete real staging-authenticated API/gameplay validation, manual accessibility acceptance and full cross-feature release regression before any release approval is requested.

**Recovery point:** `u3.3-phase-3-frontend` at `502138ddaa49cab18e5835584cdac817297b9f80`. No PR merge, Production migration, main update or deployment is authorized by this Phase 3 closeout.


## 22. Phase 4 — content pipeline foundation and source inventory (2026-12-01)

**Status: IN PROGRESS.** This checkpoint records tooling and a read-only source inventory. It is not content approval, a database import or a release.

### Phase 4 scope reminder

- Six directional learning/support-language pairs: English→Chinese, English→Malay, Chinese→English, Chinese→Malay, Malay→English and Malay→Chinese.
- Each pair must have at least 30 unique approved questions in each of Q/T/L/B: 120 per pair, 720 total minimum.
- Each pair targets 96 EducationTile-original items and 24 reviewed reuse items (80/20). Reused items retain their source question/lesson identity and revision. Original means genuinely authored for EducationTile, not lightly reworded from Lessons/Quiz.
- Every question is tagged with language pair, answer language, type, difficulty, provenance, revision, topic, review status and type-specific answer metadata.
- R remains a server-side resolver, not a fifth bank.

### Source inventory audit

Read-only Production query of `private.quiz_question_bank` approved rows returned:

| Learning → support | Knowledge (Q candidates) | Fill blank (B candidates) | Other Quiz types |
|---|---:|---:|---|
| English → Chinese | 114 | 63 | 70 Chinese-translation; 15 word-definition |
| English → Malay | 0 | 63 | None |
| Chinese → English | 128 | 63 | 17 Chinese-translation |
| Chinese → Malay | 0 | 63 | None |
| Malay → English | 120 | 63 | None |
| Malay → Chinese | 120 | 63 | None |

These are raw approved Quiz counts, not EducationTile-ready reuse counts. Every candidate still requires question-level prompt/answer/difficulty/language review. Existing Quiz items do not provide direct T or L question banks; T/L must be newly authored. For the two pairs without approved knowledge rows, Q reuse can only be considered from same-learning-language Quiz sources with a separately authored support-language rendering, and only after the source item itself is validated. Do not assume the raw counts satisfy the 20% reuse allocation.

A read-only check of the staging EducationTile bank returned **0 total / 0 approved / 0 draft rows**. Production has no EducationTile question-bank table; the Phase 2 EducationTile schema exists only in staging. No SQL write, migration, import or seed was performed.

### Tooling added on the Phase 4 feature branch

Branch: `u3.3-phase-4-content-pipeline`, created from Phase 3 recovery commit `502138ddaa49cab18e5835584cdac817297b9f80`.

- `content/educationtile/README.md`: draft-only authoring rules, six-pair inventory, Q/T/L/B type contracts, source-mix requirements, quality safeguards and review workflow.
- `content/educationtile/content-pack.schema.json`: JSON Schema for the versioned draft pack envelope and question records.
- `scripts/educationtile/validate-content.mjs`: structural validator for IDs, language pairs, types, difficulty, provenance, source identity, review state, answer shape, duplicate prompts, 30-per-type minimum and 80/20 source mix.
- `scripts/educationtile/report-inventory.mjs`: consolidated per-pack counts and source-mix report.
- `tests/educationtile-content-validator.test.mjs`: Node built-in tests for valid 120-item inventory, missing type minimum, broken source mix, malformed Q options and false approval state.
- `.github/workflows/educationtile-content-validation.yml`: focused GitHub Actions validation workflow.

The first CI run (46631011303) correctly failed because the synthetic test fixture accidentally represented 70% original / 30% reused instead of 80/20. The fixture was corrected to four reused Q and four reused B items per difficulty (24 reused / 96 original overall). The follow-up run [46631395087](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46631395087) passed all five validator tests and the inventory-report step. The report correctly states that no EducationTile draft packs exist yet. No content is approved, no bank readiness gate is satisfied, and no staging/Production content import is authorized.

### Phase 4 continuation — first complete draft pack (2026-12-01)

The first full-size pack has now been authored at `content/educationtile/en-zh.draft.json` on `u3.3-phase-4-content-pipeline`.

- 120 total questions: Q 30, T 30, L 30, B 30.
- 96 EducationTile-original questions and 24 Quiz-reuse candidates (12 Q and 12 B), exactly 80/20.
- Reused Quiz candidates retain exact source question IDs and revisions verified against the read-only Production bank. All rows remain `review.status=pending`.
- Difficulty coverage is balanced across Beginner, Intermediate and Advanced for every type.
- Focused Actions run [46633411655](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46633411655) passed all five validator tests. The inventory report independently confirmed `en→zh`, 120 total, 30 of each type, 96 original / 24 reused, 80% original and `ready_minimum=true`.
- This is structural readiness only. It does not establish linguistic/pedagogical approval; the pack remains draft-only and is not imported into staging or exposed to users.

### Phase 4 continuation — three full-size draft packs (2026-12-01)

The feature branch now contains three complete 120-question draft packs:

| Pack | Q | T | L | B | Total | Original | Quiz reuse |
|---|---:|---:|---:|---:|---:|---:|---:|
| English→Chinese | 30 | 30 | 30 | 30 | 120 | 96 | 24 |
| Chinese→English | 30 | 30 | 30 | 30 | 120 | 96 | 24 |
| Malay→English | 30 | 30 | 30 | 30 | 120 | 96 | 24 |
| **Total** | **90** | **90** | **90** | **90** | **360** | **288** | **72** |

- Files: `content/educationtile/en-zh.draft.json`, `zh-en.draft.json` and `ms-en.draft.json`.
- Every pack meets the structural 30-per-type minimum and exact 80/20 source split. All reused rows preserve approved Quiz source IDs and revisions.
- Each type has 10 Beginner, 10 Intermediate and 10 Advanced items, balanced across the pack.
- Every question remains pending review. The packs are draft-only; no staging import or runtime activation has occurred.
- Added Chinese script-aware L authoring: Chinese L questions remove Simplified Chinese Han characters and accept Han-character answers, rather than incorrectly testing alphabetic spelling or pinyin.
- Quality review identified that distinct English answer options sometimes collapsed to identical Chinese/Malay support translations. Those translations were clarified, and the validator now rejects duplicate support-language option strings for Q questions.
- CI run [46635029016](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46635029016) passed the six validator tests and the inventory-report step. The report confirmed all three packs at 120 / 30 per type / 96 original / 24 reused / 80% original.

This is structural readiness only. It does not establish linguistic/pedagogical approval or authorize staging import.

### Cross-pack audit and editorial corrections

- Added `scripts/educationtile/audit-cross-pack.mjs` and included it in the focused Actions workflow. It reports expected directional pairs, missing packs, per-pack type/difficulty coverage, source mix and any reused source identities shared across language pairs.
- The current audit reports 3/6 packs present, 360 draft questions, three structural-ready pairs and no reused source identities shared across the current pairs. Missing pairs are en→ms, zh→ms and ms→zh.
- Corrected an ambiguous English future-conditional item by adding “tomorrow”; narrowed a passive-voice True/False statement to the standard be-passive construction; corrected a Chinese missing-character pattern; clarified a Malay formal-pronoun multiple-choice item; fixed metadata and prompt-marker issues exposed by running the validator against every committed pack.
- Added language-aware answer-leak detection for L/B prompts (whole-token matching for alphabetic languages and exact character matching for Chinese). The workflow now validates every committed `.draft.json` pack, not only synthetic fixtures.
- Difficulty distribution is now enforced at 10 Beginner / 10 Intermediate / 10 Advanced per type. Existing packs were rebalanced to meet this rule.
- Latest Actions run [46637132042](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46637132042) passed all eight validator tests, validated all three committed draft packs, and completed the per-pack inventory and cross-pack audit after the authoring README was updated with the new checks.


### Validator hardening continuation (2026-12-01)\n\n- Added answer-language consistency and Unicode-normalized accepted-answer uniqueness checks, with regression tests and authoring README updates. These latest changes are committed but a fresh CI result has not yet been confirmed.\n- This is tooling progress only; the remaining en→ms, zh→ms and ms→zh packs are still outstanding.\n\n### Next Phase 4 work

1. Produce the remaining three directional packs: English→Malay, Chinese→Malay and Malay→Chinese, preserving independent learning-language content and separately authored support-language renderings.
2. Complete a question-by-question language, answer, distractor and teaching-value review for all six packs.
3. Run cross-pack duplicate and source-exposure analysis; keep reused source material at the approved 20% share.
4. Report all six pairs by type, difficulty and provenance. Only after review should a separate explicit approval be requested for staging import. Keep Production untouched.

### Next Phase 4 work

1. Author independent original Q/T/L/B content for Chinese and Malaysian Standard Malay, and prepare the second support-language pack for each learning course.
2. Select and map the 20% reuse items from approved Quiz/Lessons with exact provenance; inspect all items rather than treating aggregate counts as approval.
3. Complete linguistic, pedagogical, answer/distractor and cross-feature repetition review, then report per-pair/type/difficulty counts and 80/20 ratio.
4. Only after the full inventory passes review should a separate explicit approval be requested for staging import. Keep Production untouched.

**Recovery point:** `u3.3-phase-4-content-pipeline` at `2568cae93fa07895fc7307cacacadfdb3d74bd60`. Phase 4 remains in progress; no Phase 4 exit or Phase 5 start is claimed.

## 26. Staging-preview readiness preflight (2026-12-01)

**Status: NOT READY for playable staging preview.** Phase 3 implementation is complete; Phase 4 authoring has produced all 720 structurally validated draft questions across six directional pairs. All rows remain pending human review.

- Latest successful content CI: [46644841084](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46644841084). All six packs meet 30 Q/T/L/B each, 10 per difficulty per type, and 80/20 original/reused. Independent audit found unique question IDs and reused source identities, with no duplicate normalized prompts or malformed Q/T shapes.
- Staging bank remains empty (0 rows). All private EducationTile tables have RLS enabled. No staging write or migration was made during the preflight.
- A staging schema mismatch must be fixed before importing: draft packs retain source_revision for every reused source, but private.educationtile_question_bank has no source_revision column. The pack's topic metadata also needs deterministic mapping to the DB's topic_id. Do not discard provenance.
- Do not import pending questions as approved or bypass the frontend readiness gate. Human review and explicit approval remain mandatory.
- Real authenticated staging JWT/API gameplay and manual assistive-technology acceptance remain Phase 5 validation. The automated Phase 3 mock-browser suite does not replace these checks.
- No preview, Production change, main merge/write or deployment occurred.

Exact audit, security observations and next steps: docs/conversation-archive/2026-12-01-u3-3-staging-preview-readiness-preflight.md.


## 27. Phase 4 staging preview deployed (2026-12-01)

**Phase 4 authoring is complete and a playable staging preview is deployed. Human linguistic review is now an owner review activity inside the preview, not a prerequisite to creating it.**

- All 720 questions are loaded in the isolated staging project across six directional pairs (120 per pair). All remain `status='preview'`, `review_status='pending'`, with `approved_at IS NULL`; none are production-approved.
- The runtime accepts preview rows through the authenticated start/present/submit/overview RPCs. The Games UI clearly labels preview content, shows the selected pair's draft inventory count and displays question IDs for feedback.
- Draft answer-key JSON and manual staging SQL seed are removed from Pages preview artifacts by `build.sh`; non-main Pages branches are pinned to staging.
- Cloudflare Pages branch preview is deployed: [U3.3 Phase 4 staging preview](https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev). Draft PR [#29](https://github.com/WhiteWingCat/swiftdictionary/pull/29) remains unmerged.
- No Production DB, `main` or production deployment changes. Full automated Phase 3/4 frontend regression passed (run `46656722173`); real authenticated staging gameplay and owner review remain outstanding.

Owner review should now be performed in the preview, using visible question IDs to report individual content issues. Phase 4 must not be marked fully complete or content promoted until feedback and explicit approval are recorded.

## 27. Staging preview deployed — 2026-12-01

**Ready for owner-led human linguistic/pedagogical review.** Human review is intended to happen in the staging preview; it does not block providing the preview. All 720 questions remain pending and unapproved.

- Draft PR: [#29](https://github.com/WhiteWingCat/swiftdictionary/pull/29), head `eabf2602415a9e2ddf12fa51673e49814467bd90`, not merged.
- Branch preview: https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev ; immutable deployment: https://fff0eb9a.swiftdictionary.pages.dev.
- Cloudflare Pages deployment succeeded. Full frontend regression passed in [run 46656722173](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46656722173); content validation passed in [run 46645132124](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46645132124).
- Staging contains 720 preview/pending rows, zero approved. All six pairs have 30 each of Q/T/L/B and 10 per difficulty/type. Source revision provenance and deterministic topic IDs are intact.
- `build.sh` pins non-main Pages builds to staging, validates production configuration separately, and prunes `ops/` plus `content/educationtile/` so draft answer keys and seed SQL are not public assets.
- Games UI labels the content as pending-review staging preview and displays question IDs. No content is auto-approved.
- No production DB, `main`, production deployment or Workers deployment changes.

Owner validation now proceeds in the deployed preview; retain PR #29 as draft until review and release authorization. Full checklist: docs/conversation-archive/2026-12-01-u3-3-staging-preview-ready.md.


## 28. Phase 4 QA findings — 2026-12-01

**QA outcome: one confirmed runtime defect; owner review should wait until its fix and regression pass.**

- Active-session restore omits the nested question's `question_id` and explanation fields. A preview question resumed after refresh loses its preview feedback ID and its post-answer explanation. Fix the private restore RPC payload and add a test covering refresh/resume in pending-review preview mode.
- Staging data integrity checks passed for all 720 rows, six directional pairs, Q/T/L/B and difficulty coverage, unique IDs/prompts, type-specific answer payloads, complete translations/explanations/topic metadata and source revision provenance.
- Public RPC permissions were checked: anon cannot execute EducationTile RPCs; authenticated users can. Private implementations use SECURITY DEFINER with empty search_path.
- CI run 46656722173 passed, including 19 static/runtime-contract tests and existing browser suites. The Games browser smoke focuses on the hub and the workflow uses a local mock backend; it does not prove live authenticated gameplay against deployed staging. Direct live browser interaction was unavailable during this QA session. Owner review and real authenticated staging gameplay remain required.
- No staging rows were changed and Production/main were untouched. Keep PR #29 draft.

See `docs/conversation-archive/2026-12-01-u3-3-phase4-qa-findings.md`.


## 29. Restore metadata defect fixed — 2026-12-01

The active-game restore RPC now returns `question_id`, `explanation_learning` and `explanation_translation` for an open question, preserving the preview feedback reference and explanation after refresh. Correct-answer keys remain private and are not added to the payload.

- Staging-only migration: `20261201135025_u33_phase4_restore_preview_feedback_metadata.sql`; ledger version/name verified on `ivatvkfrtifgfheeaelj`.
- Transactional authenticated RPC integration test extended to assert restoration metadata and absence of answer keys. Full test suite executed against staging and passed; all fixture data rolled back.
- Post-fix staging bank remains 720 preview/pending, zero approved. Internal private implementation remains inaccessible to anon/authenticated; authenticated access remains through the public RPC wrapper.
- No production changes. PR #29 remains draft. Confirm a fresh Pages branch deployment and live browser refresh/resume before treating the fix as visually verified.

Detailed archive: `docs/conversation-archive/2026-12-01-u3-3-phase4-restore-metadata-fix.md`.


**Deployment follow-up:** Cloudflare Pages successfully deployed feature head `0d76531cb0a4069aa9b6374ac5c61340903218ae`. Immutable preview: https://f5100a55.swiftdictionary.pages.dev; branch preview: https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev. Owner should now verify refresh/resume in the deployed preview; no direct authenticated browser QA was performed by this tool session.


## Phase 4 staging hotfix — 2026-12-02

The owner encountered `permission denied for function get_my_active_educationtile_game_impl` on entering the staging Games section. The active-game public RPC is SECURITY INVOKER; revoking EXECUTE on its private implementation from `authenticated` prevented the wrapper from invoking it. Corrected staging grant via migration `20261202011906_u33_phase4_fix_active_game_wrapper_execute_grant`: EXECUTE is granted to `authenticated` only, with anon/PUBLIC still revoked. The implementation remains SECURITY DEFINER with empty search_path and checks `auth.uid()`; private schema is not Data API exposed. Authenticated-role wrapper smoke test passed (null for no active session). Matching migration is committed to the Phase 4 feature branch. Awaiting owner confirmation that refreshing the preview now opens Games; Production and main remain untouched.


## 2026-12-02 — Staging preview playable access

Owner reported the Games hub still showed the language-pair preparation message. The question bank was present and complete, but overview metadata marked it preview-only/pending, which gated the staging UI despite game RPCs accepting preview rows. Applied staging-only migration `20261202013906_u33_phase4_enable_staging_preview_playability` to expose the complete preview bank as playable to the staging UI while preserving completeness checks. All question rows remain `status='preview'` and `review_status='pending'`; no content approval was performed. Matching migration committed to the Phase 4 branch. Awaiting owner confirmation after hard refresh; no production changes.


## 28. Owner's second Games hub and EducationTile feedback pass — 2026-12-02

The owner tested the latest staging preview and reported that animation still appeared absent, L questions used multiple letter inputs, Flashcards/EducationTile layout did not match the requested vertical stack, Recent Games placement and styling were wrong, Flashcards expanded inline, help illustrations were inert, and the difficulty prompt needed a larger arrow-controlled centered interaction.

### Animation diagnosis and cache correction
Frontend animation execution is independent of whether the selected Supabase project is staging or Production. The previous feature-loader URL had remained unchanged after Games runtime edits, allowing a browser to reuse a stale `games.js`. The runtime and loader cache revisions have been synchronized to `3.3.0-p23` and `3.2.1-p20`, respectively, with the application shell, Pages build script and cache assertions updated. Explicit Web Animations API calls now animate the tile set and question panel. Desktop motion remains horizontal; mobile motion is vertical. Reduced-motion settings receive a brief opacity-only transition.

### Implemented UI changes
- Flashcards and EducationTile now use a vertical full-width stack; Recent Games is below both.
- Flashcards opens in a modal, not an expanding inline card. Supported recall modes, duration controls and Weak Memory remain accessible. Redundant banner/title/heading content is hidden and modal buttons match the dark-purple/pink design.
- Both game illustrations are keyboard-accessible help buttons with matching How to play prompts.
- Difficulty selection is a larger centered carousel with previous/next arrows; selecting the displayed difficulty starts the game. Headings/descriptions and Cancel are centered, with additional spacing before Cancel.
- L questions use one text field for the missing letters in order. Server-authoritative answer evaluation is unchanged.
- Short four-option Q questions use a two-row/two-column grid, with Submit spanning the full width. Longer options keep the one-column layout.
- Recent Games rows use ten pink-to-dark-purple gradient steps, repeated for each subsequent group of ten.
- Daily allowance is a non-interactive visual display with dark-purple fill and pink outline.

### Deployment, testing and remaining gates
- Cloudflare Pages deployed application commit `632ba85b9b98a2b77c5739d7bd67a5722730dd17`; branch preview: https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev/.
- Latest branch head at this checkpoint: `632ba85b9b98a2b77c5739d7bd67a5722730dd17`; PR #29 remains draft/open.
- Updated browser/runtime tests cover the new layout, modal, help dialogs, difficulty navigation, single-field L input, compact Q options and active transitions. A fresh green CI result for the current head has not been obtained; do not treat tests as passed.
- No new Supabase migration/data write was needed. All 1,080 staging questions remain pending human review. Production and `main` are untouched.
- Next: obtain green regression evidence, then owner hard-refresh and verify the deployed preview on desktop/mobile; continue human content review and accessibility validation before any release gate.

Archive: `docs/conversation-archive/2026-12-02-u3-3-second-games-hub-feedback-pass.md`.


### Flashcards modal prompt styling follow-up

The Flashcards setup/review/result overlay root is shared under `document.body`, outside the Games modal. A final UI review identified that styling only modal descendants would not reach those prompts and could leave their z-index below the Games modal. The runtime now toggles a modal-active body class, raises the shared overlay above the Games modal and applies matching dark-purple/pink panel and button styles to setup, review and result prompts.

- Runtime/loader cache: `3.3.0-p26` / `3.2.1-p24`.
- Cloudflare Pages deployed commit: `632ba85b9b98a2b77c5739d7bd67a5722730dd17`.
- Branch preview: https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev/.
- Immutable preview: https://4f2f0a39.swiftdictionary.pages.dev.
- Current PR head: `632ba85b9b98a2b77c5739d7bd67a5722730dd17`.
- Fresh green browser/runtime CI is still outstanding.


### Third Games hub feedback pass — 2026-12-02

Implemented the next twelve owner-requested refinements on the U3.3 feature branch: Q/T selected-state feedback, compact Q options, complete-word L input, explicit staggered board/tile entrance and exit, correct pop/incorrect shake/replacement pop, vertical game cards with inline icon/title headings, darker ten-step Recent Games gradient, course + translation metadata, Lessons/Quiz-aligned Games typography, title/description restoration in Flashcards setup and Weak Memory prompts, purple/pink Weak Memory detail/Dashboard styling, and Flashcards gameplay handoff from the picker prompt to a dedicated page.

Dashboard Analytics now has EducationTile-specific totals, accuracy, win rate and course-pair breakdown. It is explicitly a performance summary over the latest 50 completed Games sessions; Daily History remains chronological. Migration `20261202091812_u33_games_recent_language_metadata` is applied to staging project `ivatvkfrtifgfheeaelj` only and extends the completed Games history with course/translation codes. No Production data or schema was touched.

- Games runtime / Flashcards runtime / feature-loader: `3.3.0-p27` / `3.2.1-p8` / `3.2.1-p25`.
- Current branch head: `bad68b05ea428940e63d885ff980de71d4388d29`.
- Branch preview: https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev/.
- PR #29 remains draft/open; no merge or Production deployment.
- Browser tests were updated after an initial run surfaced four outdated/incorrect expectations. The latest full browser run is pending; do not call the pass complete until it is green and the owner verifies the current Pages preview.
- All 1,080 EducationTile preview questions remain pending human review.

Archive: `docs/conversation-archive/2026-12-02-u3-3-third-games-hub-feedback-pass.md`.


### Latest owner-feedback correction pass — 2026-12-02

The latest staging review identified remaining interaction and presentation gaps. Corrected them as follows:

- **Q/T selection:** The later high-specificity Games button skin was overriding the selected-state background and border. Added a final ID-scoped selected-state rule so Q/T selections remain visibly pink/purple after focus moves.
- **Tile motion:** Replaced class-only reliance with direct Web Animations API motion on the board frame and each of the nine tiles. The nine tiles enter with a staggered sequence; green correct tiles pop, red incorrect tiles shake, and a newly replaced tile pops. Reduced-motion users still receive a short opacity/scale response rather than no visible response.
- **L answers:** Confirmed the staging question bank stores complete-word accepted answers. The single L input submits the complete trimmed word; browser coverage now tests a full-word correct response.
- **Dashboard Analytics:** EducationTile metrics remain separate from the chronological Daily History panel and the copy now explicitly explains that distinction. Browser coverage checks completed games, successful rounds, mistakes, accuracy, win rate and course pairs.
- **Recent Games:** The gradient is darker and less saturated; each row shows both Course and Translation.
- **Flashcards:** Mode-picker and setup prompts retain visible localized titles/descriptions. Review Weak Memory has a visible localized title/description; its detail panel, tabs/list controls and Dashboard entry use the dark-purple/pink theme. Starting a challenge moves gameplay to a dedicated Flashcards page, with a Back to Games control and matching in-game styling.
- **Typography:** Games hero/banner title and description sizing now matches the Lessons banner scale; card headings and supporting text use the same hierarchy.

Runtime caches: Games `3.3.0-p33`, Flashcards `3.2.1-p11`, feature-loader `3.2.1-p33`, Daily Learning stylesheet `3.1.0-p4`.

Cloudflare Pages successfully deployed commit `b005444b9168aee56df838e89c82c7414d492930`. Branch preview: https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev/; immutable preview: https://840d3820.swiftdictionary.pages.dev. The latest Playwright workflow run for the corrected browser expectations is still pending/in progress. The prior run had two test-only failures: the test expected the phrase “complete word” while the UI said “entire word”, and it expected English-only Flashcards headings while the test session's active course was Chinese. The tests have been updated to match the UI's full-word wording and accept the localized Flashcards labels. Do not claim green until the latest run completes.

No new database migration was required for this correction pass. The course/translation metadata migration remains applied to staging project `ivatvkfrtifgfheeaelj` only. No Production data/schema, `main` merge or Production deployment was touched.


## U3.3 fifth Flashcards/Games feedback pass — 2026-12-02

The owner supplied nine additional staging feedback points covering Flashcards return navigation, redundant dark prompt/game surfaces, Weak Memory descriptions, the missing "Time's Up!" overlay, round transitions, completed-session allowance/history refresh, How to Play width, themed scrolling and session-loading prompts. Implementation is underway on `u3.3-phase-4-content-pipeline`, PR #29 remains draft/open.

Root causes confirmed: Leave Game only abandoned the Flashcards session without leaving its modal; the Time's Up overlay was written into a hidden overlay root after setup closed; and completed-game refresh events were ignored while Games was displaying Flashcards. The latest code changes address those causes. Games now owns the return-to-hub action, refreshes allowance and Recent Games after the Flashcards dialog closes, and uses a shared loading overlay for both game types. Flashcards/How-to-Play styling and scrollbar treatment have also been adjusted.

Latest code cache revisions: Flashcards `3.2.1-p16`, Games `3.3.0-p42`, feature loader `3.2.1-p42`; Games style guard `games-styles-p31`. Latest known branch head when this record was updated: `0e8bdb67f66514c71678642206e2d828f96f7da9` (subsequent commits may exist; check branch head before continuing).

Verification is not complete. Syntax checks passed in recent runs, but the runtime suite previously failed on stale cache-version assertions and routing checks previously failed because the Cloudflare build script rewrote the feature-loader cache tag. Those expectations/build rewrites have since been corrected; re-check the newest workflow run. The latest Cloudflare deployment and manual authenticated gameplay are not yet verified. Do not provide a staging preview until latest deployment and required regression checks pass.

No `main` merge, Production Pages deployment, Production Supabase operation or database migration. See `docs/conversation-archive/2026-12-02-u3-3-fifth-flashcards-games-feedback-pass.md`.


### Fifth feedback pass verification checkpoint — 2026-12-02

The Flashcards/Games feedback pass now includes the Weak Memory English-index lookup hardening. Cache revisions are Flashcards `3.2.1-p17`, Games `3.3.0-p42`, feature loader `3.2.1-p43`; Games style guard `games-styles-p31`. Cloudflare Pages successfully deployed commit `267253a367880c966dcc77e9f1bde6714806ea36` to https://d5b3bc71.swiftdictionary.pages.dev/ (branch alias https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev/). Syntax, routing/artifact and Games integration checks passed. Playwright browser regression is still pending on workflow #46884680148; previous runs exposed timing-sensitive EducationTile geometry/animated-border test assertions, now adjusted. Do not mark the complete browser suite as passed until the latest run completes. The obsolete Workers Builds check is separate from the active Pages deployment. Production and `main` remain untouched. See the fifth feedback archive for detailed changes.


### Regression resume and full automated validation — 2026-12-03

The latest feature-branch head `ab39dc94e9ebe2bdc0e81260ed1c08dd66b49aae` passed workflow [47051805182](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47051805182): syntax checks, Cloudflare Pages routing/artifact pruning, Games integration contracts, Games hub browser tests (9/9), U3.2 lifecycle regression (15/15), and existing Flashcards browser regression (40/40). The Flashcards return action now calls `SwiftDictionaryGames.returnToGames()` so the hub reloads shared Games allowance and Recent Games after a completed session.

Final runtime cache references: Flashcards `3.2.1-p20`, Games `3.3.0-p52`, feature loader `3.2.1-p52`. The stable branch preview alias is https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev/. The CI workflow does not report a Cloudflare Pages deployment SHA, so owner hard-refresh is still required to confirm the served branch preview. Manual authenticated staging gameplay, accessibility acceptance and human review of pending EducationTile questions remain outstanding. No main merge, Production operation or staging migration was performed during this regression continuation.

Archive: `docs/conversation-archive/2026-12-03-u3-3-regression-resume-and-flashcards-return-refresh.md`.


### Four follow-up feedback items — 2026-12-03

The next staging feedback pass is being handled on `u3.3-phase-4-content-pipeline`, PR #29. The EducationTile question panel now uses document scrolling instead of an internal scroll container; question re-renders preserve the website scroll coordinates. Games hub loads are latest-request-wins, starts are blocked during preference refresh, and a course revision guard prevents a session started under stale preferences from being left active. Open difficulty prompts are dismissed when the selected course refreshes.

Staging Malay content audit found 30 Daily Application rows whose catalogue topic mappings lagged the final runtime package. Applied the existing staging metadata correction and corrected the staging-only adaptive Daily Revision approval regex to accept case-sensitive uppercase topic IDs. Approval predicate verification: Malay Daily Topics 60/60, Daily Applications 60/60, Daily Revision candidates 60/60.

New regression contracts and a Playwright document-scroll/viewport-retention test were added. Workflow [47078567527](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47078567527) passed syntax, Pages routing/artifact and Games integration checks; browser suites were pending at this checkpoint. A complete regression pass and new staging-preview handoff are still gated on all three browser suites passing and exact-commit Pages deployment verification. No production changes or main merge.


### Final follow-up regression pass — 2026-12-03

The four follow-up feedback items are fixed on final feature head `2f18c9830c57d03e5886a62d8743792adf18c86b`. Workflow [47080263523](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47080263523) passed all checks: 44/44 Games runtime unit tests, Games hub browser 13/13, U3.2 lifecycle 15/15, Flashcards 43/43 (71 browser tests total). The Games browser suite verifies long-question document scrolling, page position retention after selecting/submitting answers, and rapid course switching followed by EducationTile startup.

Final browser fixes included overriding older high-specificity CSS that still forced fixed question height/internal scrolling, and preserving an open difficulty dialog through delayed course-preference refreshes while disabling start controls until the newest refresh completes. Staging Malay approval is 60/60 Daily Topics, 60/60 Daily Applications and 60/60 Daily Revision candidates. Cloudflare Pages deployed the exact tested commit: https://dc53fe0c.swiftdictionary.pages.dev/ . PR #29 remains draft/open; no production operation or main merge. Manual authenticated staging gameplay and owner acceptance remain before merge.


### Final polish — fixed Recall interval and animation audit — 2026-12-03

Final feature head: `96b253fcf59f12bf671ab09d5f40164f50a8d586`. Workflow [47089458562](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47089458562) passed: 46/46 runtime unit tests and 71/71 browser tests (Games hub 13, U3.2 lifecycle 15, Flashcards 43). All static syntax, Pages routing/artifact and Games integration checks passed.

Flash Recall now uses a shared fixed 2,000 ms interval across every course and recall mode: 1,300 ms feedback plus 240 ms entrance and 460 ms exit. Next is disabled during the interval. Reduced-motion remains opacity-only. The missing transition delay helper was added after regression caught the feedback phase failing to advance. Intro copy and cache revisions were updated.

Animation checks cover Dictionary filters, Lessons/Daily Learning drawer, Quiz home/screen, Dashboard tabs, EducationTile/Games and Flashcards. Quiz home animation now reliably plays whenever that view is shown. The owner has already tested staging; no new preview was generated.

PR #29 remains draft/open and unmerged. No production changes. It currently reports `mergeable_state=dirty` because the feature branch is five commits behind `main`, with overlapping changes in `tests/browser/u3-3-games-hub.spec.js` and `ops/staging/educationtile-preview-seed.sql`. Keep it draft and defer branch synchronization/final merge preparation until explicit owner approval. See `docs/conversation-archive/2026-12-03-u3-3-final-polish-two-second-recall-and-animation-audit.md`.


## Final polish and merge preparation — 2026-12-03

Final tested code tree: `908114934f4b00053d0765ddc8d63b640a8d4c84`.

Flashcards round timing now uses one absolute `ROUND_GAP_MS = 2000` deadline measured from answer submission through the next round reveal. The 1,300 ms answer feedback and transition animation share that deadline; entrance/exit waits consume only the remaining time, preventing course/mode-specific drift. New/finished sessions clear the deadline safely. The test matrix covers English (Word/Definition/Mixed/Sentence), Chinese (Word/Definition/Translation/Sentence), and Malay (Word/Definition/Mixed/Sentence).

Animation regression coverage now exercises actual runtime motion for Dictionary filter expansion, Lessons reader and drawer, Quiz screen/question transitions, Dashboard tab panels, Games board/question/feedback and Flashcards round transitions. Reduced-motion handling remains supported. Flashcards asset cache revision is `3.2.1-p25`; feature-loader cache revision is `3.2.1-p58`, aligned across index.html, Pages build and routing tests.

Successful workflow [47093639545](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47093639545): 46/46 runtime unit tests; 13/13 Games hub browser tests; 15/15 U3.2 lifecycle browser tests; 44/44 Flashcards browser tests — 72/72 browser tests total. All static checks passed. This run validates the code tree above.

Merge preparation: feature branch `u3.3-phase-4-content-pipeline` was updated with a merge commit `982d096255885545be2ab3e461e08b9015f42998` whose parents are the tested feature head and latest `main`. This changes only the feature branch, not `main`. The branch is now zero commits behind `main`; feature versions of the Games browser suite and staging seed were retained, and three main-only conversation archives were carried forward. PR #29 remains draft/open pending owner approval. Current PR-head checks on the merge-prepared commit are pending; no claim of those checks being complete is made here.

No production Supabase migration, `main` merge, or production Pages deployment has occurred. A staging preview is no longer required for this handoff.


## U3.3 follow-up polish — Recall timing and animation audit (2026-12-04)

Owner follow-up request: verify a fixed two-second inter-round interval for every Flashcards course/recall mode, audit animations across all features, and keep the update unmerged until explicit approval. Feature head at interim record: `45f066f4dacdac5281373dbee84fdcc6f397f6c0`.

Flashcards already uses one shared absolute 2,000 ms deadline (1,300 ms feedback + 240 ms transition entrance + 460 ms transition exit). Its browser matrix covers English, Chinese and Malay with each course's supported four recall modes (12 combinations), plus reduced-motion behavior. The separate five-second EducationTile answer-review window is intentionally preserved; it is not the Flashcards Recall interval. Animation audit coverage includes Dictionary, Lessons/Daily Learning, Quiz, Dashboard, Games/EducationTile and Flashcards.

Follow-up regression polish also fixed Dashboard Games allowance mapping to the existing flashcard allowance ledger, with zero usage displayed when a successful usage query returns no row. Legacy authenticated Quiz browser tests were updated to the current Games-hosted Flashcards modal; the recursive Quiz-abandon test helper and stale Quiz validator source assumptions were corrected.

Passed on interim head: Flashcards checks, U2.9 English QA, U2.7 Chinese filter checks, EducationTile content validation, U2.6 ACL checks, U2.3 allowance/dashboard regression, and Cloudflare routing guard. Full Architecture/Chromium, U3.2 targeted browser, repeated Lighthouse, and Quiz database/authenticated integration checks were still running at archive time. Final result to be appended to the archive `docs/conversation-archive/2026-12-04-u3-3-follow-up-polish-recall-timing-and-animation-audit.md`.

PR #29 remains draft/open. No preview link was handed off, no main merge, no production Supabase change, and no production Pages deployment. No staging DB changes were made in this follow-up.


## Final polish and merge-preparation report — 2026-12-04

The feature implementation is verified on source-code commit `76ecca451523e8e02f3ccb27ac263a8788e4cedb`. The current feature branch head is `77684f47b6c5d2b159ad6512b725330a52555123`; its only change after the tested source commit is the README documentation/cache-revision update. README now lists the current Games runtime `3.3.0-p54`, Flashcards runtime `3.2.1-p27`, and feature-loader `3.2.1-p59` revisions.

**Recall timing:** one absolute 2,000 ms deadline applies to all 12 supported course/mode combinations (English Word/Definition/Mixed/Sentence; Chinese Word/Definition/Translation/Sentence; Malay Word/Definition/Mixed/Sentence). The interval comprises 1,300 ms feedback, 240 ms entrance and 460 ms exit; Next is disabled until automatic progression. Browser checks pass for the full matrix, automatic transition animation, and reduced-motion behavior. EducationTile's distinct five-second answer-review window remains unchanged.

**Animation audit:** regression checks exercise Dictionary filter expansion; Lessons reader and Daily Learning drawer; Quiz home and directional question/screen transitions; Dashboard tab panels; EducationTile/Games board, tile and question feedback; and Flashcards round transitions. The full browser run specifically passed the Dictionary, Lessons/Quiz banner/help animation, Dashboard tab, EducationTile board/question slide/fade and Flashcards timing/animation tests.

**Latest full architecture/browser workflow:** [47267612933](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47267612933) passed on the current README-only branch head. Runtime/content tests: 264/264. Full Chromium browser suite: 139 passed, 26 conditional authenticated Quiz cases skipped in this job because disposable local Supabase credentials are not supplied to this runner; the suite then repeated the Flashcards home styling test 10/10 successfully. The separate local Supabase Auth/RPC integration previously passed all 26 authenticated Quiz browser cases and related regressions on the identical application source tree in workflow [47265248021](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47265248021). A fresh duplicate run [47267612905](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47267612905) was still running its authenticated browser step at the time of this record.

Flashcards-specific workflow [47267612737](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47267612737) passed 45/45 browser tests, including the 12-case timing matrix and reduced-motion test. PostgreSQL 17 migration/allowance, ACL, Chinese dictionary, English dictionary, EducationTile content validation, routing, U2.3 dashboard/allowance and Lighthouse workflows passed. Repeated Lighthouse comparison [47267612768](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47267612768) completed 12 mobile and 12 desktop runs: p50 Performance score 96 mobile / 99 desktop; p50 Speed Index 1,268 ms mobile / 667 ms desktop. These are lab results, not real-device guarantees. Dictionary search microbenchmark preserved result parity across English, Chinese and Malay; indexed queries were faster across tested synthetic scales.

The duplicate U3.2 targeted-browser workflow [47267612652](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47267612652) was cancelled when its Playwright/Chromium dependency installation exceeded its 10-minute job timeout. This was a runner/dependency-install issue, not a test assertion failure. The complete Chromium suite passed in workflow 47267612933, and the same targeted workflow passed on the identical application source tree in workflow [47265248039](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47265248039), providing an alternative successful verification.

Cloudflare Pages check passed on the current head. The separate legacy `Workers Builds: swiftdictionary-testing` check remains failed; that Workers Builds project is no longer an active deployment path. The Malay translation-generation workflow was skipped because this follow-up did not request new translation generation.

**Merge state:** PR #29 remains draft/open. Feature branch already contains merge commit `982d096255885545be2ab3e461e08b9015f42998` with current `main` as its second parent; GitHub reports the PR mergeable and the branch is not behind `main`. Do not mark ready or merge until explicit owner approval. Production Supabase migration, `main` merge and Production Pages deployment remain outstanding and untouched. No staging preview handoff or new staging database change was made.
