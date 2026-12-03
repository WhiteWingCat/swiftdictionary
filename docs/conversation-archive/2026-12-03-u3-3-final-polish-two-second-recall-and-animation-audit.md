# SwiftDictionary U3.3 final polish — two-second Recall interval and animation audit

Date: 2026-12-03  
Feature branch: `u3.3-phase-4-content-pipeline`  
Final feature head: `96b253fcf59f12bf671ab09d5f40164f50a8d586`  
Final regression: [GitHub Actions workflow 47089458562](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47089458562)

## Owner request

After testing the staging preview, the owner requested a consistent two-second interval between Flash Recall rounds across all courses and recall modes, a polish pass to ensure animations work across features, and no further staging-preview handoff. The update must remain unmerged until the owner explicitly approves.

## Implementation

- Centralized Flash Recall inter-round timing in shared constants. The complete interval is exactly 2,000 ms: 1,300 ms of answer feedback, 240 ms transition entrance, and 460 ms transition exit.
- Applied the same timing to every course and recall mode through the shared round-progression path.
- Disabled the Next control during the fixed interval so users cannot bypass the requested timing. The next round proceeds automatically.
- Retained the existing transition design and reduced-motion support. Reduced-motion users receive opacity-only transitions; the transition cleanup uses deterministic delays so the overlay is removed even if a Web Animations API completion promise does not resolve as expected.
- Updated English and Chinese Flashcards introductory copy to describe the fixed two-second interval.
- Added the missing Flashcards delay helper discovered during browser regression. Without it, the next round could remain in feedback after the transition was invoked.
- Fixed Quiz home entry so its screen animation is consistently replayed whenever the home view is shown.
- Bumped Flashcards, Quiz and feature-loader cache revisions and aligned the Pages build/routing assertions.

## Animation audit

Added/extended browser and runtime checks for the interactive animation paths in Dictionary filter expansion, Lessons/Daily Learning drawer, Quiz home/screen transitions, Dashboard tabs, EducationTile/Games tile transitions, and Flashcards round transitions. Reduced-motion behavior remains covered.

## Final verification

Workflow [47089458562](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47089458562) passed on the exact final feature head.

- Runtime unit tests: **46/46**
- Games hub browser tests: **13/13**
- U3.2 feature lifecycle browser tests: **15/15**
- Flashcards browser tests: **43/43**
- Total browser tests: **71/71**
- Static syntax checks, Pages routing/artifact-pruning checks, and Games integration contracts: passed
- No failed or skipped suites

The owner has already tested the staging preview. No new staging preview was generated or handed off for this polishing request.

## Release and merge state

- PR #29 remains **draft/open**. No merge or production deployment was performed.
- No production Supabase operation was performed.
- GitHub currently reports PR #29 as unmergeable (`mergeable_state=dirty`). The feature branch is five commits behind the current `main` tip. The newer main-side changes overlap the existing feature branch in `tests/browser/u3-3-games-hub.spec.js` and `ops/staging/educationtile-preview-seed.sql`.
- These branch-sync conflicts have deliberately not been reconciled or merged. Keep the PR in draft and wait for the owner's explicit approval before final merge preparation/synchronization.

