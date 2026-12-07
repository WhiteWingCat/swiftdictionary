# U3.4 Phase 4 — Quiz redesign completion

**Date:** 2026-12-07  
**Development branch:** `u3.4-development`  
**Final recorded branch head:** `38c8540234428bdf44571793a0ac8ed583dc8119`  
**Phase status:** Complete; verified

## Owner approval and phase boundary

The owner reviewed the updated Dictionary and Lessons desktop/mobile preview, approved the final Lessons pill sizing correction, and explicitly authorized beginning Phase 4. This cleared the prior Phase 4 gate. Work remained on the existing cumulative `u3.4-development` branch; no new feature branch or individual phase merge was created.

## Phase 3 final follow-up

The owner's Permanent Lessons screenshot showed the category pill was too narrow for the Chinese title, pinyin and English label. The pill was widened with a desktop minimum width of 220px and a mobile minimum width of 190px, additional horizontal/vertical padding and clearer line spacing. The label retains its rounded blue-gradient treatment and drop shadows.

The final Lessons visual follow-up also preserves:
- One permanent lesson per row.
- Subtle text shadows across Lessons headings, descriptions, labels, tabs, reader content and action buttons.
- Blue-to-dark-blue gradient identity across Lessons surfaces.
- Daily Learning tabs as independent rounded pills above the rounded panel.
- All Daily Learning categories initially collapsed.
- No allowance gauge; numeric allowance display only.
- Transparent activity drawer header and spaced footer actions.
- A single Dismiss action in the learning introduction; Escape/backdrop close without saving the dismissal preference.

Phase 3 workflow [#47758934823](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47758934823) passed source/build verification, exact Cloudflare Pages branch-preview asset checks and **15/15** focused Lessons/shared-shell browser tests. The owner approved the resulting preview.

## Phase 4 Quiz implementation

### Entry and difficulty selection

- Replaced three large difficulty cards with accessible **Beginner / Intermediate / Advanced** selector buttons.
- Selecting a difficulty updates a single selected challenge panel rather than navigating through a redundant challenge interstitial.
- Removed the “Choose your challenge” heading.
- Main heading is “Test your knowledge”, with the corresponding localized Chinese heading.
- Mobile difficulty navigation is compact and responsive.

### Visual design

- Applied the approved dark-blue-to-magenta gradient identity to the Quiz redesign.
- Preserved readable contrast, button affordances and the shared SwiftDictionary surface styling.
- Kept the selected difficulty and challenge panel clear on desktop and mobile.

### Behaviour preserved

No Quiz server or persistence behaviour was rewritten for the visual redesign. The existing flows remain intact:
- Website allowance-consumption confirmation before a session begins.
- Server-authoritative Free/Premium allowance enforcement and account isolation.
- Difficulty-specific question composition and 10/15/20-question session sizes.
- Saved answers, active-session enforcement and session resume.
- Answer feedback, scoring, submission and abandonment.
- Completed-session review and Daily History navigation.
- Course and translation switching, including English, Chinese and Malay support.
- Existing session/difficulty/course metadata required by later analytics and achievements.

## Verification evidence

### Phase 4 design and preview

Workflow [#47761344777](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47761344777) passed:
- Source and test syntax.
- Static/runtime Quiz contracts.
- Cloudflare Pages branch-preview asset verification.
- **2/2** focused desktop/mobile Chromium layout tests.

### Authenticated Quiz runtime

Workflow [#47760663127](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47760663127) exercised the full authenticated Quiz browser runtime against a fresh disposable local Supabase stack. **25 scenarios passed**. Coverage included:
- Free and Premium allowance limits.
- Beginner, Intermediate and Advanced selection and 10/15/20 question sizes.
- Cancellation without allowance consumption.
- Active-session enforcement and abandonment without refund.
- Resume and saved-answer state.
- Submission, scoring and completed review.
- Account-scoped history and isolation.
- Chinese and Malay course/translation behaviour.
- Repeated course switching and translation refresh.

The remaining shared setup assertion in that first full run expected English-only copy even when the disposable account's selected translation language was Chinese. The app correctly rendered the localized Chinese heading and difficulty label. The assertion was corrected to accept the actual English or Chinese localized value. The corrected introduction/help test passed in the targeted follow-up workflow [#47762377677](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47762377677).

### Cross-feature and security checks

The latest disposable-stack workflow [#47762377677](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47762377677) passed both jobs, including:
- PostgreSQL migrations and authenticated Quiz RPC/lifecycle/security checks.
- The corrected learning-introduction/help regression.
- Signed-out Flashcards and Preferences browser regressions.
- Daily Learning allowance and collapsed-tab smoke tests.
- Chinese Dictionary pinyin, category and course-switching regressions.
- Local Supabase security advisors.

Stale test assumptions discovered during the first attempts were corrected without changing product behaviour:
- The intro test now uses Escape for non-persisting close rather than the retired Close button.
- Daily Learning tests expand the selected category before interacting with content, matching the approved collapsed-by-default UI.
- The compact Daily Learning panel heading is asserted instead of the removed heading-note element.

All corrected tests passed. No repeated full Chromium suite was run.

## Safety and deployment boundary

- Supabase integration used disposable local instances only.
- No Production or Staging Supabase project was accessed or modified.
- No Production Pages deployment or `main` merge occurred.
- No README, What's New or release PR was created.
- No new development branch was created.

## Phase closeout

**Phase 4 is complete.** The Quiz redesign and its focused authenticated behaviour checks are verified. Phase 5 — Dashboard, analytics and achievement system — is the next phase and has not started.

The cumulative branch remains `u3.4-development`; final recorded head is `38c8540234428bdf44571793a0ac8ed583dc8119` (444 commits ahead, 0 behind `main`).
