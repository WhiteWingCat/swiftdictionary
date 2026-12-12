# 2026-12-12 — U3.6 English word-family audit and expansion batch 08

## Owner direction

Continue substantial word-family discovery across the entire searchable English Dictionary. Include valid suffix/prefix derivations, irregular relationships and transparent compounds where both terms already exist in the searchable catalogue. Do not stop at the original Dictionary headword target. Do not force inflectional forms into Word Family when they belong in the separate Word Forms section.

## Application baseline and result

- Repository: `WhiteWingCat/swiftdictionary`.
- Application branch: `u3.6-phase6-games-expansion`.
- Exact application head: `2eb0973de9eab8e95892fbfc15adea4d41d60bf9`.
- Searchable English Dictionary remains **2,414 headwords**.
- Word Family increased from **219 families / 609 distinct member words** to **229 families / 632 distinct member words**.
- This batch adds **10 new families / 20 member links** and extends three existing families with **3 further links**. Total net addition: **10 families / 23 distinct member links**.
- No Dictionary headwords or family-only definition records were added.

## New families

- Noise / noisy — adjective formed with `-y`.
- Risk / risky — adjective formed with `-y`.
- Luck / lucky — adjective formed with `-y`.
- Emotion / emotional — adjective formed with `-al`.
- Worth / worthwhile — transparent compound adjective.
- Home / homework — transparent compound noun.
- Rain / rainfall — transparent compound noun.
- Earth / earthquake — transparent compound noun.
- Class / classroom — transparent compound noun.
- Side / sidewalk — transparent compound noun.

## Existing families extended

- Work now includes workplace.
- Water now includes waterfall.
- Rain now also includes rainbow (in addition to rainfall).

The catalogue already used compound members in groups such as Water/Waterproof, Market/Supermarket, Come/Outcome and Take/Undertake. The additions follow that established model. Inflectional `-ing` forms such as timing were deliberately excluded from Word Family because they belong in Word Forms.

## Implementation

- Updated `data/english-word-families-u3-6.js`.
- Refreshed Dictionary detail asset cache key to `wf34`.
- Updated `tests/english-dictionary-detail.test.mjs` to require at least 229 families / 632 distinct member words and assert the new relationships.
- Structural source check: **229 unique family IDs / 632 unique member words**, with no duplicate IDs or member words.
- Focused family tests verify all new members resolve to existing searchable headwords or complete family detail records.

## Validation status

- Exact-head English Dictionary / Lessons / Daily Learning validation [#48948371108](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48948371108) **passed**.
- Exact-head U3.6 Games workflow [#48948371102](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48948371102): syntax checks, Flashcard/Quiz/EducationTile validators and all focused U3.6 Games content tests **passed**. Targeted Chromium Flashcards/Games regression was still **in progress** at this checkpoint; do not claim it passed until the workflow completes.
- Earlier batch-07 and batch-08 intermediate heads are superseded by this exact head. Do not transfer their results to the current head.

## Release and data boundaries

- No Supabase Staging or Production writes or migrations.
- No PR, main merge, Pages preview/deployment or Production release.
- Main remains untouched; application changes stay on the existing U3.6 feature branch.
- AI-assisted/curated content remains draft; independent native-speaker review is not claimed.
- Continue reviewing the full 2,414-headword catalogue for uncategorised family relationships and incomplete groups.

## Exact recovery point

- Application branch: `u3.6-phase6-games-expansion`.
- Application head: `2eb0973de9eab8e95892fbfc15adea4d41d60bf9`.
- Changed application files: `data/english-word-families-u3-6.js`, `js/languages/english-dictionary-detail.js`, `tests/english-dictionary-detail.test.mjs`.
