# 2026-12-02 — U3.3 Phase 4 staging preview playability

## Owner request
After the active-game RPC permission hotfix, the owner could enter Games but saw: “EducationTile is being prepared for this language pair. It will become playable when the question bank is ready.” The owner requested that staging preview be made genuinely playable.

## Diagnosis
The staging bank contains 720 EducationTile rows across all six supported language pairs, with 30 per Q/T/L/B type in each pair and 10 per type/difficulty. All rows intentionally remain `status='preview'` and `review_status='pending'`. Start/present/answer RPCs already accept both approved and preview rows. The Games overview readiness query still counted only `status='approved'` rows, so the 720 `status='preview'` records were invisible to the availability calculation and the UI received `available=false`. The `preview_only` and `review_status` values are informational UI metadata; they should remain visible and must not block starting a preview session.

## Staging-only fix
Applied migration `20261202013906_u33_phase4_enable_staging_preview_playability` to staging project `ivatvkfrtifgfheeaelj`. It updates only `private.get_my_games_overview_impl()` to report a loaded staging preview bank as playable (`available`, `playable`, `staging_preview`) and avoids the production approval gate in the staging UI response. It retains the per-language-pair and per-difficulty completeness checks and preview question counts.

**No question rows were approved or changed.** The underlying 720 rows remain `status='preview'`, `review_status='pending'`; no production project, main branch, or production Pages deployment was touched.

## Repository
Matching migration committed to `u3.3-phase-4-content-pipeline`:
`f6b94a4ad0427b0998290b830c278ea01cef3670`.

## Verification / remaining
- Staging migration applied successfully; ledger version `20261202013906`.
- The bank completeness rules remain in the overview function and game-start function.
- Owner should hard-refresh the staging preview and confirm the Games hub unlocks and a round starts. Browser gameplay and end-to-end UI confirmation remain outstanding.
