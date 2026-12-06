# SwiftDictionary — Risk-Based Regression Rule and U3.4 Planning Approval

**Date:** 2026-12-06  
**Repository:** `WhiteWingCat/swiftdictionary`  
**Documentation branch:** `docs/master-development-record`  
**MDR rule commit:** `6236f4e400b62f999688b43779ba391c7313e923`

## Owner decision — permanent regression rule

The owner approved establishing the proposed Risk-Based Regression & Efficient Verification strategy as a permanent, highest-priority development rule.

The new MDR rule is Section 2, item 15. It establishes three levels:

1. **Focused regression (default):** changed feature, modified scripts/components, directly affected dependencies and critical workflows.
2. **Cross-feature regression:** every feature depending on a changed shared component, data contract, selector, authentication path or common workflow.
3. **Full regression:** reserved for credible application-wide impact, such as major architecture reconstruction, broad authentication/account changes, widely depended-on database/schema changes or a major release whose risk warrants it.

Before testing, identify changed files, dependency paths, affected behaviour, existing automated coverage and the smallest meaningful manual browser checks. Reuse reliable coverage and add targeted tests for new behaviour. Do not run unrelated suites merely for appearance.

### Browser and Full Chromium rules

- Run targeted browser tests first.
- Run Full Chromium only when impact/risk justifies it or a required release gate explicitly calls for it.
- Before retrying a failed full suite, inspect logs and establish a concrete reason another attempt may produce a different result.
- Classify failures as application defects, test defects, browser/environment/infrastructure failures or inconclusive.
- If infrastructure repeatedly blocks a full run, change approach and use the strongest reliable targeted/alternative evidence available; document limitations rather than looping on the same failing run.
- Report each relevant check as Passed, Failed, Blocked, Not Applicable or Not Run, with scope, tested commit/head and evidence references.
- Never imply a focused pass means full regression passed, or that an infrastructure failure proves an application defect.
- Never claim a fix or release gate passed without verifiable evidence.

The rule explicitly preserves safeguards for authentication, account isolation, data integrity, migrations, critical workflows, privacy and production safety. The objective is to reduce unnecessary regression time without weakening release quality.

## U3.4 planning approval

The owner approved the consolidated U3.4 planning scope: **UI Redesign, Achievements & Quality of Life**.

The approved planning batches cover:
- Global navigation, account/premium placement, responsive layout, section-specific navigation colours, global background and course/translation selectors.
- Dictionary visual redesign, mobile filters, word grid/detail panel, previous/next navigation, search and filter consistency.
- Lessons blue-to-dark-blue visual redesign, help-tip relocation, permanent lesson formatting, numeric allowances, collapsible daily activity tabs and mobile action placement.
- Quiz dark-blue-to-magenta visual redesign, removal of “Choose your challenge”, and compact mobile difficulty navigation.
- Games largely retains its existing visual design, with only necessary accessibility/performance/consistency refinements.
- Dashboard redesign, provider-backed Supabase avatar feasibility check, removal of the three summary cards, Learning Progress bar chart, individually panelled achievements, rebuilt Practice Insights, and Lessons/Quiz analytics by course and date.
- All 20 owner-defined achievements, including course-template duplication for bracketed course names.
- Quality of Life improvements for accessibility, performance, responsive behaviour and application-readiness.

The owner also confirmed that all three screenshot summary cards must be removed: Completed learning activities, Completions today, and Active learning courses (including its list and last-active times).

## Global browser-interface requirement

The owner reiterated a permanent development rule: SwiftDictionary must not use browser-native UI/prompt interfaces. Existing browser-native prompts, alerts, confirmation dialogs, dropdowns/selectors where used as website UI, and default scrollbars must be replaced or restyled with custom SwiftDictionary interfaces matching each section's visual identity. Preserve accessibility, keyboard/focus handling, responsive layout and functional scrolling.

## Implementation and authorization status

- This session changed documentation only.
- The regression rule was added to MDR Section 2 as item 15.
- No application source, Supabase schema/data, Cloudflare Pages deployment or production configuration was changed.
- U3.4 is approved at the planning level; implementation remains subject to the normal development workflow and phase gates.
- The MDR/roadmap remains the source of truth. Continue to update the MDR and archive for meaningful future development progress.
