# U3.5 Phase 4 — Chinese Quiz content expansion and verification (2026-12-09)

## Owner request and governing decisions

The owner initiated Phase 4 after Phase 3 Chinese Lessons was closed and requested that the Chinese Quiz content be expanded in as large a batch as practical.

Required project references were read before implementation:
- Master Development Record, Section 2 standing development rules.
- U3.5 development plan, including Phase 4 exit criteria.
- Latest Phase 3 closeout record and conversation archive index.
- Existing Chinese Quiz draft pack, curriculum map, validator, Quiz runtime contract and U3.1 Chinese/Malay typed-question migrations.

Relevant owner decisions retained:
- AI-assisted Chinese linguistic content is marked approved for live community review; owner and friends will review it on the live website and provide corrections. This is not a claim of independent human/native-speaker review.
- Do not change Production or Staging data without explicit approval.
- Do not deploy or merge to `main` without explicit approval.
- The Phase 3 lesson catalogue is the content dependency for Phase 4. Phase 3 must be merged/released before Phase 4 questions are imported or activated.
- The existing Chinese–Malay typed-question path must not be silently replaced or modified while its source/live status is being reconciled.

## Branch and recovery point

- Application branch: `u3.5-phase4-chinese-quiz`.
- Created from current `main` at `c9bf5ce7345c1bda1ae724d98067cc1b597d7730`.
- Final application head: `de878a1ee1467d0dde94e3f0435ab2b3bb84eba4`.
- Phase 3 source dependency: `u3.5-phase3-chinese-lessons` at `5ea355f5ef0a2601de786875b41d2888c4628dba`.
- At final feature verification, the branch was 30 commits ahead of `main` and 0 behind. During archive publication, the archive file was briefly created on `main` because the documentation-branch selector was omitted; it was immediately deleted and recreated on `docs/master-development-record`. The current `main` tree contains no internal archive or MDR changes and is byte-for-byte tree-equivalent to its pre-correction base; the two create/delete commits have no net file effect. They account for the feature branch now comparing as 30 commits ahead and 2 behind `main`. No website runtime files were changed by that correction. The Phase 4 changed files are limited to Quiz authoring/validation/docs/tests/workflow and Pages build-artifact hygiene. No Quiz application runtime, authentication, session, allowance, saved-progress or database runtime file was changed.
- No PR opened, no merge to `main`, no Staging/Production database write and no manual Pages deployment initiated.

## Content delivered

The original Chinese Quiz draft bank contained 145 questions. The consolidated bank now contains **585 questions**, with the original 145 records preserved byte-for-byte and **440 new questions** added.

| Question category | Original | New | Total |
|---|---:|---:|---:|
| Knowledge | 128 | 220 Pinyin recognition | 348 |
| English-to-Chinese translation | 17 | 110 vocabulary + 110 sentence | 237 |
| **Total** | **145** | **440** | **585** |

All 55 lessons added in Phase 3 now have eight additional Quiz items each:
- Four Pinyin-recognition questions with Chinese-only prompts and tone-marked Pinyin answer choices. The prompt deliberately omits the target Pinyin so the reading is not revealed.
- Two English-to-Chinese vocabulary questions.
- Two English-to-Chinese sentence translation questions.

The curriculum map covers all **72 permanent Chinese lessons**, with 24 Beginner, 24 Intermediate and 24 Advanced lessons. Question distribution:

| Difficulty | Knowledge | English-to-Chinese |
|---|---:|---:|
| Beginner | 112 | 75 |
| Intermediate | 112 | 81 |
| Advanced | 124 | 81 |
| **Total** | **348** | **237** |

Every new question has four distinct options, a valid answer key, lesson/objective mapping, Pinyin where appropriate, explanations, and source provenance. All 440 additions carry:
- `contentStatus: "approved"`
- `reviewBasis: "ai_assisted_owner_approved_for_live_review"`
- Original SwiftDictionary content provenance.

The JSON import pack remains `status: "draft"`. The metadata records the owner's content-review decision; it does not itself authorize a database import. The validator's normal SQL export remains draft-only. No SQL migration was created or applied in this phase.

## Implementation files

- `content/quiz/questions.zh-en.draft.json` — consolidated 585-question Chinese/English pack.
- `content/quiz/curriculum-map.zh.json` — 72-lesson map and Pinyin, vocabulary-translation and sentence-translation objectives.
- `content/quiz/README.md` — authoring, status, distribution and release safeguards.
- `scripts/quiz/validate-chinese-question-bank.mjs` — validates 72 lesson mappings, 24/24/24 difficulty coverage, per-new-lesson 4/2/2 question coverage, answer keys, distractor uniqueness, prompt leakage, Pinyin and owner-review metadata. It explicitly allows empty `prompt_pinyin` for English translation prompts and null for Pinyin-recognition prompts.
- `tests/quiz/chinese-phase4-bank.test.mjs` — content count, coverage, option/key integrity, same-language/English-pair contract and legacy zh-ms source audit.
- `tests/browser/u3-5-chinese-quiz-content.spec.js` — mocked browser rendering for Chinese–Chinese Pinyin items and Chinese–English sentence translation items.
- `tests/build/cloudflare-prunes-draft-content.test.mjs` — proves that a Cloudflare Pages preview build removes draft Quiz answer keys.
- `.github/workflows/u3-5-phase4-chinese-quiz.yml` — focused CI with path filters.
- `build.sh` — removes `content/quiz` for **all** Cloudflare Pages builds, including non-main preview builds. The question source contains answer keys and is authoring/CI material, not a runtime asset. A repository search found no application runtime reference to the draft JSON path.

