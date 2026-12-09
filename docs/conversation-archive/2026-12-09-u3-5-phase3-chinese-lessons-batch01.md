# 2026-12-09 — U3.5 Phase 3 Chinese Lessons batch 01

## Scope completed

Owner requested batch-based implementation rather than one lesson at a time. This first tranche therefore adds 24 lessons in a single catalogue update.

### Catalogue totals

| Difficulty | Before | Added | Current |
|---|---:|---:|---:|
| Beginner | 7 | 17 | 24 |
| Intermediate | 5 | 7 | 12 |
| Advanced | 5 | 0 | 5 |
| **Total** | **17** | **24** | **41** |

The catalogue now contains **256 practice questions**.

### New lesson coverage

Beginner:
- Family and relationships; daily routines; food and meals; shopping and prices; clothing and colours; transportation; weather and seasons; calendar and appointments; school and study; home and rooms; hobbies and free time; body and health; directions and location; requests and asking for help; describing people; places around town; phone and digital communication.

Intermediate:
- Measure words for everyday objects; directional complements; result complements; past experiences with 过; sequencing events; cause and effect; degree complements with 得.

Each new lesson includes bilingual Chinese/pinyin/English text blocks, explanations, points, examples, common mistakes and six four-option practice questions with answer indices.

### Supporting implementation

- Added Malaysian Malay support translations for all 24 new lesson IDs. Translation records follow the current resolver contract (topic, title, summary, explanation).
- Bumped lazy content cache versions for `data/chinese-lessons.js` and `data/languages/malay-lesson-translations.js`.
- Added additive allowlist migration draft: `supabase/migrations/20261209150000_u3_5_chinese_lessons_batch01.sql` (24 rows). This migration has not been applied to any environment.
- Updated `tests/update-2-7-0/check-chinese-lessons.mjs` for 41 lessons / 256 questions, Malaysian Malay translation coverage and the base plus additive allowlist migrations.

### Validation evidence

Validated committed branch files:
- JavaScript syntax parsed for lesson catalogue, Malay translation source, content loader and test validator.
- 41 unique lesson IDs; no duplicate IDs.
- Every Chinese text block includes non-empty pinyin and English support.
- Each lesson meets explanation/example/mistake/practice minimums.
- Every practice has four options and a valid answer index.
- Malay support translation exists for all 41 Chinese lesson IDs.
- All 41 IDs appear in the base migration or additive Phase 3 migration.
- No structural validation issues remained.

GitHub Actions and browser regression have **not yet been run or verified** for this batch. The work is not represented as CI-passing.

## Remaining Phase 3 work

31 further lessons are needed to reach 72: 12 Intermediate and 19 Advanced (final balanced distribution 24 / 24 / 24). Continue in substantial batches, not one-by-one.

## Safety and release state

- Feature branch: `u3.5-phase3-chinese-lessons`.
- No migration applied to Supabase Staging or Production.
- No Staging data changes or preview.
- No main merge or Production deployment.
- Human linguistic review remains a later Phase 6 gate under the owner's approval for AI-assisted drafts to be reviewed by the owner/community on the live website.
