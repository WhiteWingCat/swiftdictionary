# U3.4 Phase 0 — Baseline and Feasibility Audit

**Date:** 2026-12-06  
**Status:** Substantially complete; Phase 0 exit gate remains open  
**Repository:** `WhiteWingCat/swiftdictionary`  
**Documentation branch:** `docs/master-development-record`

The detailed evidence, table inventories, achievement source matrix, legal/privacy risk review, performance limitation, regression map and exit checklist are recorded in:

- `docs/development-plans/U3.4-phase-0-feasibility-report.md`

## Main findings

- Current production source is U3.3.2. Main latest commit observed: `87a8b864350001a6a5ecad364b4f9e715fc3a402`; no open PRs were returned.
- Production Supabase `pzymiesazmpyvnfvsbsc` is in `ap-northeast-1`; staging `ivatvkfrtifgfheeaelj` is in `ap-southeast-1`. Both are ACTIVE_HEALTHY. No environment was modified.
- App shell and Dashboard live in `index.html`; the feature loader lazy-loads Lessons, Daily Learning, Quiz and combined Flashcards/Games. Content loader already scopes assets by course and feature.
- Production tables already support all achievement source families: completed lesson progress, daily sessions, saved words/collections, completed Quiz sessions, Flashcards session summaries/items, and EducationTile session/attempt records.
- Production aggregate inventory: 20 English, 17 Chinese and 72 Malay Permanent Lessons; 33 completed daily sessions; 58 saved words; 39 collection items; 4 completed Quiz sessions; 11 completed Flashcards sessions; 7 EducationTile sessions (2 won, 1 lost, 4 abandoned).
- All 36 inspected Production public/private application tables have RLS enabled. Existing account-scoped policies/RPC guards provide a foundation for secure aggregation.
- Google avatar metadata exists for all five current Production Auth users, but the existing local `profiles.avatar_icon` is the preferred fallback. Provider images should be optional and privacy-reviewed.
- Production Supabase advisor warnings: leaked password protection disabled; authenticated execution of `public.confirm_my_age_eligibility()` as SECURITY DEFINER; duplicate indexes on `learning_activity_log`. No fixes were applied.
- Legal/privacy review found a publication gap: `terms.html` is an explicit placeholder saying Terms are not yet published and data-handling disclosures remain to be confirmed; no separate Privacy Notice link was found in the main footer. Malaysia PDPA and global jurisdiction/cross-border requirements need qualified review before expanded analytics/profile processing.
- Fresh browser performance measurement is **Blocked / Not Run** because no browser/Playwright execution surface is available in the current tools. Historical U3.2 synthetic metrics are reference only, not a current baseline.
- `data/release-notes.json` still says version 3.3.0 while README identifies Production as 3.3.2; reconcile before U3.4 release.

## Decisions / follow-ups before Phase 1

1. Capture fresh cold/warm desktop and mobile performance data on the exact current commit using the existing on-demand performance workflow or equivalent browser runner.
2. Record the legal applicability and privacy-notice publication path with qualified advice; no compliance claim is made.
3. Confirm whether “Perfection” means a single 100-round flawless Endless session or a cumulative 100 correct Endless rounds under the plan's no-red interpretation.
4. Confirm whether Queen sweep requires zero unanswered items as well as zero incorrect answers.
5. Reconcile stale What's New version metadata before U3.4 release.
6. Review the three existing Supabase advisor warnings separately; do not change Production without explicit owner approval.

## Change boundary

Read-only investigation only. No application code, database schema/data, migrations, staging configuration, Production configuration or deployment changed.


### Follow-up performance artifact inspection

The latest available Lighthouse artifact was downloaded and parsed: 12 mobile and 12 desktop reports. It belongs to workflow run #602, source commit `82a6277f89c217e21791e81a4ef1b198b6c5bcf3`, and its HTML identifies the retired revision `u3.2-phase5-cache-mem-validation-03`. Its p50 scores were 95 mobile / 99 desktop, with mobile LCP p50 2,687 ms and desktop LCP p50 900 ms. These are historical U3.2-preview values, not current Production measurements.

