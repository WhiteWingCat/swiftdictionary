# SwiftDictionary U3.3 — Regression queue and Flashcards validation fix

Date: 2026-12-03

## Findings
- Earlier Games browser failures were not simply waiting for CI: the desktop board slide used scale transforms (.96/.97), which changed the board's measured dimensions. The slide keyframes were changed to translate/opacity only, and the strict unchanged-board assertion was restored to <2px.
- Moving Flashcards into a body-level Games modal portal exposed multiple legacy assumptions: event delegation was attached to #flashcardsPage; the Flashcards selector helper searched only under that page; and modal backdrop hit-testing did not separate backdrop from dialog. The feature branch fixes body-level event delegation, CSS scoping, backdrop/dialog hit areas, language-variable scope and app-root selectors.
- The previous workflow had concurrency cancel-in-progress disabled and a 15-minute job timeout. Obsolete commits could occupy the branch queue while later runs waited, and the 41-test Flashcards suite ran serially.

## Changes made in this pass
- Updated .github/workflows/u3-3-phase3-frontend.yml on u3.3-phase-4-content-pipeline:
  - cancel-in-progress: true, so a newer branch commit supersedes obsolete queued/running regression runs.
  - timeout-minutes: 25, to accommodate the full regression sequence.
  - Flashcards Playwright suite workers increased from 1 to 2 (retries remain 0).
- Workflow-only commit: 53050a64b4b45334a27f33a046e27f2dd2e42e81.
- No main merge, production Pages deployment or production Supabase operation.

## Validation
- Earlier workflow #645 on 70eb67d passed the full 9-test Games hub suite and 15-test U3.2 lifecycle suite. The 41-test Flashcards suite had not completed.
- Workflow #649 on 53050a64 is the current full validation after the queue/timeout/parallelism change. It passed syntax, Pages routing/artifact pruning and Games integration contract checks; Playwright browser suites were still running at the time of this record.
- Staging preview remains withheld until all three browser suites pass and a Cloudflare Pages preview for the exact tested feature-branch commit is verified.
