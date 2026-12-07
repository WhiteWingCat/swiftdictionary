# 2026-12-07 — U3.4 Quiz review reconstruction and Phase 5 continuation

**Application repository:** `WhiteWingCat/swiftdictionary`  
**Application branch:** `u3.4-development`  
**Application branch head:** `91f3b769b39616fd8d8fad4c71c20613d986495d`  
**Preview:** [U3.4 Cloudflare Pages branch preview](https://u3-4-development.swiftdictionary.pages.dev/)

## Owner direction

The owner supplied a Quiz answer-review screenshot and requested:
1. Remove the rectangular backing behind the question number and Correct/Incorrect status.
2. Redesign the four answer options.
3. Proceed with U3.4 Phase 5.

## Quiz review reconstruction

- Replaced the semantic `header.quiz-review-question-head` with a separate `div.quiz-review-question-meta` so generic header styles cannot reintroduce a backing strip.
- The metadata row explicitly has no background, border, radius or shadow; the Correct/Review needed status remains a compact pill.
- Replaced the old answer option markup/classes with a dedicated `quiz-review-answer-cards` list and four `quiz-review-answer-card` items. Each card has a clearer A–D marker, answer/translation copy and optional correctness status.
- Ordinary options use a more visible blue-to-purple gradient. Correct options use green; selected wrong options use red. The four answer records and their underlying correct/selected semantics are unchanged.
- Mobile answer cards use a compact two-row layout for the status and were checked for horizontal overflow.
- Cache versions: Quiz CSS p4, Quiz JS p7 and feature loader p76. `index.html`, `build.sh`, static validators, browser fixtures and the Phase 3/4/5 preview checks use the same revisions.

## Phase 5 continuation

- Kept the Dashboard implementation read-only and lazy-loaded. No achievement ledger, new analytics persistence, tracking, raw-answer storage, remote avatar processing or database migration was added.
- Localized progress chart month/date bucket labels for English, Simplified Chinese and Malay.
- Localized the Lessons/Quiz analytics table's Course heading and bounded-history note for all three supported translation languages.
- Passed the profile timezone into chart aggregation so date filtering and bucket boundaries use the learner's configured timezone, matching the visible Dashboard scope description.
- Hardened the progress chart against an unavailable/missing activity-row payload so it renders a safe empty state instead of throwing.
- Revalidated the owner-defined 20-achievement catalogue and its 30 displayed course/global instances. The source catalogue supports 20 English Permanent Lessons with 6 Advanced, 17 Chinese with 5 Advanced, and 72 Malay with 24 Advanced lessons.
- Existing read-only evidence remains bounded and disclosed: up to 500 Permanent Lesson rows, 1,000 course-tagged Quiz activity rows, 100 Quiz history rows, 100 Flashcards history rows and 50 recent Games sessions. Exact aggregates are used where available. The Endless review is deferred until Achievements opens and only correctness booleans reach the streak evaluator. Missing older evidence is marked unavailable or disclosed as a lower bound rather than fabricated as zero.
- The Chinese catalogue currently has 17 published Permanent Lessons; Educated Chinese remains 17/20 with an explanatory note.

## Verification

- Phase 4 workflow [#47786690032](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47786690032) passed source syntax, Quiz static/runtime contracts, Pages preview asset verification for Quiz CSS p4 / Quiz JS p7 / feature-loader p76, and **11/11** focused Chromium desktop/mobile Quiz checks. The added review checks verify no metadata backing strip, four distinct answer cards, correct/wrong states and mobile overflow.
- Phase 5 workflow [#47786468542](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47786468542) passed Dashboard static/privacy/data checks, **13/13** Node unit tests, **6/6** focused Chromium browser checks, and Cloudflare Pages preview verification for the lazy Dashboard JS/CSS and feature-loader p76.
- Phase 3 workflow [#47786165216](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47786165216) passed **18/18** Node checks, **15/15** focused Chromium checks and Pages preview asset verification after the historical Lessons assertion was updated from loader p75 to p76.
- Phase 2 workflow [#47785962191](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47785962191) passed **21/21** Dictionary/language regressions and **7/7** favourites/collection checks.
- Disposable local Supabase workflow [#47784334989](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47784334989) previously passed Auth/RPC, Quiz content, Flashcards/Preferences, Lessons allowance and local security-advisor checks. No new backend contract or migration was introduced in this follow-up.

### Failed attempts and corrections

- A Phase 4 run initially stopped at a stale cache assertion expecting Quiz JS p6 / CSS p3; the test expectation was updated to p7 / p4. The subsequent Quiz runtime/static/preview checks passed.
- A Phase 3 run stopped at a historical Lessons test still expecting feature-loader p75 after the shared loader was bumped to p76; the assertion was updated. The subsequent 18/18 Node and 15/15 browser checks passed.
- Early Phase 5 runs exposed a missing-rows guard in the chart and a test assumption that Malay month abbreviations must differ from English abbreviations. The chart now normalizes unavailable payloads to an empty list, and the locale test compares output with the selected runtime `Intl.DateTimeFormat` locale. The subsequent 13/13 Node and 6/6 browser checks passed.
- These failures were classified as stale test contracts or a defensive empty-payload defect; none justified running Full Chromium or unrelated historical suites.

## Outstanding acceptance and safety boundary

- Phase 5 Dashboard owner visual review remains pending.
- Full-history achievement proof remains limited by the existing bounded sources. The UI discloses these limits and does not claim false zeroes. A durable achievement snapshot/ledger is not implemented; without it, an unlocked achievement can become unprovable after its source falls outside the bounded history and display as unavailable, so the catalogue's no-revocation/snapshot requirement remains open.
- The Phase 0 Malaysia/international legal and privacy gate remains open. Any persistent achievement state or analytics expansion requires the separate privacy review and explicit database/migration approval.
- No Production or Staging Supabase project, schema, data, RLS, RPC or configuration was modified. No main merge, Production Pages deployment, release PR, README or What's New update occurred.
- Phase 5 remains in progress; Phase 6 has not started.

**Recovery point:** application branch `u3.4-development` at `91f3b769b39616fd8d8fad4c71c20613d986495d`. The exact preview URL is above. The next acceptance step is owner visual review of the Dashboard; do not promote or merge without the Phase 0 gate and explicit owner approval.
