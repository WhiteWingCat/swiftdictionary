# SwiftDictionary U3.3 — Phase 4 content pipeline kickoff

Date: 2026-12-01  
Status: In progress — authoring pipeline and source inventory groundwork  
Feature branch: `u3.3-phase-4-content-pipeline`  
Base: Phase 3 commit `502138ddaa49cab18e5835584cdac817297b9f80`

## Owner-approved content requirements

- Six directional pairs: English→Chinese, English→Malay, Chinese→English, Chinese→Malay, Malay→English and Malay→Chinese.
- At least 30 approved unique questions in each of Q, T, L and B per pair.
- Minimum 120 per pair / 720 total.
- 80% original EducationTile-specific content and 20% reused from Lessons/Quiz, measured across the eligible inventory. At the minimum size, this is 96 original and 24 reused per pair.
- R is a resolver, not an independent question type.
- No unreviewed, duplicated, weakly paraphrased or low-quality content may be used to meet a count.

## Read-only Production source inventory

A read-only query of the existing approved Quiz bank returned:

| Learning → support | Knowledge (Q candidates) | Fill blank (B candidates) | Other Quiz types |
|---|---:|---:|---|
| English → Chinese | 114 | 63 | 70 Chinese-translation; 15 word-definition |
| English → Malay | 0 | 63 | None |
| Chinese → English | 128 | 63 | 17 Chinese-translation |
| Chinese → Malay | 0 | 63 | None |
| Malay → English | 120 | 63 | None |
| Malay → Chinese | 120 | 63 | None |

These are raw candidate counts, not EducationTile reuse approvals. Every item must be reviewed for exact prompt shape, answer, language, difficulty, source revision and fit. The existing Quiz bank does not directly provide T or L. For pairs without a matching support-language Q bank, a same-learning-language Quiz source may only be reused if its source identity is retained and the support-language rendering is separately authored and checked.

Read-only staging check found the EducationTile bank at 0 total / 0 approved / 0 draft. Production does not have the EducationTile question-bank table; the new schema exists only in staging. No database writes or migrations were performed.

## Tooling added

On `u3.3-phase-4-content-pipeline`:

- `content/educationtile/README.md` — authoring and review workflow, content safeguards and source-mix rules.
- `content/educationtile/content-pack.schema.json` — JSON Schema for draft pack structure.
- `scripts/educationtile/validate-content.mjs` — structural validator for stable IDs, language pair, Q/T/L/B answer structure, difficulty coverage, provenance, review state, duplicate prompts, 30-per-type minimum and 80/20 ratio.
- `scripts/educationtile/report-inventory.mjs` — consolidated pack counts and original/reused composition.
- `tests/educationtile-content-validator.test.mjs` — five Node built-in test scenarios covering valid 120-item 80/20 inventory and common invalid cases.
- `.github/workflows/educationtile-content-validation.yml` — focused Actions workflow for validator tests and inventory reporting.

The first CI run (46631011303) failed because the synthetic test fixture accidentally represented 70% original / 30% reused. The fixture was corrected to 96 original / 24 reused; follow-up [CI run 46631395087](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46631395087) passed all five tests and the inventory-report step. The report confirms no draft packs exist yet. No content packs have been authored/committed at this checkpoint.

## Next work

1. Run and correct validator CI.
2. Author original content independently for English, Simplified Chinese and Malaysian Standard Malay, including both support-language renderings.
3. Review and select exact source items for the 20% reuse portion; preserve source IDs/revisions.
4. Complete language, pedagogy, answer/distractor and repetition QA; report all six pairs by type/difficulty and 80/20 composition.
5. Request separate approval before importing any content into staging. Keep Production untouched.

## Authorization boundary

This kickoff does not approve any content or authorize Supabase imports, migrations, staging preview, Production changes, merge to `main` or deployment. Phase 4 remains in progress; Phase 5 has not started.
