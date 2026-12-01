# SwiftDictionary U3.3 — Phase 4 three-pack content progress

Date: 2026-12-01  
Status: In progress — 3 of 6 directional draft packs complete  
Feature branch: `u3.3-phase-4-content-pipeline`  
Feature checkpoint: `2568cae93fa07895fc7307cacacadfdb3d74bd60`

## Draft inventory

| Learning → support | Q | T | L | B | Total | Original | Quiz reuse |
|---|---:|---:|---:|---:|---:|---:|---:|
| English→Chinese | 30 | 30 | 30 | 30 | 120 | 96 | 24 |
| Chinese→English | 30 | 30 | 30 | 30 | 120 | 96 | 24 |
| Malay→English | 30 | 30 | 30 | 30 | 120 | 96 | 24 |
| **Total** | **90** | **90** | **90** | **90** | **360** | **288** | **72** |

Each type has 10 Beginner, 10 Intermediate and 10 Advanced items per pack. Reused Quiz questions retain exact source IDs and revisions. All questions remain pending review.

## Content and validator improvements

- Chinese L questions remove Simplified Chinese Han characters and accept Han-character answers, rather than using pinyin as a proxy for alphabetic letters.
- Duplicate support-language Q distractor translations were corrected; validator rejects repeated translated option texts.
- Added language-aware answer-leak checks for L/B prompts and actual-pack validation in CI.

## CI and audit

[Actions run 46637132042](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46637132042) passed eight tests, validated all three packs, and completed inventory and cross-pack reporting. Coverage remains 3/6 pairs: English→Malay, Chinese→Malay and Malay→Chinese are still missing.

## Release boundary

These are structural draft packs only. Linguistic, answer and pedagogical review remains pending. No Supabase writes, staging imports, Production changes, `main` changes, staging preview or deployment occurred.
