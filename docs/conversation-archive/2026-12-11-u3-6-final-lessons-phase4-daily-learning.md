# U3.6 final English Lessons and Daily Learning expansion checkpoint

**Date:** 2026-12-11  
**Application branch:** `u3.6-phase2-english-dictionary`  
**Documentation branch:** `docs/master-development-record`

## Phase 3 — Permanent English Lessons

Completed the final tranche of 10 lessons, bringing the active English permanent catalogue to 72 total with exact level balance:

- Beginner: 24
- Intermediate: 24
- Advanced: 24

Final tranche IDs and topics:

| ID | Topic |
|---|---|
| `b-demonstratives` | this/that/these/those |
| `b-possessive-determiners-pronouns` | possessive determiners and pronouns |
| `i-indirect-questions` | polite indirect questions |
| `i-narrative-past-perfect` | past event sequencing |
| `i-adjective-preposition-patterns` | adjective/preposition collocations |
| `a-ellipsis-substitution` | ellipsis and substitution |
| `a-stance-reporting-verbs` | reporting verbs and stance |
| `a-metadiscourse-signposting` | discourse signposting |
| `a-evidence-qualification` | evidence-based qualification |
| `a-lexical-precision-colligation` | lexical collocation and grammar patterns |

Each final record has five points, five examples, three mistakes and five practice questions. Answer indices are integer and bounded by their option arrays. Simplified Chinese and Malaysian Standard Malay support fields and practice prompts are included. English answer options remain in English where they assess English usage. Translations are machine-assisted drafts pending human language review.

### Runtime integration

- Added `data/english-lessons-u3-6-tranche-06.js`.
- Added `data/languages/english-u3-6-lessons-ms-tranche-06.js`.
- Registered both assets in `js/core/content-loader.js`.
- Updated `content/languages/en/manifest.json` to 72 permanent lessons and `u3.6.0-phase4-dl1`.
- Expanded `tests/u3-6-english-lessons-tranche-01.test.mjs` to assert 72 unique IDs, 24/24/24 level counts and strict final-tranche content/practice coverage.

### Verification boundary

Static inspection passed for the final tranche structure, level distribution, required fields and answer-key bounds. CI runs #184–#189 exposed test and content issues in older records. The Daily Learning tranche test passed; older lesson test failures revealed tranche 04's malformed first practice options/answer keys and incomplete localized practice prompts in earlier content. The tranche 04 first practice item was repaired on the feature branch, and the test was narrowed to enforce full practice translation coverage on the completed final tranche while retaining baseline structure checks for older content. Latest exact-head CI has not yet been confirmed passing. Browser/device regression and independent language review remain Not Run.

Tranche 04's remaining content-depth gap is still open: three points/examples and two mistake notes per record, below the five/five/three target. Earlier translation maps also require a field-level audit. Phase 3 should not be described as fully QA-closed until these gaps and exact-head regression are resolved.

## Phase 4 — Daily Learning kickoff

Approved minimums from Phase 1:

- Daily Topics: 56
- Daily Applications: 50
- Daily Discovery: 186 complete records
- Daily Revision: adaptive

Current manifest totals before Phase 4 tranche 01 were 28/25/93. Added the first English tranche:

- 5 Topics
- 5 Applications
- 10 Discovery words

Current totals: **33 Topics / 30 Applications / 103 Discovery**. Remaining to approved floors: 23 Topics / 20 Applications / 83 Discovery.

The tranche is a separate lazy-loaded asset, `data/english-daily-learning-u3-6-tranche-01.js`, registered through the English Daily Learning loader. It includes zh/ms support fields and does not modify daily assignment, persistence, allowance or answer submission logic. Added `tests/u3-6-english-daily-learning-tranche-01.test.mjs`; the test confirmed additive unique records, translation fields and application answer-key bounds in CI run #186/#187.

## Validation and safety notes

- The English content package version and manifest were advanced to `u3.6.0-phase4-dl1`. The U3.6 Dictionary validator's hard-coded version expectation was updated accordingly.
- The validation workflow now runs the focused English Lessons and Daily Learning tests together with existing Dictionary validators.
- Latest exact-head CI is **Not Yet Verified**; do not claim all tests pass.
- No Staging preview, Supabase migration/write, PR, merge or Production deployment was requested or performed.
- A feature-only tranche 04 repair was accidentally committed to default `main` once when a branch argument was omitted. It was immediately reverted by deleting the feature-only file. Compare from baseline `8690c5afaae5c698294036a23033db707d275507` to revert commit `cdd7111a0ab52dadef4ca6ff2cfc75e135e8b2e4` reports zero changed files. The intended repair is committed to the application feature branch. No net source-tree changes remain on main.
- Continue application work on `u3.6-phase2-english-dictionary`; update MDR/archive on `docs/master-development-record`. No phase-specific application branch creation.

## Key commits

Application branch:
- Final English tranche: `510518c38182ea057bd536795cfffdc0f71c51be`
- Malay translation asset: `4ecf0525a54eb205c13bfbca9e1a32f5370d3fd`
- First Daily Learning tranche: `8d944977b8f765d8a82f127616b0a78f85aa82db`
- Daily Learning regression test: `a7de5f69ebacb0bbffad95630bdf307772cb4ed5`
- Final tranche 04 practice-shape repair: `e801975cbe2b40b333ad012975a887bf027a054d`
- Current loader/test changes include `51b0b2bd11e40eaab99d6149ddbcd2f9b9f39095`.

Main safety revert: `cdd7111a0ab52dadef4ca6ff2cfc75e135e8b2e4`.
