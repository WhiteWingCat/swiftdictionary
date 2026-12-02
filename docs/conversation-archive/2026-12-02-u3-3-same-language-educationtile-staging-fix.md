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
