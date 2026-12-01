# SwiftDictionary U3.3 — Phase 3/4 staging-preview readiness preflight

Date: 2026-12-01

## Scope and recovery point

Reviewed the latest Master Development Record, Update 3.3 EducationTile plan, current Phase 3/4 conversation archives, the u3.3-phase-4-content-pipeline branch, all six committed draft packs, the latest content-validation workflow and the approved staging Supabase project.

- Phase 3 frontend implementation and automated regression are complete at 502138ddaa49cab18e5835584cdac817297b9f80.
- Phase 4 feature branch head: 41371b834eef5238118647fb27f39f28968c356e.
- Latest successful content CI: [46644841084](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46644841084), run against content/validator commit 0284d173d01eef3bc134f63a79598684e98d7dc5. The later branch commit only updates the authoring documentation.
- Staging project: ivatvkfrtifgfheeaelj (SwiftDictionary Indie Staging), active/healthy, ap-southeast-1.

## Six-pack inventory verification

Read all six JSON packs directly from the feature branch and independently checked counts, difficulty distribution, source attribution, question IDs, Q/T answer-field shapes, accepted-answer presence, review state, learning/support prompt duplicates, translated option uniqueness and cross-pack reuse-source identity.

| Learning → support | Total | Q/T/L/B | Original | Reused |
|---|---:|---:|---:|---:|
| English → Chinese | 120 | 30 each | 96 | 24 |
| English → Malay | 120 | 30 each | 96 | 24 |
| Chinese → English | 120 | 30 each | 96 | 24 |
| Chinese → Malay | 120 | 30 each | 96 | 24 |
| Malay → English | 120 | 30 each | 96 | 24 |
| Malay → Chinese | 120 | 30 each | 96 | 24 |
| **Total** | **720** | **180 each** | **576** | **144** |

- Each type has 10 Beginner, 10 Intermediate and 10 Advanced items per pair.
- 720 question IDs are unique.
- 144 reused source identities are unique across the six pairs.
- No normalized learning-language or support-language prompts are duplicated within a pair.
- No malformed Q/T structures, missing accepted-answer arrays, invalid answer-language codes or unexpected review states were found by the independent preflight.
- All 720 rows remain review.status: pending. The independent audit is structural and is not a substitute for human linguistic/pedagogical review.

## Staging schema and import-readiness findings

Read-only inspection of staging confirms:

- The Phase 2 EducationTile tables exist in the private schema, with RLS enabled.
- private.educationtile_question_bank currently contains 0 rows.
- The question-bank table has status values constrained to draft/approved/retired and an approved_at timestamp.
- The question-bank table does not currently have a source_revision column, while every reused draft row carries source_revision in its authoring pack. An import that silently drops this value would break the required source provenance. A staging migration/schema update must add and validate this field before any import.
- The DB column topic_id is the destination for the pack's topic metadata and needs a stable topic-ID mapping (not an uncontrolled free-text insert).
- Draft pack review metadata is deliberately not represented as approval in the DB. Do not map pending drafts to approved or populate approved_at.

The current staging migration ledger is 120 entries, latest 20261201082220. No migration or SQL write was performed during this preflight.

## Security and advisor observations

- All six EducationTile private tables have RLS enabled and no direct policies. This is consistent with their private-schema/server-RPC access pattern; public RPC wrappers are SECURITY INVOKER and executable by authenticated but not anon.
- Supabase Security Advisor flags the existing public confirm_my_age_eligibility() function as SECURITY DEFINER. Its body explicitly requires auth.uid() and writes only the calling user's age-confirmation row; this is an existing owner-authorized pattern, not changed here.
- The advisor also reports leaked-password protection disabled; this was previously explicitly declined by the owner and is not re-opened in this task.
- Unused-index INFO notices are expected before EducationTile usage and do not justify removing indexes.
- No Health Advisor findings were returned.

## Staging-preview readiness

**Status: NOT YET READY for a playable EducationTile preview.** The implementation is complete and all six draft packs are structurally complete, but there are two separate gates:

1. Human review and explicit approval of language naturalness, answer keys, Q distractors, L/B ambiguity and teaching value. No generated draft is to be auto-approved.
2. A reviewed staging import path that preserves source_revision, uses stable topic IDs, keeps draft/approved states distinct, and imports only explicitly approved rows.

The existing frontend is expected to keep EducationTile gated while the approved bank is empty. Do not bypass that gate or seed unreviewed content merely to make the preview playable.

Phase 5 release validation still needs authenticated staging JWT/API gameplay and manual assistive-technology/device acceptance. Automated Phase 3 CI passed, but mock browser gameplay is not real JWT/PostgREST validation.

## Actions deliberately not taken

- No Supabase writes, migrations, draft imports or approval-state changes.
- No production database/data changes.
- No main write, merge, pull request or deployment.
- No Cloudflare Pages preview or staging preview was created.
- No question was marked reviewed or approved.

## Next exact steps

1. Complete the human review of all 720 draft questions; record rejected/revised items and revisions without changing approval state prematurely.
2. Add the staging-only source_revision schema support and a deterministic topic-ID mapping through a reviewed migration; apply it only to the staging project.
3. Implement/run a dry-run import validator against the actual staging table contract, then import only explicitly approved content after separate approval.
4. Re-check readiness counts for all six directional pairs and difficulty bands through the authenticated overview RPC.
5. After preview authorization, run real JWT/API gameplay, full cross-feature regression and manual accessibility acceptance.

Production, main, Cloudflare Pages and deployment remain untouched.