## Chinese–Malay legacy content audit

The 3.1 source migration `supabase/migrations/20261129111915_swiftdictionary_update_3_1_quiz_typing_alternate_translation_content.sql` contains **60 unique direct zh-to-ms fill-blank rows**, 20 per difficulty, and explicitly updates those 60 rows to `status='approved'`.

The earlier U3.5 Phase 1 inventory note stated 63 rows. The source migration confirms 60, leaving a three-row discrepancy. The 60 source rows are not changed by Phase 4. The staging-only QA RPC is read-only and selects approved rows; it is not an approval/update operation. No live Supabase query was made, so whether the migration has been applied and whether the associated lesson catalogues are active remains unverified. No new zh-ms content was authored in this Phase 4 batch; the 585-question expansion is the zh-en bank plus Chinese–Chinese Pinyin-recognition questions. The legacy zh-ms typed fill-blank path remains separate.

## Validation and test evidence

Final focused workflow: [#48258029244](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48258029244), passed on final head `de878a1ee1467d0dde94e3f0435ab2b3bb84eba4`.

- **Passed:** Chinese Quiz validator — 585 total questions, 72 lesson origins, 24/24/24 lesson distribution and all per-lesson coverage rules.
- **Passed:** 8/8 Node tests, including the Pages preview artifact-hygiene test and the 60-row Chinese–Malay source migration audit.
- **Passed:** original 145 question records compared byte-for-byte against `main`.
- **Passed:** 13/13 focused Chromium browser checks — 11 existing Quiz layout/responsive checks and two mocked Chinese–Chinese / Chinese–English content-rendering checks.
- **Passed:** JavaScript syntax checks and `bash -n build.sh`.
- **Not run:** authenticated local-Supabase end-to-end Quiz session tests. The new bank remains a draft and was not imported; Quiz runtime/session/authentication code was not changed. The browser content tests are mocked rendering checks, not a live authenticated session.
- **Not run:** full application regression, Staging preview review, live Supabase validation, Production deployment or manual live-user linguistic review. These are not implied by the focused passing tests.

Two early CI failures were corrected before final verification:
1. The validator identified repeated Chinese prompts for generic example stems across lessons. The stems were disambiguated with lesson-specific Chinese topic labels.
2. The validator detected five English answer-hint substrings inside topic names used in Pinyin prompt translations (for example, a word occurring as a substring of a topic label). The Pinyin prompt translation was made generic while the Chinese prompt remains topic-specific.
3. Intermediate runs were cancelled by the workflow's cancel-in-progress policy as subsequent fixes were pushed. The final run above completed successfully; these cancellations are not application failures.

## Legal, privacy, licensing and operational risk review

- The new question stems, explanations and distractors are original SwiftDictionary content derived from the project's own Phase 3 lessons. No third-party question bank, textbook passage, proprietary corpus or dictionary extract was copied.
- Pinyin uses standard Mandarin romanisation. No external translation service, new paid service or recurring-cost dependency was introduced.
- The new content contains no user personal data. It introduces no new analytics, tracking, account processing, authentication flow, payment/consumer feature or cross-border personal-data transfer. Malaysia PDPA exposure from this content-only change is low; this is a risk assessment, not legal advice or a compliance certification.
- Existing age, privacy, account-isolation, saved-session and subscription controls are unchanged.
- AI-assisted linguistic accuracy has not been independently certified. The owner has approved the content for live community review; errors should be corrected from owner/friend feedback before future content refreshes.
- Draft question JSON includes answer keys. The Pages build now removes `content/quiz` from preview and Production artifacts, and the automated artifact test passes. This prevents static publication of the authoring pack; the live Quiz continues to rely on its existing secure server-side answer-key handling.

## Release boundary and remaining risks

- No Supabase migration/import or live database write.
- No Staging or Production data change.
- No main merge, release tag, PR or manual deployment.
- The Phase 4 bank references 55 lesson IDs that exist on the Phase 3 feature branch but are not yet in `main`. Release order must be Phase 3 lesson catalogue/migration first, then Phase 4 question-bank import. Do not import or activate the questions before that dependency is satisfied.
- The 63-vs-60 zh-ms inventory discrepancy and live application status remain open for a later read-only database audit.
- Human/native-speaker review remains part of the later owner-directed live-community review and U3.5 Phase 6 linguistic QA.
- Phase 7 cross-feature translation, responsive, accessibility, performance and privacy verification remains later work.
- Phase 8 Staging review and release authorization remains a separate owner-controlled gate. Do not show a Staging preview until requested.

**Phase 4 exit gate: COMPLETE for the approved content/authoring scope.** Question-bank coverage, validator checks, original-bank preservation, mocked content rendering, focused Quiz browser regression and Pages draft-artifact hygiene all passed. Authenticated live session behaviour and database availability remain untested because the bank was not imported and the runtime was unchanged.

**Next planned phase:** Phase 5 — Chinese Flashcards and EducationTile expansion.
