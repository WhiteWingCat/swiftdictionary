# 2026-12-07 — U3.4 Lessons category-pill correction and Phase 4 Quiz start

## Owner direction
The owner supplied a screenshot showing the Permanent Lessons category pill compressing Chinese topic, Pinyin and English text into a narrow, cramped shape. The owner requested a larger, more readable pill and explicitly approved beginning Phase 4.

## Permanent Lessons correction
- Updated `lessons-ui.css` with a 220px desktop minimum width (bounded by available card width), a 190px mobile minimum, increased inner padding, and explicit vertical spacing/line height for nested bilingual text.
- Preserved the pill's rounded silhouette, blue gradient context and text shadow.
- Bumped the Lessons stylesheet asset to `3.4.0-p25`; synchronized loader, build rewrite, static checks and Phase 3 preview workflow.
- The focused pill-width/spacing browser assertion passed in run `47758495908`. That run failed a separate activity-reader gradient endpoint assertion. The deep-blue endpoint was restored and p24 verification was started; do not claim Phase 3 fully green until the p24 run passes.

## Phase 4 — Quiz redesign (owner approved)
Work remains on the cumulative `u3.4-development` branch.
- Rebuilt difficulty selection from three large cards into accessible Beginner / Intermediate / Advanced selector buttons and one selected challenge panel.
- Preserved difficulty availability state, question counts and localized labels/descriptions.
- Applied the approved dark-blue-to-magenta palette to the Quiz hero, selector, selected challenge, allowance panel, session, question and review surfaces. Replaced the removed “Choose your challenge” heading with “Test your knowledge” and localized Chinese copy.
- Preserved the explicit website allowance-consumption confirmation. The authenticated start RPC remains authoritative for allowance enforcement.
- Kept existing session start/resume/save/submit/abandon/review logic and question data interfaces intact.
- Updated authenticated Quiz runtime expectations for one panel and three selectors, including a difficulty-switch assertion.
- Added a focused static-layout Playwright spec and a Phase 4 workflow. Updated authenticated runtime test expectations/helpers to select a difficulty before starting.

## Verification
- Phase 4 workflows `47758551886`, `47759063949` and `47759100314`: passed source/test syntax, Quiz frontend runtime/visual contracts, four Quiz typing-content/integration suites, and **2/2** focused Chromium layout tests (desktop and mobile). The later runtime-test helper was adapted to select a difficulty tab before invoking Start. Preview verification workflow `47759251153` passed on the updated branch. It confirmed the new Quiz heading, lazy-loaded Quiz runtime and difficulty-navigation styles are served by Cloudflare Pages; **2/2** desktop/mobile Chromium layout tests passed.
- Phase 3 pill assertion passed in run `47758495908`; overall run failed at a separate activity-reader gradient assertion. The endpoint was corrected and p24 verification is in progress.
- No production deployment, main merge, Supabase schema/data/RLS/RPC/configuration changes, or staging data changes.

## Current status
Phase 3 screenshot correction is verified on p25. Workflow `47758934823` passed preview asset verification and 15/15 focused browser tests. Phase 4 is ACTIVE; this is an initial UI milestone, not Phase 4 completion. Remaining planned work includes complete Quiz entry/difficulty/session/resume/review responsive regression, then course/date-scoped Lessons and Quiz analytics and required cross-feature/account-isolation checks if persistence changes.
