# U3.3 — EducationTile naming and responsive layout plan

**Date:** 2026-12-01  
**Repository:** `WhiteWingCat/swiftdictionary`  
**Documentation branch:** `docs/master-development-record`  
**Status:** Owner-confirmed product and layout decisions; planning finalized. No implementation authorized.

## Owner decisions captured

- The game is named **EducationTile**. The owner selected this over the earlier mining/burrowing name ideas because the game is about educational questions on risky tiles, not digging.
- The tile set now has five labels:
  - Q — four-option multiple choice.
  - T — True/False.
  - L — missing-letter question, optionally supported by a definition hint.
  - B — sentence fill-in-the-blank.
  - R — when selected, randomly resolves to Q, T, L or B. R counts as one tile/question attempt.
- Initial board: nine square tiles in a centered 3 × 3 arrangement.
- Desktop/window interaction: preserve the board's original tile size and slide it from center to the left. A wide horizontal question panel fades in and slides rightward from behind the board.
- Mobile interaction: preserve the board's original tile size and slide it upward. The question panel fades in and slides downward from behind the board.
- After an answer, the question panel provides feedback, fades out, and the board returns to its original centered position.
- Correct answer: question panel turns green and bounces lightly; the selected tile turns green and remains green for five seconds after the board returns, then a new randomly labelled tile replaces it in the same position.
- Incorrect answer: question panel turns red and shakes lightly; the selected tile becomes red and remains locked for the rest of the game.
- Keep the complete game within one viewport where practical. Only long question content may require scrolling, preferably within the question panel.
- Game completion: blur the game screen, briefly display “Game Over!”, then show a result prompt before returning to Games.
- Completed games must be reviewable in Games → Recent Games and Dashboard → Daily History.
- Existing difficulty targets, five-red-tile loss condition, no-timer rule, question uniqueness and shared Games allowance rules remain from the earlier concept archive.

## Reconciliation with the earlier Wordmine concept

The prior concept archive is historical and retains its original name and four-label proposal. This finalized U3.3 plan supersedes it on:
- Name: EducationTile replaces Wordmine.
- Tile labels: R is added to Q/T/L/B.
- Completion flow: a Game Over overlay and result prompt are inserted before returning to Games, superseding the earlier direct-return/no-result-screen proposal.
- Responsive layout and answer feedback are now specified as above.

The earlier archive remains authoritative for unchanged rules: no-repeat question identity across all question types/replacements, difficulty targets (10/15/20), Endless up to 100, five red tiles means defeat, no time limit, shared Games allowance, no charge for abandonment, win/loss settlement once, preservation of Flashcards data, and the requirement to inspect production schema before any migration.

## Scope and boundaries

- This is a finalized first-pass product/layout plan, not an implementation plan approval.
- The exact tile weighting, R distribution, question-pool exhaustion handling, session-resume policy, result metrics/timing and responsive dimensions/motion timings remain open.
- Name/trademark/domain uniqueness is not established; review before public release.
- No application source, Supabase database, production data, Cloudflare Pages settings, main branch or deployment was changed.
- Implementation, staging preview, migrations, merge and deployment require separate explicit authorization and the standing development/release gates.

## Recovery point

- Plan: `docs/UPDATE-3.3-EDUCATIONTILE-PLAN.md`
- Archive: `docs/conversation-archive/2026-12-01-u3-3-educationtile-name-and-layout-plan.md`
- Documentation branch: `docs/master-development-record`
- Application status: no U3.3 implementation branch created.
