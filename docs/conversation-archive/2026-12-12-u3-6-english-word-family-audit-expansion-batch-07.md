# 2026-12-12 — U3.6 English word-family audit and expansion batch 07

## Owner direction

Continue the full-catalogue English word-family audit in substantial batches. Keep adding legitimate derivations to existing families as well as creating new groups; the 2,414-headword Dictionary target is not a stop condition. Do not claim that suitable relationships are exhausted until repeated audits support that conclusion.

## Application baseline and result

- Repository: `WhiteWingCat/swiftdictionary`.
- Application branch: `u3.6-phase6-games-expansion`.
- Exact application head: `819c846c0ac97dc0df75f0675dec308a4d5c8797`.
- Searchable English Dictionary remains **2,414 headwords**.
- Word Family remains at **219 curated families**, now with **609 distinct member words** (up from 606).
- This batch extends **3 existing families with 3 valid dictionary headwords**. No new family groups, Dictionary headwords or family-only definition records were created.

## Existing families extended

- Apply now includes appliance — noun derivation with y-to-i spelling change.
- Manage now includes management — noun formed with `-ment` and spelling adjustment.
- Simple now includes simplification — noun formed through the `-ification` derivation.

These links were found in a further full-catalogue candidate sweep after the prior batch. They were checked against the canonical searchable English Dictionary before inclusion.

## Implementation

- Updated `data/english-word-families-u3-6.js`.
- Refreshed Dictionary detail asset cache key to `wf29`.
- Updated `tests/english-dictionary-detail.test.mjs` to require at least 219 families / 609 distinct member words and assert all three extensions.
- Structural source check: **219 unique family IDs / 609 unique member words**, with no duplicate IDs or member words.
- Focused family test verifies each member resolves to an existing searchable headword or a complete family detail record.

## Validation status

- Exact-head U3.6 Games content validation [#48947906040](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48947906040) was in progress at archive creation. Syntax, focused content tests and targeted Chromium Flashcards/Games regression must complete before claiming validation.
- The previous batch-06 head is superseded by this additive family extension. Do not transfer its test result to this head.

## Release and data boundaries

- No Supabase Staging or Production writes or migrations.
- No PR, main merge, Pages preview/deployment or Production release.
- Main remains untouched; application changes stay on the existing U3.6 feature branch.
- AI-assisted/curated content remains draft; independent native-speaker review is not claimed.
- Continue checking uncategorised derivatives and incomplete families throughout the full 2,414-headword catalogue.

## Exact recovery point

- Application branch: `u3.6-phase6-games-expansion`.
- Application head: `819c846c0ac97dc0df75f0675dec308a4d5c8797`.
- Changed application files: `data/english-word-families-u3-6.js`, `js/languages/english-dictionary-detail.js`, `tests/english-dictionary-detail.test.mjs`.
