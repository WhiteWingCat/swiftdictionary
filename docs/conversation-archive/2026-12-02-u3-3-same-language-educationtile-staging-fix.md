# SwiftDictionary U3.3 — same-language EducationTile staging compatibility

Date: 2026-12-02  
Status: Same-language staging content imported and structurally verified; authenticated browser gameplay remains to be confirmed  
Application branch: `u3.3-phase-4-content-pipeline`  
Staging project: `ivatvkfrtifgfheeaelj` only

## Owner requirement

Support same-language pairs as first-class valid selections: English→English, Chinese→Chinese and Malay→Malay. Do not infer that the learner must choose a different translation language. Preserve cross-language behaviour and do not relabel translated text as native same-language content.

## Findings

- The staging EducationTile backend already validates the selected learning and translation codes independently and queries exact language pairs; the start and question-presentation RPCs accept both `approved` and staging `preview` rows.
- The staging question bank contained the six cross-language pairs only. Each pair had 120 preview rows, 30 each Q/T/L/B and 10 per type/difficulty. The three same-language pairs had no rows, so the readiness gate correctly blocked launch.
- The game runtime already prefers the learning prompt, hint and explanation, falling back to support-language text only when present. Same-language records therefore need no fabricated support translation.
- The staging bank and app were not changed in Production.

## Same-language content added

Created three separate draft packs:
- `content/educationtile/en-en.draft.json`
- `content/educationtile/zh-zh.draft.json`
- `content/educationtile/ms-ms.draft.json`

Each contains 120 course-native EducationTile questions: 30 Q, 30 T, 30 L and 30 B; 10 of each type in each difficulty band. Items are adapted from existing EducationTile-original learning-language material across that course's support-language packs, deduplicated by normalized learning prompt within each same-language pack. They are not relabelled Quiz/Lesson reuse. Translation prompt/explanation/hint fields are null/omitted; Q options contain only learning-language text. All rows remain pending human review.

The same-language validator now permits equal language codes only when support-language fields are absent, and enforces native-only provenance (no Quiz/Lesson reuse) for those packs. Cross-language packs retain required support-language fields and the 80/20 source mix. Added validator tests for acceptance of native same-language packs and rejection of fabricated translation fields. The cross-pack audit now expects nine pairs and checks same-language support-field cleanliness.

## Staging seed and verification

Updated `ops/staging/educationtile-preview-seed.sql` to include all 1,080 preview rows (720 cross-language + 360 same-language) and executed it against the staging project only.

Post-seed query verified all nine pairs at:
- 120 rows per pair
- 30 each Q/T/L/B
- `status='preview'`
- `review_status='pending'`
- `approved_at IS NULL`

For each same-language pair, all 120 rows have null translation prompt/explanation and no Q option `translation_text`. No row is marked approved. Existing six cross-language pairs remain populated and retain their support translations.

## Remaining verification

- GitHub Actions content-validation workflow should be checked on the latest feature branch head; the final validator, schema, test and cross-pack audit edits were committed after the first pack-generation attempts.
- The same-language packs have structural inventory checks; human linguistic, answer-key, distractor and pedagogical review remains pending.
- A real authenticated staging session is required to confirm the Games hub readiness response and play a round for all three same-language pairs. Do not fabricate a JWT or claim browser gameplay passed without this.
- Continue the wider U3.3 compatibility audit across Dictionary, Lessons, Quiz and Games, preserving all cross-language behaviour.
- Production, `main`, Production Supabase, Cloudflare Pages deployment and release approval remain untouched.

## Recovery point

Continue on `u3.3-phase-4-content-pipeline`. Recheck the branch head and the EducationTile Content Validation Actions run before further changes. The staging bank currently contains 1,080 preview rows across nine pairs; the same-language additions remain pending review.


## Final validation after the first staging seed

The first content CI run exposed one duplicate Malay prompt shared across two difficulty bands. The Malay pack was corrected by replacing the duplicate with a distinct native Malay prompt; the staging seed was refreshed and the stale row removed. A subsequent GitHub Actions run 46792207729 completed successfully: all 14 validator tests passed, all nine packs passed, inventory reported 1,080 questions, and the cross-pack audit reported nine of nine complete pairs, no missing pairs and no shared reused source identities.

The final staging Games overview payload intentionally keeps `preview_only=true` and `review_status='pending'` while setting `available=true` and `playable=true`. This lets the UI show the “STAGING PREVIEW · PENDING HUMAN REVIEW” badge and “Play Preview” action while preserving the explicit not-approved warning. The owner can test the preview, but these questions are not production-approved.

Post-seed staging query confirms all nine pairs have 120 rows each, 30 per Q/T/L/B, all preview/pending and no approved timestamps. For same-language rows, all 120 per pair have null translation prompt/explanation and no option translation text. The superseded Malay duplicate row count is zero.

The latest application branch head after documentation updates is `d44992a55f6950dce9cec9f4324508924d77ca03`. The latest CI success run was on `fd154d9cf6c147a26d21b3cdab0fe2d27b185ab2`, and passed the 14 tests, all nine pack validations, inventory report and cross-pack audit after the provenance metadata refinement. The subsequent commits only refreshed the staging seed and documentation. No production/main/production Pages change was made.


## Provenance refinement

The same-language packs are explicitly documented as adaptations of existing EducationTile-original material from the same learning course's cross-language packs, not 360 newly authored questions. Each item records its exact source pair and source question ID in the draft's `adapted_from` object; the staging seed mirrors this to `review_notes.adapted_from`. Post-seed query verified 120/120 provenance records for each same-language pair, with no missing source IDs. This preserves source traceability while ensuring no support-language translation is presented as native same-language text.
