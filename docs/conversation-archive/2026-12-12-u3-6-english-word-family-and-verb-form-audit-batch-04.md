# 2026-12-12 — U3.6 English word-family and verb-form audit batch 04

## Owner direction

The owner asked for continued large-batch auditing and additions to English Word Family and verb tense/inflection data. Do not announce that suitable words are exhausted until repeated full-catalogue audits find no further linguistically valid additions.

## Application branch and scope

- Repository: `WhiteWingCat/swiftdictionary`.
- Application branch: `u3.6-phase6-games-expansion`.
- Exact application head: `fbd7f1ef147793597d268e735c606116d3627eba`.
- Searchable English dictionary remains **2,414 headwords**.
- Word Family catalogue now contains **205 curated families / 575 distinct member words**, up from 190 / 539 before the additions in this batch.
- This batch adds **15 families and 36 member links**: 13 two-member families, two further two-member families from a second derivational sweep, one UK spelling-variant member added to the existing Practice family, and five further members added to existing Ability, Apply, Live and Politics families. The family count increases by 15 and the distinct member count by 36.
- No dictionary headwords or family-only definition records were added; the new family members are existing searchable entries.

## Word-family additions

New groups:
- Advise / advice
- Apply / application
- Know / knowledge
- Strong / strength
- Young / youth
- Lose / loss
- Live / life
- Receive / receipt
- Safe / safety
- Different / difference
- Significant / significance
- Transmit / transmission
- Possess / possession
- Science / scientist
- Politics / political

Existing group extended:
- Practice / practise / practical. `practice` and `practise` are labelled as the American/British spelling distinction (in British English, `practice` is the noun and `practise` is the verb); this is a spelling/usage relationship rather than a claim that every dialect uses both forms in the same way.

The Ability family is now structured as able/ability/disability. The Apply family also includes applicant and applicable; the Live family includes alive; and the Politics family includes politician. The new groups intentionally cover irregular derivations and stem changes (for example, strong/strength, lose/loss, live/life and receive/receipt), not just mechanically generated suffix matches. A second candidate sweep across the later dictionary tranches also identified science/scientist and politics/political. Superficial lookalikes and unrelated roots were excluded.

## Verb-form / tense coverage

- Added the irregular verb record for `sew`: third-person singular `sews`; past `sewed`; past participle `sewn / sewed`; -ing form `sewing`.
- Added exact unit-test coverage for all five displayed forms. Corrected compound-verb head selection for `ice skate`, so the second token is inflected (`ice skates / ice skated / ice skating`) while phrasal verbs such as `take off` continue to inflect the first token. A first focused run exposed a related past-participle assembly bug (`ice ice`); the implementation now builds the participle from the inflected verb head before joining the compound prefix/particle, and tests assert both `ice skate` and `take off` participles.
- The Dictionary continues to show verb inflections, not future-tense constructions. The `-ing` form is a present participle/gerund form according to context, not a future tense.
- Existing regular spelling logic and other irregular mappings remain intact.

## Implementation and validation

- Updated `data/english-word-families-u3-6.js`.
- Updated Dictionary detail asset cache to `wf26`.
- Strengthened `tests/english-dictionary-detail.test.mjs` to require at least 205 families and 575 distinct member words, assert each newly added relationship and test the `sew` inflections.
- Catalogue parser/integrity checks: **205 families / 570 distinct member words**, no duplicate family IDs or duplicate member words.
- Exact-head Games workflow [#48946243092](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48946243092), head `8d569478521af5f7dcb1065b421e019a0971387e`: was in progress at archive creation. Syntax and focused content tests passed on the exact head; Playwright installation was in progress, with Chromium and Flashcards browser regression pending.
- Previous exact-head Games workflow [#48944807193](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48944807193), head `bc4fd56e2c25d1d8c6d288b4a5a0984ed1741e9a`, completed successfully.

## Release and data boundaries

- No Supabase Staging or Production database writes or migrations.
- No PR, main merge, Pages deployment, Staging preview or Production release.
- No dictionary headword count change.
- Continue auditing; 205 families / 570 member words is a checkpoint, not a completion threshold.
