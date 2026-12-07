# 2026-12-07 — U3.4 Phase 5 Dashboard start and Quiz review polish

**Application repository:** `WhiteWingCat/swiftdictionary`  
**Application branch:** `u3.4-development`  
**Current application branch head:** `91f3b769b39616fd8d8fad4c71c20613d986495d`  
**Preview:** [U3.4 branch preview](https://u3-4-development.swiftdictionary.pages.dev/)

## Owner direction

The owner supplied a screenshot of the completed Quiz answer-review panel. They requested:
1. Remove the rectangular backing strip behind the question number and Correct/Incorrect status.
2. Redesign all four answer options.
3. Proceed with U3.4 Phase 5.

## Quiz review polish implemented

- The review question/status row is now transparent, with no backing fill, border, radius or shadow. The Correct/Incorrect indicator remains as a compact status pill.
- The four answer options are separate blue-to-purple gradient cards with clearer A–D markers, stronger text contrast and spacing.
- Correct and selected-wrong answers have distinct green and red treatments; ordinary options remain visually neutral.
- Mobile option spacing and reduced-motion behaviour are included.
- The Quiz stylesheet cache is `quiz-ui.css?v=3.4.0-p3`; `build.sh`, feature loader and the focused regression fixtures were updated.
- Phase 4 workflow [#47786690032](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47786690032) passed syntax/static/runtime checks, Cloudflare Pages preview asset verification, **34/34** Quiz frontend Node checks and **11/11** focused Chromium checks, including the new mobile review-header/answer-card regression.

## Phase 5 Dashboard implementation started

### Layout and progress
- Removed the three old Dashboard summary cards and their active-course/last-active-time presentation. Their retired CSS was removed as well.
- Replaced the old activity overview with a responsive Learning Progress bar chart and custom course/date filters (all courses or English/Chinese/Malay; 30/90/365 days or all time).
- Added a non-visual details table and an explicit note when the chart is based on the latest 1,000 activity records rather than the full history.
- Rebuilt Practice Insights presentation around recent verified practice accuracy, topics due for review and retry signals.

### Course analytics
- Added Lessons and Quiz analytics with course and date filters, a latest-completion field and explicit unavailable/lower-bound handling.
- Lessons use up to 500 account-scoped completion records. Quiz course/date analytics use up to 1,000 completed, course-tagged activity-log records and the exact aggregate count. When the bounded sample cannot prove a course threshold, the UI marks it unavailable rather than showing a false zero.
- Overall Quiz achievements use the existing latest-100 completed Quiz history; the 5-Advanced-Quiz achievement is marked unavailable if the 100-row window is full but does not prove the threshold.

### Achievement catalogue
- Implemented all **20 canonical achievement definitions** and their course variants for English, Simplified Chinese and Malay: **30 displayed achievement cards** (five course-template definitions × three courses, plus fifteen global definitions).
- Progress derives from existing account-scoped completed records: Permanent Lesson progress, exact Daily Learning completed-session count, unique favourites, exact collection-item count, Quiz history/activity, Flashcards history and Games recent sessions.
- The Endless streak check is deferred until the Achievements tab is opened. It calls the existing account-scoped game-review RPC for recent Endless sessions and passes only `is_correct` booleans to the streak evaluator; raw question/answer content is not retained by the Dashboard module.
- Bounded histories are not silently treated as complete: a missing Flashcards/Endless result beyond the available 100/50-session window is marked unavailable; Endless successful-round totals are labelled as a recent-session lower bound where applicable.
- The current Chinese catalogue contains 17 Permanent Lessons, so “Educated Chinese” remains 17/20 and the UI explains why it cannot yet unlock. “Master Chinese” uses the current 17-lesson catalogue; Advanced Master uses the audited current advanced-lesson count.
- The Dashboard uses the existing first-party `profiles.avatar_icon` fallback. No remote Google avatar image request was added.

### Loading and privacy boundary
- Dashboard presentation is extracted to `dashboard.js?v=3.4.0-p1` and `dashboard-ui.css?v=3.4.0-p1`, loaded only when the Dashboard opens. The shared feature-loader is p75.
- The Dashboard presentation module performs no Supabase writes, local-storage persistence, advertising/tracking calls or remote avatar requests.
- No achievement ledger or new analytics persistence was added. Achievement state is derived from existing account records. A permanent historical snapshot/ledger, if later required, remains subject to the Phase 0 privacy/legal gate and a separately reviewed migration.
- No Supabase migration, schema, data, RLS, RPC or configuration was changed. No Production or Staging Supabase project was accessed or modified. The expensive Quiz database foundation workflow is now path-scoped to backend/runtime contract changes so subsequent UI-only commits do not repeatedly start local Supabase integration. No main merge or Production Pages deployment occurred.

## Verification

- Phase 5 workflow [#47786468542](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47786468542) passed Dashboard source/syntax and static privacy/data checks, **13/13** Node unit tests, **6/6** focused Chromium browser tests, and Cloudflare Pages branch-preview verification for the lazy Dashboard JS/CSS and feature-loader p75.
- Phase 4 workflow [#47782993302](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47782993302) passed **10/10** focused Chromium Quiz checks, including the new transparent review header and answer-card redesign.
- Phase 3 workflow [#47786165216](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47786165216) passed **18/18** Node checks and **15/15** focused Chromium checks. Several stale test assumptions exposed by the shared loader update were corrected: CSS whitespace matching, the old p73 loader expectation and a hard-coded English prompt label that failed when the browser selected Chinese. These were test-contract corrections, not Dictionary/Lessons application defects. Phase 2 workflow [#47784334972](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47784334972) passed **21/21** Dictionary/language regressions and **7/7** favourites/collection checks. Disposable local Supabase workflow [#47784334989](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47784334989) passed Auth/RPC, Quiz content, Flashcards/Preferences, Lessons allowance and security-advisor checks using its own temporary local stack.

## Remaining Phase 5 acceptance and release gates

- Owner visual review of the Dashboard preview remains required.
- Some authoritative source endpoints are intentionally bounded (Quiz history 100, Quiz activity 1,000, Flashcards 100, Games 50). The UI discloses or marks incomplete evidence rather than inventing an all-time zero. Without a persistent achievement ledger, an unlocked achievement may become unprovable after its source session falls outside the bounded history; it then displays as unavailable, so the no-revocation/catalogue-snapshot requirement remains open. A reviewed read-only aggregate may be needed if the owner requires exact historical unlock proof beyond these existing windows.
- No persistent achievement snapshot/ledger has been implemented. If content-catalogue growth must never revoke an earned “Master” snapshot, that persistence requires separate design, legal review and migration approval.
- The Phase 0 legal/privacy gate remains open before persistent analytics or release: confirm the controller/operator and applicable jurisdictions with qualified counsel; publish a Privacy Notice; assess processor/cross-border arrangements; complete a DPIA-style review; and define retention/deletion semantics.
- Phase 5 is **in progress, not complete**. Phase 6 has not started.

