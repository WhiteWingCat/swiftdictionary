# SwiftDictionary — U3.4 Development Plan Finalized

**Date:** 2026-12-06  
**Repository:** `WhiteWingCat/swiftdictionary`  
**Documentation branch:** `docs/master-development-record`

## Owner authorization and source decisions

The owner had approved the U3.4 planning scope: **UI Redesign, Achievements & Quality of Life**. This document consolidates that scope into a phase-by-phase execution plan and acceptance contract.

The canonical scope includes:
- Global shell/navigation, account/Premium placement, responsive layout, section colours, global background and course/translation selectors.
- Dictionary redesign and mobile filters while preserving free unlimited search.
- Lessons blue-to-dark-blue redesign, help-tip relocation, permanent lesson formatting, numeric allowances, collapsible daily activity tabs and mobile action placement.
- Quiz dark-blue-to-magenta redesign, removal of “Choose your challenge” and compact mobile difficulty navigation.
- Games retains its existing visual design except evidence-based accessibility/performance/consistency refinements.
- Dashboard redesign, Learning Progress chart, removal of the three specified summary cards, individually panelled achievements, rebuilt Practice Insights, Lessons/Quiz analytics by course/date and avatar feasibility check.
- All 20 owner-defined achievements, including per-existing-course variants for bracketed course placeholders.
- Quality of Life improvements for accessibility, performance, responsive behaviour and application-readiness.

The owner-confirmed Dashboard cards to remove are:
1. Completed learning activities.
2. Completions today.
3. Active learning courses, including the course list and last-active times.

The permanent browser-interface rule applies: do not use browser-native prompts, alerts, confirmation dialogs, website dropdowns/selectors or default scrollbars as SwiftDictionary UI. Replace affected website UI with accessible, responsive, section-styled components.

## Canonical achievement list

1. Rookie [English] — Complete 10 [English] Permanent Lessons.
2. Starting a habit — Complete 10 Daily learning activities in total.
3. Punctuality — Complete 30 Daily learning activities in total.
4. Dedication — Complete 70 Daily learning activities in total.
5. Educated [English] — Complete 20 [English] Permanent Lessons.
6. [English] Master — Complete all [English] Permanent Lessons.
7. I love these words — Favourite 10 words in total, across any courses.
8. Become a collector — Add a favourited word to a collection folder.
9. What is Quiz? — Complete a Quiz for the first time.
10. Test your [English] knowledge — Complete 10 Quizzes in [English].
11. Is Mayo an instrument? — Complete one Flashcards game.
12. Squid the Squiz — Complete 5 Advanced-difficulty Quizzes across any courses.
13. Advanced [English] Knowledges — Complete all Advanced [English] Permanent Lessons.
14. Pick a tile! — Complete one EducationTile game.
15. It's my turn to play the game — Play 10 games.
16. Can't spell oil without Toilet — Favourite 30 words in total, across any courses.
17. Where's the Cheese? — Complete 30 Quizzes.
18. Queen sweep — Complete an Advanced Flashcards Recall game without any mistakes.
19. I'm on a roll! — Achieve 50 correct answers in a row while playing EducationTile Endless mode.
20. Perfection — Complete 100 successful rounds of EducationTile Endless mode without any red tiles.

Any bracketed course placeholder is instantiated once per existing supported course, substituting the course display name. Do not create variants for nonexistent courses.

Achievement integrity decisions in the plan: count completed activities rather than starts; use distinct daily completions; preserve earned “all lessons” achievements when future catalogue changes occur; count completed Quiz sessions and authoritative difficulty/course; count Flashcards and EducationTile as games for the 10-games target (not Quiz sessions); deduplicate favourites; unlock collection achievement after a favourited word is added to a collection; require a complete flawless Advanced Recall game for Queen sweep; track the EducationTile Endless 50-answer streak within Endless mode and reset on wrong/red tile; count Perfection as 100 cumulatively successful rounds without red tiles, not rounds merely entered. Awards must be idempotent and account-scoped, with minimum derived data and no raw answer storage.

## Finalized phase sequence

- **Phase 0 — Baseline, architecture, data and legal feasibility:** inspect current main/deployment/staging state; map relevant UI/module dependencies; inspect Dashboard analytics and existing activity records; build an evidence matrix for all 20 achievements; check Supabase avatar feasibility/RLS; assess minimal data requirements, privacy/legal risks and performance baselines. No migration is applied in this phase.
- **Phase 1 — Shared design system, global shell and navigation:** tokens, background, responsive shell, account/Premium placement, section navigation colours, course/translation selectors and accessible custom website UI.
- **Phase 2 — Dictionary redesign:** word grid/detail/filter workflow, mobile filters, previous/next navigation; preserve unlimited free search, saved words and stroke-order behaviour.
- **Phase 3 — Lessons redesign:** blue-to-dark-blue, help placement, permanent lesson formatting, numeric allowances, collapsible daily tabs and mobile actions.
- **Phase 4 — Quiz redesign:** dark-blue-to-magenta, remove “Choose your challenge”, compact mobile difficulty navigation; preserve quiz rules and review/resume.
- **Phase 5 — Dashboard, analytics and achievement system:** remove the three cards, Learning Progress chart, rebuilt Practice Insights, course/date analytics, all achievement definitions/variants/progress/unlocks and safe avatar/fallback.
- **Phase 6 — Games consistency, Quality of Life and application-readiness:** only necessary Games refinements; verify Flashcards/EducationTile contracts; complete accessibility/responsive/browser UI polish and performance/app-boundary checks.
- **Phase 7 — Release candidate, owner review and release closeout:** risk-based regression, staging validation and owner review, approved Production migration before dependent merge, owner approval to merge/deploy, Cloudflare Pages verification, README/What’s New/MDR/archive closeout.

Each implementation phase is one consolidated deliverable, with its own acceptance criteria and risk-based regression. Application feature branches start from then-current main; documentation stays on the MDR branch.

## Permanent safeguards carried forward

- MDR risk-based regression policy: focused regression by default, cross-feature when shared dependencies change, full regression only for credible application-wide risk or an explicit gate. Targeted browser tests first; no blind Full Chromium retries. Record Passed/Failed/Blocked/Not Applicable/Not Run with tested commit, scope and evidence.
- Historical regression suites remain available but do not run for unrelated changes; CI uses manual/on-demand or path-scoped triggers.
- No Production database/schema/data/configuration/deployment change without explicit owner approval. Review live schema, migrations, RLS and rollback before approval. Apply and verify required Production migration before merging dependent application code.
- Preserve sign-in/out, account switching/isolation, cross-device sync, language preferences, Dictionary search and stroke order.
- Dictionary search remains free and unlimited.
- Prefer free/low-cost infrastructure; do not assume paid Supabase branching/backups or paid analytics/chart services.
- Reconstruct the specific affected code path when a defined area is buggy, preserving existing feature behaviour.
- Preserve lazy loading, selected-language packages, page lifecycle and performance budgets.
- No raw answers or unnecessary word-level analytics.
- Games keeps its visual identity; Flashcards five-second feedback remains separate from the two-second transition.
- Main contains production website/source files only. MDR, plan and archives stay on `docs/master-development-record`.

## Current checkpoint

- Plan document: `docs/development-plans/U3.4-development-plan.md`.
- Phase 0 is the next task.
- This documentation finalization changes no application source, Supabase schema/data, staging environment or Production deployment.
- U3.4 implementation is not yet started by this documentation update.
