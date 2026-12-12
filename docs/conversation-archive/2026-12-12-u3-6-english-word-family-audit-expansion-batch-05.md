# 2026-12-12 — U3.6 English word-family audit and expansion batch 05

## Owner direction

Continue substantial batches of English Word Family auditing and additions. Do not treat the original Dictionary headword target or any intermediate family count as a completion threshold. Keep auditing the full searchable catalogue and report exhaustion only after repeated full-catalogue reviews find no further valid relationships.

## Application scope and baseline

- Repository: `WhiteWingCat/swiftdictionary`.
- Application branch: `u3.6-phase6-games-expansion`.
- Exact application head at this checkpoint: `2c993f656d151533fb6890dab1a6cc3a79ba3e51`.
- Searchable English Dictionary remains **2,414 headwords**.
- Word Family increased from **205 families / 575 distinct member words** to **216 families / 600 distinct member words**.
- This batch adds **11 new families / 23 member links** and extends two existing families with **2 further links**. Total net addition: **11 families / 25 distinct member links**.
- No Dictionary headwords or family-only definition records were added. Every new family member must resolve to an existing searchable headword.

## New family groups

- Respond / response — irregular related noun with a stem change.
- Prove / proof — irregular derivation with stem and spelling change.
- Argue / argument — noun formation with spelling change.
- Permit / permission — noun formation with consonant doubling and stem change.
- Reduce / reduction — `-tion` derivation with final-e deletion.
- Introduce / introduction — `-tion` derivation with final-e deletion.
- Explain / explanation — `-ation` derivation with stem change.
- Qualify / qualification — `-ation` derivation with y-to-i spelling change.
- Profession / professional — `-al` adjective formation.
- Simple / simplify — `-ify` verb formation with final-e deletion.
- Apology / apologize / apologise — US `-ize` and UK `-ise` variants with y-to-i spelling change.

## Existing families extended

- Charge now includes discharge (`dis-` prefix).
- Contribute now includes contribution (`-tion` noun derivation with stem change).

The batch continues the previous audit's approach: include genuine derivational relationships and irregular stem changes, but do not force lookalikes into a family. A candidate sweep also identified non-catalogue words (including artistic and scientific); these were deliberately excluded rather than creating family-only entries or silently expanding the headword list.

## Implementation

- Updated `data/english-word-families-u3-6.js`.
- Updated Dictionary detail asset cache key from `wf26` to `wf27`.
- Updated `tests/english-dictionary-detail.test.mjs` to require at least 216 families / 600 distinct member words and assert the new relationships.
- Current catalogue structural check: **216 unique family IDs / 600 unique member words**, with no duplicate family IDs or member words.
- The focused family test also verifies that each non-family-detail member resolves to a searchable English Dictionary headword.

## Validation and correction trail

- The first automated run caught a missing comma between the final prior family and the new groups. The separator was corrected.
- A subsequent family integrity test correctly rejected `artistic` because it is not a searchable headword. The candidate review also confirmed `scientific` is not in the active catalogue. Both were removed; no new headwords were created to accommodate them.
- An intermediate test run used a new member-count floor before the final two links had reached the tested head; this was a commit-order/checkpoint mismatch, not a catalogue integrity defect. The exact final head now sets the floor to 600.
- U3.6 Games content validation on the final exact head `2c993f656d151533fb6890dab1a6cc3a79ba3e51` was queued/in progress when this archive was drafted. Record the final result below after the run completes.
- U3.6 English Dictionary / Lessons / Daily Learning validation on the immediately preceding content-identical family head completed successfully. The Games workflow additionally runs `tests/english-dictionary-detail.test.mjs` and the focused Flashcards/Quiz/EducationTile content checks plus targeted Chromium regression.

## Release and data boundaries

- No Supabase Staging or Production writes or migrations.
- No PR, main merge, Pages preview/deployment or Production release.
- Main remains untouched. Application changes remain on the existing U3.6 feature branch.
- Content is AI-assisted/curated draft material; independent native-speaker review is not claimed.
- Continue the complete 2,414-headword audit, including families that already exist but remain incomplete and further prefix/suffix, irregular derivation and UK/US spelling relationships.

## Exact recovery point

- Application branch: `u3.6-phase6-games-expansion`.
- Application head: `2c993f656d151533fb6890dab1a6cc3a79ba3e51`.
- Changed application files: `data/english-word-families-u3-6.js`, `js/languages/english-dictionary-detail.js`, `tests/english-dictionary-detail.test.mjs`.
