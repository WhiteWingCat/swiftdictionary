# U3.6 Phase 7 — active-game chrome correction

Date: 2026-12-12

## Owner feedback

The owner found one remaining presentation issue during Staging bug acceptance:

1. While actively playing EducationTile or Flashcards, hide the global page navigation, course/translation selectors, account panel, Premium plan control, and SwiftDictionary title/icon.
2. Apply the same focused presentation while a Quiz test is active (the reported Quiz feedback item).

The owner reported no other issues and asked that the work be prepared for merge approval after implementation. No further Staging preview is requested for this update.

## Implementation

Application branch: `u3.6-phase6-games-expansion`

- Added activity-specific body state classes:
  - `educationtile-active-game` while EducationTile's active board is rendered.
  - `flashcards-active-game` while a Flashcards game session exists.
  - `quiz-test-active` while the Quiz test session is rendered.
- The global `body > header` is hidden only under those activity states. This removes the brand/title/icon, primary navigation, global course and translation selectors, Premium plan control and account menu together, without hiding activity-local headers or dialogs.
- EducationTile clears its state on return to the Games hub. Flashcards derives its state from the active game session, so completion/abandonment clears it. Quiz clears its state on return to Quiz home, results, deactivation, or account identity reset.
- Cache versions updated: `ui-polish.css?v=3.4.0-p11`, Flashcards `p58`, Games `p69`, Quiz `p8`. The Quiz frontend validator was updated to assert the new Quiz cache version.
- Added Playwright assertions to the Quiz runtime, Games hub and Flashcards browser suites. They verify that the global header is hidden during play and restored after exit/completion.
- Expanded the Quiz foundation workflow path filters so main-page, shared UI CSS and Quiz frontend validator changes trigger the focused workflow.

## Verification checkpoint

Latest application branch commit at this checkpoint: `4ad7ed35a4ce6ccca2af1f016267be86378cf961`.

- The first triggered run, [#48959099950](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48959099950), checked out earlier commit `d12596c112af8132ec37ba69c083496bf0b22941`. Its JavaScript/frontend validation stopped on the pre-existing hard-coded Quiz cache assertion expecting `quiz.js?v=3.4.0-p7` after the runtime reference had been advanced to `p8`. The validator was corrected to expect `p8`; the later browser assertions and workflow path-filter updates are also committed after that run.
- A passing exact-latest-head CI result has not yet been confirmed at the time this archive was written. Do not mark Phase 7 complete until the latest branch head passes the affected runtime/browser checks.
- No database operation, migration, Staging account write, Production operation, merge or deployment was performed.
- No language-accuracy review was performed; that review remains deferred until after the Production release, per the owner's instruction.
- No new Staging preview link is included, per the owner's request.

## Merge-approval preparation

Once the latest affected regressions pass, Phase 7 owner bug acceptance can be closed and the U3.6 change set can be prepared for merge approval. This does not authorize a Production migration, main merge or deployment. Those remain gated by explicit owner approval and the standing release checklist (including Production migration ordering, README and What's New updates).
