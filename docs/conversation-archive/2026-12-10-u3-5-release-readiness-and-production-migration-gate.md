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



## Owner authorization and Production execution — 2026-12-10

The owner explicitly approved the Production release sequence, including (1) all three U3.5 migrations, (2) promotion of the approved Chinese Quiz content, (3) keeping the 180 EducationTile additions pending, and (4) merging PR #42 after migrations. The owner specifically reiterated that Live Supabase migrations must precede the main merge, as required by MDR development rules.

### Live Supabase migrations — APPLIED BEFORE MAIN MERGE

Production project `pzymiesazmpyvnfvsbsc` received these migrations sequentially, each reporting success:

| Migration | Live migration version |
|---|---|
| `u3_5_chinese_lessons_batch01` | `20261210093259` |
| `u3_5_chinese_lessons_batch02` | `20261210093424` |
| `u3_5_chinese_quiz_selected_translation_language` | `20261210093428` |

Read-only post-application verification confirms:
- Chinese permanent Lessons: **72 active** (24 Beginner / 24 Intermediate / 24 Advanced), up from 17. The two catalogue batches contributed 55 previously absent IDs.
- Both private Chinese Quiz implementation functions exist with `SECURITY DEFINER`, empty `search_path`, no anon EXECUTE privilege and authenticated EXECUTE privilege.
- No rollback was required.

### Approved Quiz content promotion — APPLIED AND VERIFIED

The committed authoring pack and database row inventory were reconciled before import. An earlier PR draft had overstated new zh→en rows as 497. The committed zh→en authoring JSON contains 585 questions total: 145 preserved baseline items and **440 new approved** questions. The zh→ms authoring JSON contains **585 new approved** questions. The correct promotion was therefore 440 zh→en + 585 zh→ms, not 497 + 585.

The approved records were copied from isolated Staging into Live in bounded batches, preserving their question IDs, revisions, private options/answer keys, pinyin, explanations, approval timestamps and provenance fields. No baseline rows were overwritten. Post-import Production counts:
- zh→en: **648 approved** question IDs/rows (208 existing approved baseline + 440 new).
- zh→ms: **648 approved** question IDs/rows (63 existing legacy + 585 new).
- The old zh→en retired revisions remain retired; the 88 older Staging draft revisions were not promoted.

### Preserved EducationTile review boundary

- Production EducationTile remains **2,160 approved questions**.
- The 180 U3.5 EducationTile additions (60 per zh→en/ms/zh pair) remain Staging preview/pending-review and were not promoted.

### Security and release-file updates

- Production critical security advisor findings after migration: **none**.
- Two pre-existing warnings remain: leaked-password protection is disabled; and the existing authenticated `public.confirm_my_age_eligibility()` SECURITY DEFINER function warning. Neither warning was introduced by U3.5; no Auth setting was changed.
- Updated release-branch `README.md` and `data/release-notes.json` to report the actual Production migration/content state and the corrected 440/585 Quiz counts.
- Updated PR #42 description with the completed Production migration and content-promotion evidence.

### Current merge checkpoint

- Release branch `release/u3.5-phase8-preview`, PR #42, current head after README/What's New updates: `144ac4afb28f23d9fedddf299282c93af71557d6`.
- PR #42 still targets `main` and remains draft pending exact-head CI reconciliation after the release-note-only commits.
- The 3034ea2 application head passed all active release-relevant checks (30/30 Related Words/Node, 33/33 Chinese Dictionary, 6/6 U2.7 filters, 23/23 Phase 7, 13/13 Games/EducationTile, 47/47 Flashcards/Recall, 22/22 English Dictionary/Collections, local authenticated Quiz/Auth/RPC, ACL/allowance and Pages/build-routing). The obsolete Workers Builds integration remains retired and is not a gate.
- On the new 144ac4f head, Pages, build routing, general validation and Phase 5 content validation passed; the Chromium Games/Flashcards, Quiz DB/Auth-RPC, Chinese Dictionary, U2.7 filters, Phase 7, ACL and English Dictionary workflows were still running at the time of this archive update. Reconcile their exact-head conclusions before merge.
- **No merge to `main` or Production Cloudflare Pages deployment has occurred yet.** The required Live Supabase migrations and Quiz content promotion are complete and verified first. Next: finish exact-head CI, mark PR #42 ready, squash-merge to `main`, then verify the merge-triggered Cloudflare Pages Production deployment and perform live smoke checks.


## Main merge and Production deployment — 2026-12-10

- PR #42 was marked ready and squash-merged successfully into `main`.
- Merge commit: `5f62f10e7d2f10e5211d9cf5128f520c2e0b108f`.
- Verified `main` pointed to the merge commit and PR #42 reported `merged=true`.
- The Cloudflare Pages Production check for the merge commit completed **successfully**. Cloudflare project is `swiftdictionary`; the successful check links to deployment `7eebe92b-c4f1-43a1-b9cd-77cab5310361`.
- The README release-status paragraph was then updated on `main` to record PR #42's merge, pre-merge Supabase migration/content sequence, current Production inventory and Cloudflare deployment success. That status-only README commit is `301997e3d8ee9efa7c27f57a975c6e68663d0035`; it triggered a second Cloudflare Pages deployment, which was still in progress at the time of this archive update. Both Cloudflare Pages Production deployments are now verified successful.
- A direct HTTP/browser smoke check of `https://swiftdictionary.pages.dev` could not be completed from the available web/runtime environment (the web fetcher reported the site inaccessible and the container could not resolve external DNS). This is recorded as **Not Run / environment blocked**, not as a successful live browser test. The Cloudflare Pages deployment checks are the verified deployment evidence.
- The repository also triggered its automatic `pages build and deployment` GitHub workflow. A separate Workers Builds check reported success for the `swiftdictionary-testing` service after the README-only commit. These are separate from Cloudflare Pages production deployment and are not used as the site's production-host evidence; retain Cloudflare Pages as the production host per the project rule.
- No further Supabase changes were made after the successful migrations and Quiz import. Production still has 72 active Chinese Lessons, 648 approved zh→en Quiz rows, 648 approved zh→ms Quiz rows and 2,160 approved EducationTile questions; the 180 EducationTile additions remain pending in Staging.
