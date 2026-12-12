# 2026-12-12 — U3.6 English word-family audit and expansion batch 06

## Owner direction

Continue large-batch auditing of the full searchable English Dictionary. Keep adding valid derivational relationships and filling incomplete existing families; do not stop at the original Dictionary expansion target or an arbitrary Word Family count. Do not report exhaustion until repeated full-catalogue sweeps find no remaining suitable relationships.

## Application baseline and result

- Repository: `WhiteWingCat/swiftdictionary`.
- Application branch: `u3.6-phase6-games-expansion`.
- Exact application head at this checkpoint: `430420ee4efdf561b4be75478e2b6566462b1f18`.
- Searchable English Dictionary remains **2,414 headwords**.
- Word Family increased from **216 families / 600 distinct member words** to **219 families / 606 distinct member words**.
- This batch adds **3 new curated families / 6 distinct member links**. No Dictionary headwords or family-only definition records were added.

## New families

- Describe / description — noun derivation with spelling change.
- Complain / complaint — irregular noun derivation with stem and spelling change.
- Behave / behaviour — noun derived from behave; `behaviour` is the British English spelling.

The family audit avoids claiming a suffix where the relationship is better described as irregular derivation or spelling variation.

## Implementation

- Updated `data/english-word-families-u3-6.js`.
- Refreshed the Dictionary detail asset cache key to `wf28`.
- Updated `tests/english-dictionary-detail.test.mjs` to require at least 219 families / 606 distinct members and assert all three relationships.
- Structural source check: **219 unique family IDs / 606 unique member words**, with no duplicate IDs or member words.
- The focused test verifies every family member is either a complete family-detail record or an existing searchable English Dictionary headword.

## Validation status and correction trail

- The first CI attempt caught a missing comma between the Apology family and the new Describe family. The separator was corrected before this exact-head checkpoint.
- The family label for `behaviour` was clarified to avoid presenting `-our` as a standalone suffix; it is a British English spelling of the noun derived from `behave`.
- The final exact-head U3.6 Games content workflow `48947799730` was queued/in progress when this archive was written. Its syntax and focused-content test steps must complete, followed by the targeted Chromium Flashcards/Games regression. Record the terminal status in the MDR after completion.
- Earlier batch-05 exact-head content validation completed its focused U3.6 Games content tests successfully; its Chromium regression was still in progress at the time of the later batch-06 changes. Do not transfer that earlier result to this new head.

## Release and data boundaries

- No Supabase Staging or Production writes or migrations.
- No PR, main merge, Pages preview/deployment or Production release.
- Main remains untouched; application changes stay on the existing U3.6 feature branch.
- AI-assisted/curated content remains draft; independent native-speaker review is not claimed.
- Continue reviewing all 2,414 searchable headwords for uncategorised derivatives, incomplete existing families, prefixes/suffixes, irregular stem changes and UK/US spelling relationships.

## Exact recovery point

- Application branch: `u3.6-phase6-games-expansion`.
- Application head: `430420ee4efdf561b4be75478e2b6566462b1f18`.
- Changed application files: `data/english-word-families-u3-6.js`, `js/languages/english-dictionary-detail.js`, `tests/english-dictionary-detail.test.mjs`.
