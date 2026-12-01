# SwiftDictionary U3.3 — Phase 4 staging preview ready

Date: 2026-12-01

## Outcome

Human linguistic review is not a prerequisite for the staging preview. All six directional draft packs are now loaded into the isolated staging database as playable preview content while remaining explicitly pending human review.

- Phase 3 implementation remains complete at `502138ddaa49cab18e5835584cdac817297b9f80`.
- Phase 4 feature branch: `u3.3-phase-4-content-pipeline`.
- Draft PR: [#29 — U3.3 Phase 4 EducationTile staging preview](https://github.com/WhiteWingCat/swiftdictionary/pull/29). It remains draft and is not merged.
- Cloudflare Pages branch preview: [https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev](https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev).
- Latest confirmed successful Cloudflare preview build at commit `eabf2602415a9e2ddf12fa51673e49814467bd90`, deployment check `142675206681`.
- The preview branch build is pinned by `build.sh` to the isolated staging Supabase project `ivatvkfrtifgfheeaelj`.

## Staging content state

- 720 total questions imported; 120 in each of six directional pairs.
- Each pair contains 30 Q, 30 T, 30 L and 30 B questions, with 10 per difficulty per type.
- 576 original and 144 reused; 144 distinct reused source identities.
- All 720 rows have `status='preview'`, `review_status='pending'`, and `approved_at IS NULL`.
- Zero rows are production-approved.
- `source_revision` is preserved for all 144 reused records. Topic labels are preserved and mapped to stable language-prefixed topic IDs.
- The game start, question presentation, answer submission and Games overview RPCs accept preview rows. The existing server-side answer evaluation remains authoritative; answer keys are not sent with question presentation.
- Games overview reports `preview_only`, `review_status` and per-pair preview count. Games UI displays a clear pending-review staging badge, a 120-question count for the selected pair and the question ID during preview play.

## Production and static asset safeguards

- The Phase 4 schema migration contains DDL/RPC changes only. The manual staging seed is stored separately at `ops/staging/educationtile-preview-seed.sql`, outside `supabase/migrations`, so it cannot be automatically applied to Production.
- `build.sh` pins every non-main Pages branch to staging and Production `main` to Production.
- Pages artifacts remove the internal `ops` directory and `content/educationtile` draft JSON to prevent staging SQL and draft answer keys from being served as static assets.
- No Production Supabase writes, main merge, production Pages deployment or Cloudflare configuration changes occurred.

## Validation status

- The six-pack structural/content validation workflow previously passed (run `46645132124` / `46644841084`).
- Six-pack content validation passed (run `46645132124`). Full Phase 3/4 frontend validation passed (run `46656722173`): EducationTile/Games/Flashcards syntax, staging/production Pages routing and artifact pruning, static Games contracts, Games hub browser smoke, U3.2 page-lifecycle regression and existing Flashcards browser regression. Real authenticated staging gameplay and owner review remain outstanding.
- Cloudflare Pages confirmed successful preview deployment. The browser-based workflow uses mocks; real authenticated staging sign-in/gameplay and owner device/language review still need to be performed on the preview URL.

## Next

1. Owner signs in to the branch preview and tests all six course/translation pairs and the Beginner/Intermediate/Advanced/Endless modes.
2. Owner records linguistic, answer-key, distractor and teaching-value feedback using the visible preview question IDs.
3. Apply corrections to draft packs, rerun the full content validation, and re-import changed preview rows while keeping `review_status='pending'` until the owner explicitly approves them.
4. Complete the remaining automated browser regression and Phase 5 authenticated staging/accessibility validation.
5. Only after review and explicit release approval should reviewed content be promoted to approved status and the PR considered for merge.

Phase 4 authoring is complete and its staging preview is ready. Human review remains open; Phase 4 is not marked fully complete or production-released.
