# 2026-12-09 — U3.5 Phase 3 Chinese Lessons batch 02 and 72-lesson content target

## Scope completed

The owner requested large batches rather than implementing lessons one at a time. Batch 02 adds the remaining **31 lessons in one catalogue update**, completing the approved content target.

### Final catalogue totals

| Difficulty | Baseline | Batch 01 | Batch 02 | Final |
|---|---:|---:|---:|---:|
| Beginner | 7 | 17 | 0 | 24 |
| Intermediate | 5 | 7 | 12 | 24 |
| Advanced | 5 | 0 | 19 | 24 |
| **Total** | **17** | **24** | **31** | **72** |

- Total practice questions: **442**.
- Malaysian Malay support translations: **72/72 lesson IDs**.
- Additive database allowlist drafts: **55 new lesson IDs** across batch 01 and batch 02.

### Batch 02 coverage

Intermediate:
- ba construction; bei passive; conditionals; concession and contrast; simultaneous actions; degree comparison; duration and frequency; modal particles; topic-comment structure; aspect contrast; potential complements; verb-object collocations.

Advanced:
- formal/informal register; polite requests; hedging and certainty; argument structure; evidence and sources; media literacy; idioms in context; four-character expressions; nuanced synonyms; text cohesion; reporting views; formal email; workplace communication; academic explanation; editing precision; practical problem solving; cultural context; integrated reading; independent opinion writing.

Each lesson follows the established object schema and includes paired Chinese, tone-marked pinyin and English support, explanations, points, examples, common mistakes and six four-option practice questions. New-batch correct-answer positions are varied rather than always placed in the first option.

### Supporting implementation

- Added Malaysian Malay support translations for all 31 new IDs in `data/languages/malay-lesson-translations.js`.
- Updated lazy-loader cache versions to `3.5.0-p2` for Chinese Lessons and Malay lesson translations.
- Added `supabase/migrations/20261209153000_u3_5_chinese_lessons_batch02.sql` with 31 new allowlist rows. Together with batch 01's 24 rows, all 55 new lesson IDs are covered.
- Updated the focused Chinese Lessons validator to assert 24 lessons and expected question counts at each difficulty, 72 total, 442 practices, Malay translation presence and both additive migrations.

### Structural validation evidence

Validated committed branch source:
- Counts: 24 Beginner / 24 Intermediate / 24 Advanced = **72 total**.
- Practices: **442**.
- Malay translation records: **72**.
- Additive migration rows: **55**.
- All lesson IDs unique; all new IDs covered by migration drafts.
- All bilingual blocks have non-empty Chinese, pinyin and English.
- Each lesson has explanations, examples, mistakes and at least six practice questions.
- Every practice has four options and an in-range integer answer index.
- Answer positions are varied for newly added practice questions.
- JS syntax parsed for catalogue, Malay translations, loader and test validator.
- No structural issues found by the custom branch-content validator.

**Not yet verified:** GitHub Actions CI and browser regression. These must not be represented as passing. The full test script has been updated but no workflow run is available at this checkpoint.

## Phase 3 remaining exit work

The 72-lesson content capacity target is achieved, but Phase 3 is not closed until:
1. The repository's focused Node test and full relevant CI workflow execute successfully.
2. Browser QA covers Chinese Lessons navigation, rendering, practice, course and translation selector refresh, same-language pairs, saved progress/resume and responsive desktop/mobile behaviour.
3. The two additive migration drafts receive review and are applied only after explicit owner approval; no migration has been applied.
4. Regression logs and MDR/plan/archive evidence are complete.

## Release safety

- Application branch: `u3.5-phase3-chinese-lessons`.
- Documentation branch: `docs/master-development-record`.
- No Supabase migration applied to Staging or Production.
- No Staging preview/data change, main merge or Production deployment.
- Human linguistic review remains a later Phase 6 gate under the owner's AI-assisted live-community-review policy.
