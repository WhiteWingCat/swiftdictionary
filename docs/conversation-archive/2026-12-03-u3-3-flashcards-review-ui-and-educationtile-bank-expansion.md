# SwiftDictionary U3.3 — Flashcards review UI and EducationTile bank expansion

Date: 2026-12-03

## User feedback addressed
The user tested Cloudflare preview commit 53050a6 and reported:
1. Closing Flashcards review revealed the recall-mode prompt instead of the Games hub.
2. Review prompt panels were dark blue instead of the Games dark-purple/pink theme.
3. The Flashcards recall-mode home panel was transparent.
4. Selecting Word/Definition recall modes opened dark-blue setup panels.
5. The generic banner remained visible in setup/gameplay.

## UI implementation
- Added a dedicated `close-review` action to both Flashcards Weak Memory review and saved-game review. When the Games modal is active, closing review calls the Games return-to-hub flow, closing the Flashcards modal and restoring the Games hub. Outside the Games modal (e.g. Dashboard review), it closes the review overlay without changing the parent page.
- Restored the dark-purple/pink gradient on the Flashcards home section, setup/review modal panels, and gameplay panel. Removed the old dark-blue modal override and the transparent home-section override.
- Suppressed the generic Flashcards banner and gameplay mode-heading banner both while the app is mounted inside the Games modal and after it moves to the expanded Flashcards gameplay page.
- Updated browser coverage for review-to-hub navigation, reopening Flashcards after review, dashboard review behavior, purple panel backgrounds, and banner removal.
- The board-width test now waits for the board entrance animation to finish before measuring its baseline. This eliminated the false comparison between an in-flight entrance animation and the settled board.

Relevant feature-branch commits include:
- `f5e6deb9` — Flashcards review navigation and purple modal styling tests
- `d2c39a77` — review-close flow tests and stable board measurement
- `c18ed40f` / `fbd5ceea` — hide gameplay banner after leaving the Games modal

## EducationTile question-bank expansion
Staging previously contained 1,080 questions: 120 per each of the 9 learning/translation language pairs, split into 10 per question type (Q/T/L/B) at each difficulty. Per-user exposure history prioritizes less-seen questions, but once the 10-question pool for a given type/difficulty was exhausted, it had to reuse questions.

Expanded all 9 banks to 240 questions each (2,160 total):
- 20 questions per type and difficulty in every language-pair bank.
- 912 newly authored original question rows plus 168 Quiz-reuse rows added.
- New material includes translated prompts/explanations, Q options, T boolean answers, and L/B accepted answers.
- All added content remains `status=preview` and `review_status=pending`; no question was approved or promoted to production.
- Content version advanced to `0.3` for all nine pairs.
- Staging database verification passed: 240 unique IDs per pair, 20 rows per type/difficulty, no duplicate prompts within a pair/type/difficulty, and no missing translated prompts/explanations for cross-language pairs or missing Q/T/L/B answer structures.
- Staging-only reproducible seed: `ops/staging/educationtile-preview-seed-expansion.sql`. It is outside `supabase/migrations`, includes count/duplicate assertions, and is idempotent. Applied only to staging project `ivatvkfrtifgfheeaelj`.

## Regression and preview state
- Workflow #658: Games hub browser suite passed; U3.2 feature-lifecycle suite passed; existing 41-test Flashcards browser regression was still running at the time of this record.
- Cloudflare Pages project `swiftdictionary` deployed commit `67935590a01d8934607a836432092ebc33b9b3a4` successfully.
- Verified branch preview: https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev
- The Pages preview is on the latest feature-branch commit and the staging database contains the 2,160-question version 0.3 bank. Final preview handover remains gated on the Flashcards suite completing successfully.
- PR #29 remains draft/open. No merge to `main`, no production Pages deployment, and no production Supabase change.