The workflow hardcodes the retired U3.2 preview URL and revision, so re-running it unchanged would not produce a valid U3.3.2 baseline. The analysis container has Chromium but cannot resolve the public Pages hostname; no live-site browser measurement can be captured from this environment. A current-commit-aware workflow/manual capture is required. Phase 0 remains open.


### Follow-up legal review — PDPA amendment and DPO threshold

The current Commissioner sources confirm Act A1727's staged commencement: 1 January, 1 April and 1 June 2025. The DPO and personal-data-breach provisions have been in force since 1 June 2025. The Commissioner's FAQ lists three independent DPO triggers: more than 20,000 data subjects; more than 10,000 individuals' sensitive/financial data; or regular and systematic monitoring. The DPO guidance describes monitoring as ongoing/constant and organised/pre-arranged, with behavioural-advertising tracking as an example.

SwiftDictionary has five Production Auth users and is not used for behavioural advertising in the inspected source, but it does retain learning activity and progress over time. Whether this meets the monitoring trigger requires qualified legal interpretation. A free service is not automatically outside the Act; its commercial-transaction and territorial scope must be assessed based on the operator's circumstances. Also assess the Commissioner's 2026 controller-registration circular and cross-border transfer rules for Japan/Singapore regions.

Official sources:
- [2026 reprint of Act 709](https://pdp.gov.my/wp-content/uploads/2026/10/Akta-709-cetakan-semula-2026-BI.pdf)
- [P.U. (B) 522/2024 Gazette](https://www.pdp.gov.my/ppdpv1/wp-content/uploads/2024/12/PENETAPAN-TARIKH-PERMULAAN-KUAT-KUASA.pdf)
- [Commissioner FAQ](https://www.pdp.gov.my/en/faq/)
- [DPO guideline](https://www.pdp.gov.my/ppdpv1/wp-content/uploads/2025/08/JPDP-FSB-190824-DPO-PCP-ENG-TC.pdf)
- [Application and Non-Application of the Act](https://www.pdp.gov.my/en/akta/application-and-non-application-of-the-act/)
- [Circular No. 1/2026](https://www.pdp.gov.my/en/akta/personal-data-protection-commissioners-circular-no-1-2026-registration-of-data-controllers/)
- [Cross-Border Transfer Guidelines](https://www.pdp.gov.my/en/akta/personal-data-protection-guidelines-on-cross-border-transfer-of-personal-data-cbpdt/)

Decision: privacy/legal gate remains open. Do not expand tracking or add remote avatar requests pending qualified review.


### Follow-up staging evidence and achievement RPC validation

A read-only aggregate query against the separate Staging project found one completed Advanced Flashcards Recall session in sentence presentation mode, but it had 9 incorrect and 1 unanswered item; it is not a clean achievement example. Staging has no EducationTile Endless sessions or attempts. Production also has no examples of either target mode.

The Production complete_my_flashcard_game_impl RPC treats unanswered cards as mistakes, records both counts, and returns the existing result for duplicate completion requests. Thus Queen sweep can be enforced using a completed Advanced session with zero incorrect and zero unanswered items across any supported recall presentation (word, definition, translation, mixed, sentence).

The Production EducationTile RPC sets Endless target rounds to 100, increments successful_rounds only on correct attempts, increments mistake_count on incorrect/red tiles, and stores ordered attempt records. The finalized plan's cumulative Perfection and within-session streak semantics map directly to those server-owned records.

No staging test session was created or modified; successful unlock paths remain a later controlled staging test.


### Current Production performance capture initiated

Because the old performance workflow is pinned to the retired U3.2 preview, a separate read-only workflow was added on branch chore/u3.4-phase0-performance-baseline and opened as PR #33: https://github.com/WhiteWingCat/swiftdictionary/pull/33.

Workflow run #47617440549 has:
- passed runner/Lighthouse setup;
- passed exact deployed build verification for u3.3-games-feedback-04 at https://swiftdictionary.pages.dev/;
- begun collecting 12 mobile and 12 desktop Lighthouse runs.

The performance artifact has not completed/been inspected yet. PR #33 changes only a GitHub Actions workflow; it does not modify application code, Supabase, or Production. Do not merge it or claim Phase 0 complete until the run and artifact are verified.
