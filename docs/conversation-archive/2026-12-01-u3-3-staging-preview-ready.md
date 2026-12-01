# SwiftDictionary U3.3 — Staging preview ready

Date: 2026-12-01

## Outcome

**The U3.3 EducationTile staging preview is deployed and ready for owner-led human linguistic and pedagogical review.** Human review is not a prerequisite to the preview; all preview content remains pending and unapproved.

- Draft PR: [#29 — U3.3 Phase 4 EducationTile staging preview](https://github.com/WhiteWingCat/swiftdictionary/pull/29). It remains open and in draft; it has not been merged.
- Feature branch: `u3.3-phase-4-content-pipeline`.
- Preview branch URL: https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev
- Latest immutable deployment URL: https://fff0eb9a.swiftdictionary.pages.dev
- Preview commit: `eabf2602415a9e2ddf12fa51673e49814467bd90`.
- Cloudflare Pages check for that commit: completed successfully; latest commit and branch preview URLs are confirmed in the check-run.
- Full frontend regression: [GitHub Actions run 46656722173](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46656722173), conclusion `success`. Runtime syntax, Pages staging/production routing and artifact pruning, static Games contracts, Games hub browser smoke, U3.2 page lifecycle, and existing Flashcards regression all passed.
- Six-pack content validation: [run 46645132124](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46645132124), conclusion `success`.

## Staging data verification

Read-only verification against the isolated SwiftDictionary Indie Staging project (`ivatvkfrtifgfheeaelj`) confirms:

- 720 question-bank rows are present.
- All 720 have `status='preview'` and `review_status='pending'`.
- Zero rows are approved.
- All six directional pairs contain 120 rows each.
- Each pair has 30 Q, 30 T, 30 L and 30 B questions, with 10 per difficulty band for every type.
- Source provenance is complete: original rows have no source revision; reused Lesson/Quiz rows retain a positive exact source revision.
- Every row has a deterministic topic ID and topic label.
- No staging import was executed as part of this readiness confirmation; the staging preview inventory and migrations were already present in the staging project. A redundant migration attempt was rejected because its named constraint already existed; catalog and migration-ledger checks confirmed the Phase 4 migrations were already applied. No data was changed by that rejected attempt.

## Preview isolation and content safety

- `build.sh` explicitly pins every non-main Pages build to the isolated staging Supabase URL and staging publishable key; it ignores mismatched preview environment overrides.
- Production builds require and validate the production Supabase URL and publishable key.
- The build removes `ops/` and `content/educationtile/` from the Pages output, so the staging seed SQL and authoring JSON (including answer keys) are not public assets.
- Games hub displays `STAGING PREVIEW · PENDING HUMAN REVIEW`, states that the questions are not approved for Production, and changes the EducationTile action to `Play Preview`.
- During preview gameplay the UI exposes the preview question ID to help the owner identify feedback items.
- Runtime preview support accepts only the separate `preview` status in the staging bank. The database review state remains `pending`; no auto-approval was performed.
- Production database, `main`, production Pages deployment and Cloudflare project settings were not changed.

## Remaining owner-led validation

1. Open the branch preview URL and sign in using the staging environment's supported authentication flow.
2. Test all six course/support-language pairs and Beginner/Intermediate/Advanced/Endless modes.
3. Review Q/T/L/B prompts, answers, distractors, hints, explanations and language naturalness; report issues using the displayed preview question IDs.
4. Verify the expected Games allowance, session resume/abandon behaviour, history and mobile/desktop layout with a real staging account.

Phase 4 is **ready for human review in staging**, not linguistically approved or released. Keep PR #29 as draft and do not merge to `main` until owner review and the subsequent release gate are complete.

## No production release

No production database changes, `main` merge, Cloudflare Pages production deployment, or Workers deployment occurred.