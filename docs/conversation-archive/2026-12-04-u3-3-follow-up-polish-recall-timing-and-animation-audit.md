# SwiftDictionary U3.3 follow-up polish — Recall timing, animations and merge preparation

Date: 2026-12-04  
Feature branch: `u3.3-phase-4-content-pipeline`  
Current feature head: `45f066f4dacdac5281373dbee84fdcc6f397f6c0`  
Pull request: #29 (draft/open)

## Owner request

After testing staging, the owner requested a fixed two-second interval between rounds across all Flashcards courses and recall modes, a final animation audit across features, and no further staging-preview handoff. Keep the update unmerged until explicit owner approval.

## Timing verification

The shared Flashcards Recall timing implementation was already in place from the previous final-polish pass. It uses one absolute 2,000 ms interval for every supported course/mode: 1,300 ms answer feedback, 240 ms transition entrance and 460 ms transition exit. The Next control remains disabled during the interval; the next round advances automatically. The browser test matrix covers English, Chinese and Malay with each course's four supported recall modes (12 course/mode combinations), including reduced-motion behavior.

EducationTile's separate five-second answer-feedback/review window is intentionally retained. It is not the Flashcards Recall inter-round interval and shortening it would reduce the time available to read the explanation.

## Animation audit

The existing animation audit covers Dictionary filter expansion, Lessons/Daily Learning reader transitions, Quiz home and question-screen transitions, Dashboard tabs, EducationTile/Games tile transitions, and Flashcards round transitions. Reduced-motion handling remains covered. Quiz home animation is replayed whenever its home view is shown.

## Additional regression polish

- Dashboard now maps the user-facing Games allowance card to the existing `flashcard` allowance ledger entry, so the Games card is not incorrectly shown as unavailable.
- When the allowance usage query succeeds but returns no row for that activity, the dashboard correctly displays zero usage rather than “Progress unavailable”.
- Updated legacy authenticated Quiz browser tests to use the current Games-hosted Flashcards modal, fixed a recursive Quiz-abandon test helper, stabilized the Dashboard history fixture, and removed an obsolete toast assertion.
- Updated Quiz frontend validation to inspect lazy-loaded Quiz/Lessons sources instead of expecting those features' implementation inside `index.html`.

## Verification status on current head

Passed: Flashcards checks (including the 12-case timing matrix and reduced-motion tests), English dictionary QA, Chinese dictionary filter checks, EducationTile content validation, 2.6 ACL drift checks, 2.3.x allowance/dashboard regression, and Cloudflare build-routing guard.

Still running at time of this record: full Architecture/Chromium regression, U3.2 targeted browser regression, repeated Lighthouse preview comparison, and Quiz database foundation/authenticated integration. The final test report must be appended here when these complete; do not treat this interim status as a completed regression.

## Release boundaries

- No staging preview link is required or handed off for this request.
- PR #29 remains draft/open. Do not merge to `main` without explicit owner approval.
- No production Supabase migration, production Pages deployment, or production data change was performed.
- No staging Supabase data/schema change was made in this follow-up; the allowance correction is frontend-only.


## Final polish and merge-preparation report — 2026-12-04

The feature implementation is verified on source-code commit `76ecca451523e8e02f3ccb27ac263a8788e4cedb`. The current feature branch head is `77684f47b6c5d2b159ad6512b725330a52555123`; its only change after the tested source commit is the README documentation/cache-revision update. README now lists the current Games runtime `3.3.0-p54`, Flashcards runtime `3.2.1-p27`, and feature-loader `3.2.1-p59` revisions.

**Recall timing:** one absolute 2,000 ms deadline applies to all 12 supported course/mode combinations (English Word/Definition/Mixed/Sentence; Chinese Word/Definition/Translation/Sentence; Malay Word/Definition/Mixed/Sentence). The interval comprises 1,300 ms feedback, 240 ms entrance and 460 ms exit; Next is disabled until automatic progression. Browser checks pass for the full matrix, automatic transition animation, and reduced-motion behavior. EducationTile's distinct five-second answer-review window remains unchanged.

**Animation audit:** regression checks exercise Dictionary filter expansion; Lessons reader and Daily Learning drawer; Quiz home and directional question/screen transitions; Dashboard tab panels; EducationTile/Games board, tile and question feedback; and Flashcards round transitions. The full browser run specifically passed the Dictionary, Lessons/Quiz banner/help animation, Dashboard tab, EducationTile board/question slide/fade and Flashcards timing/animation tests.

**Latest full architecture/browser workflow:** [47267612933](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47267612933) passed on the current README-only branch head. Runtime/content tests: 264/264. Full Chromium browser suite: 139 passed, 26 conditional authenticated Quiz cases skipped in this job because disposable local Supabase credentials are not supplied to this runner; the suite then repeated the Flashcards home styling test 10/10 successfully. The separate local Supabase Auth/RPC integration previously passed all 26 authenticated Quiz browser cases and related regressions on the identical application source tree in workflow [47265248021](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47265248021). A fresh duplicate run [47267612905](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47267612905) was still running its authenticated browser step at the time of this record.

Flashcards-specific workflow [47267612737](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47267612737) passed 45/45 browser tests, including the 12-case timing matrix and reduced-motion test. PostgreSQL 17 migration/allowance, ACL, Chinese dictionary, English dictionary, EducationTile content validation, routing, U2.3 dashboard/allowance and Lighthouse workflows passed. Repeated Lighthouse comparison [47267612768](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47267612768) completed 12 mobile and 12 desktop runs: p50 Performance score 96 mobile / 99 desktop; p50 Speed Index 1,268 ms mobile / 667 ms desktop. These are lab results, not real-device guarantees. Dictionary search microbenchmark preserved result parity across English, Chinese and Malay; indexed queries were faster across tested synthetic scales.

The duplicate U3.2 targeted-browser workflow [47267612652](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47267612652) was cancelled when its Playwright/Chromium dependency installation exceeded its 10-minute job timeout. This was a runner/dependency-install issue, not a test assertion failure. The complete Chromium suite passed in workflow 47267612933, and the same targeted workflow passed on the identical application source tree in workflow [47265248039](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47265248039), providing an alternative successful verification.

Cloudflare Pages check passed on the current head. The separate legacy `Workers Builds: swiftdictionary-testing` check remains failed; that Workers Builds project is no longer an active deployment path. The Malay translation-generation workflow was skipped because this follow-up did not request new translation generation.

**Merge state:** PR #29 remains draft/open. Feature branch already contains merge commit `982d096255885545be2ab3e461e08b9015f42998` with current `main` as its second parent; GitHub reports the PR mergeable and the branch is not behind `main`. Do not mark ready or merge until explicit owner approval. Production Supabase migration, `main` merge and Production Pages deployment remain outstanding and untouched. No staging preview handoff or new staging database change was made.
