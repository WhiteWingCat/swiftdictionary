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
