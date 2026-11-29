# SwiftDictionary Update 3.1 — pre-merge verification and remaining release gates

**Date:** 29 November 2026  
**Feature branch:** `feature/update-3.1-phase-5-content`  
**Feature head:** `a3885cc8362c0795dcd4aa7ad3a834095ca44c84`  
**PR:** [#22](https://github.com/WhiteWingCat/swiftdictionary/pull/22), open and unmerged  
**Documentation branch:** `docs/master-development-record`

## Request and scope

The owner requested that the latest Master Development Record, conversation archive, development rules and U3.1 plan be read before completing remaining work ahead of merge. This checkpoint records a fresh review of the plan, current PR, latest feature commit, CI, staging migration ledger, typed-question content integrity and security boundaries.

## Current implementation and verification

The existing U3.1 implementation is complete through Phase 7 pre-merge hardening. It includes:
- Shared one-blank typing interaction for Lessons and Quiz, with deterministic English, Simplified Chinese and Malaysian Standard Malay validation.
- 441 approved Quiz typing questions and 441 private answer keys across seven supported session/translation pairs.
- Server-side Quiz answer evaluation, private immutable answer snapshots and completed-session review.
- Full-sentence and complete-expression content; Chinese pinyin and translation alignment.
- Owner feedback fixes for duplicate/contextual prompts, full answer length, submitted-vs-expected review, editable in-memory answer draft, localized save confirmation and the Isabella example-name correction.
- Accessibility improvements for labelled Lesson question groups, live feedback, focus visibility/reduced motion, and What's New focus trapping/restoration.
- README staging-candidate notes and versioned What's New 3.1.0 content on the feature branch.

Latest verified workflow evidence:
- U3.1 workflow `46248630655`: Lesson typing 13/13, Quiz typing 19/19, architecture/content/accessibility 155/155 — success.
- Cloudflare build-routing guard `46248630724` — success.
- Cross-version latest-head workflows: U2.3 `46248630649`, U2.5 `46248630632`, U2.6 `46248630651`, U2.7 `46248630650`, U2.9 `46248630660` — all success.
- Broad Quiz database foundation workflow `46248630645`: PostgreSQL foundation and Local Supabase Auth/RPC integration jobs both completed successfully.
- Cloudflare Pages latest recorded deployment succeeded at https://27ccc8ab.swiftdictionary.pages.dev; stable branch preview is https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev.

## Fresh staging verification

Read-only inspection of staging project `ivatvkfrtifgfheeaelj` confirmed:
- All 23 standard U3.1 migration source files are represented in the staging migration ledger.
- `private.quiz_question_bank`: 441 approved `fill_blank` rows.
- All 441 have exactly one `{{blank}}` marker in both learning and translation prompts.
- All 441 corresponding private answer-key rows exist; zero orphan keys.
- Zero approved Chinese-course typed questions are missing prompt pinyin.
- The two staging-only answer-revealing QA helper RPCs have EXECUTE revoked from both `anon` and `authenticated`.
- No `anon` or `authenticated` direct table grants exist on private-schema tables; neither role can SELECT either typed-answer-key table. `anon` has no USAGE on the private schema. `authenticated` retains schema USAGE for the existing RPC-wrapper architecture but has no direct table grants.
- Staging Health Advisor returned no findings. Security Advisor still reports 12 INFO notices for private tables with RLS/no policies and the previously deferred leaked-password-protection WARN. The latter was explicitly deferred by the owner and was not changed.

The connected tools could not read the PostgREST `db_schemas` configuration value (the database setting was not exposed through SQL). Therefore the owner must verify in the Supabase Dashboard that `private` is excluded from Data API exposed schemas. The absence of direct grants is verified but is not a substitute for checking the exposed-schema configuration.

## Production isolation

Read-only production checks against project `pzymiesazmpyvnfvsbsc` confirmed:
- Latest production migration remains `20261129024527 / swiftdictionary_update_3_0_1_malay_course_runtime`.
- No U3.1 migration is recorded in production.
- Production currently has no deployed Edge Functions.
- No production schema, data, Auth settings, Edge Functions, Cloudflare settings or `main` changes were made during this checkpoint.

Staging has `delete-account` Edge Function v3, but production account deletion is therefore not operational. Do not describe it as live or promise it in public legal copy until a separately approved production deployment and end-to-end test are completed.

## PR update

Updated PR #22's description to reflect the final CI and staging evidence and to list the outstanding gates accurately. PR #22 remains open, unmerged and review-only. Its base remains `main` at `a303ed30cce32f271e10369783caa45103e579ae`; its head remains `a3885cc8362c0795dcd4aa7ad3a834095ca44c84`.

## Remaining gates — not implementation tasks to silently bypass

1. **Owner runtime acceptance:** owner tests the current preview on a real browser/device, including Chinese IME candidate confirmation, multi-character/multi-word/full-sentence answers, answer save/edit, submitted-vs-expected review, course/translation switching, mobile layout, keyboard and assistive technology.
2. **PostgREST exposure:** owner verifies the Data API exposed schemas exclude `private` in Supabase Dashboard.
3. **Malaysia/international legal review:** Malaysian counsel assesses Act 709 applicability/lawful bases, Regulation 3(3) for 16–17-year-olds, DPO/controller obligations, Section 129 cross-border transfer arrangements and Terms enforceability. Full DPIA, Privacy Notice and Terms remain working drafts, not legal clearance.
4. **Governance approvals:** controller identity/contact route, external mailbox verification, retention periods, privacy-request process and incident-playbook rehearsal need owner approval/completion.
5. **Production account deletion:** production has no Edge Function; staging-only v3 must not be represented as production capability. Separate explicit approval and staging cascade/session testing are required before production deployment.
6. **Staging QA cleanup:** remove the temporary staging-only personal-test exemption/QA allowlist when owner QA is complete.
7. **Release authorization:** obtain explicit owner approval before merging. Any required Live Supabase migration must be separately approved, applied and verified before the dependent production `main` update. No production action is authorized by this checkpoint.

## Recovery point

- Application branch: `feature/update-3.1-phase-5-content`
- Feature head: `a3885cc8362c0795dcd4aa7ad3a834095ca44c84`
- PR #22: open, unmerged, review-only
- Staging project: `ivatvkfrtifgfheeaelj`
- Preview: https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev
- Production main: unchanged at `a303ed30cce32f271e10369783caa45103e579ae`
- Production Supabase: unchanged; no U3.1 migrations applied

**Conclusion:** Technical implementation, automated regression, staging migration coverage and the checks available through the connected database tools are complete. The update is not yet authorized for merge/release because owner runtime acceptance, PostgREST exposed-schema confirmation, legal/privacy approvals, staging QA cleanup and explicit release approval remain outstanding.
