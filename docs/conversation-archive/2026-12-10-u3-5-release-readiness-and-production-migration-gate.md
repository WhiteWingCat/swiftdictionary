# U3.5 release readiness and Production migration gate — 2026-12-10

## Owner direction and required reading

The owner asked to read the latest Master Development Record, the standing development rules first, the current U3.5 plan and relevant conversation archives, then indicated readiness to merge U3.5 to `main`.

Reviewed:
- MDR Section 2, Standing Development Rules, in full.
- `docs/UPDATE-3.5.0-DEVELOPMENT-PLAN.md`, especially Phase 8 and its explicit Production authorization boundary.
- Phase 8 staging preview, remediation, Related Words enrichment and Chinese example-Pinyin archives.
- Current `main`, release branch, PR #42, PR #46, exact candidate checks and Pages preview.
- Live Supabase and isolated Staging migration ledgers and read-only Production content counts.

The standing rule is unchanged: Production migrations and deployment require explicit owner authorization. The owner's readiness-to-merge direction is recorded; the Production database prerequisite is separately surfaced for confirmation.

## Release branch consolidation

- PR #46, `fix/u3.5-related-translation-artifacts`, was squash-merged into `release/u3.5-phase8-preview` as commit `9008b80fc7137547c3c9a0cc9a6304bad0b00e16`.
- This consolidates the final Related Words artifact, provenance/quality corrections, Chinese example Pinyin fallback and 1,676-example regression into the release branch. PR #46 did not target `main`.
- Updated `README.md` and `data/release-notes.json` on the release branch to include the Related Words and Pinyin completion, first-route loading correction, and explicit Staging-vs-Production content boundaries.
- Clarified that the 585-question Chinese Quiz packs are prepared and activated in Staging, not yet imported/promoted in Production; the 180 EducationTile additions remain Staging preview/pending-review. The existing Production EducationTile bank remains 2,160 approved questions.
- Current release branch / PR #42 head: `2a0826918106e883504a216c4bf0a1a46a52a6dc`. PR #42 remains draft/open against `main`; `main` is unchanged at `4428bf4f1dbff204eca97caf8aa384942cfa7beb`.
- Current Cloudflare Pages preview deployed successfully for the candidate: https://10d57425.swiftdictionary.pages.dev; branch alias https://release-u3-5-phase8-preview.swiftdictionary.pages.dev.
- PR #42 description was refreshed with the candidate, preview, deliverables, verification references and Production migration boundary.

## Phase 8 content and regression status

- Related Words lexicon: 2,116 complete records (2,115 CC-CEDICT + 1 FMLD), 57 contextual overrides, with pinyin and en/zh/ms translations. 3,119/3,506 legacy rows resolve (89.0%); 387 unresolved/ambiguous rows remain hidden rather than guessed. Full-model Argos regeneration is not claimed; the committed deterministic artifact was validated directly.
- Chinese example Pinyin audit: all 1,676 examples are covered; the renderer safely suppresses incomplete readings rather than showing partial pinyin. Exact-candidate Chromium run #48507091031 passed 18/18; artifact/provenance and Node run #48507090979 passed 30/30.
- Phase 8 prior exact-candidate checks passed: candidate responsive regression 23/23; Chinese Dictionary 30/30; Games/EducationTile 13/13; Flashcards/Recall 47/47; local Supabase Auth/RPC and authenticated Quiz integration.
- Latest consolidated release-head CI at `2a0826918106e883504a216c4bf0a1a46a52a6dc` (checkpoint):
  - Passed: Cloudflare Pages deployment, Cloudflare build-routing guard, generic validation, Phase 5 content validation, U3.5 Phase 7 candidate regression, Chinese Dictionary static/Chromium checks, U2.7 Chinese filter checks and U2.9 English Dictionary QA.
  - In progress at checkpoint: Quiz database foundation/local Auth-RPC integration, Chinese Dictionary focused workflow, Games/Flashcards Chromium regression, ACL migration regression.
  - The separate Malay support generator job was skipped because its source inputs were unchanged; this is expected.
- No latest-head CI failure was observed at this checkpoint; remaining workflows must be reconciled before merge.

## Production Supabase read-only audit

Projects:
- Production: `SwiftDictionary`, ref `pzymiesazmpyvnfvsbsc`, region `ap-northeast-1`.
- Staging: `SwiftDictionary Indie Staging`, ref `ivatvkfrtifgfheeaelj`, region `ap-southeast-1`.

Staging contains the three U3.5 migrations:
1. `20261209150000_swiftdictionary_u3_5_chinese_quiz_selected_translation_language`
2. `20261209150000_u3_5_chinese_lessons_batch01`
3. `20261209153000_u3_5_chinese_lessons_batch02`

Production does not contain any of these versions. Read-only Production counts show:
- 17 active Chinese permanent lesson catalogue entries (Staging has 72).
- 208 approved zh→en Quiz rows (plus 133 retired zh→en rows).
- 63 approved zh→ms legacy fill-blank rows; no approved zh→ms knowledge/chinese_translation bank is currently present.
- 2,160 approved EducationTile rows (720 Chinese pair rows).
- Staging has 497 new zh→en rows and 585 zh→ms rows active for review; 88 older zh→en draft revisions remain draft because newer approved revisions already exist. None of these new rows is imported into Production.

Migration effects reviewed:
- The two lesson migrations add the 55 missing Chinese permanent lesson catalogue IDs, bringing the catalogue from 17 to 72.
- The selected-translation migration replaces two private Chinese Quiz RPC implementations to filter by selected support language; it revokes broad execute grants and grants the private implementation functions to authenticated only.
- These are additive/catalogue and function-replacement operations; no table drops or destructive row deletes are present. They have passed Staging application and authenticated session tests.
- No Production migration, write, content import, approval/promotion or configuration change was performed.

## Current release boundary and next action

- PR #42 is still draft/open and targets `main`; no merge has occurred.
- The three U3.5 Production migrations are a prerequisite to releasing the matching 72-lesson catalogue and selected-language Quiz RPC behaviour. They must not be applied until the owner explicitly approves the Production database action.
- The 497 zh→en and 585 zh→ms active Quiz rows and the 180 EducationTile additions remain separate content-promotion decisions; do not silently promote them as a side effect of the code merge.
- Human/native linguistic review remains a post-main community-review activity; no native-speaker certification is claimed. The 387 unresolved Related Words rows remain hidden.
- Privacy/legal publication readiness remains deferred; the internal Privacy Notice is unpublished and has no legal clearance.
- Next: obtain explicit owner authorization for the three Production migrations and for promotion of the 497 zh→en and 585 zh→ms Quiz rows; keep the 180 EducationTile additions pending. Apply only the approved Production changes before merging, then merge PR #42 and verify the Cloudflare Pages Production deployment only within the owner's release authorization.

