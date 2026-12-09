# 2026-12-09 — U3.5 Phase 3 translation-quality hardening and focused CI

## Purpose and owner boundary

Finish the remaining Phase 3 Chinese permanent Lessons work before Phase 4. The approved target is 72 permanent lessons, matching the Malay library. The owner approved AI-assisted content for later live community review; this does not represent independent human/native-speaker certification.

## Implementation and findings

- Final catalogue: **72 unique lessons**, 24 Beginner / 24 Intermediate / 24 Advanced.
- Practice coverage: **442 questions** (146 Beginner, 148 Intermediate, 148 Advanced).
- All 72 lesson IDs have Malaysian Malay support-language records.
- The quality audit found that 55 newly added Malay records used generic summaries and explanations. Replaced all 55 with topic-specific summaries and substantive explanations aligned with their lesson objectives. No generic placeholder explanation remains.
- Updated `tests/update-2-7-0/check-chinese-lessons.mjs` to reject generic Malay summaries/explanations.
- Added `.github/workflows/u3-5-phase3-lessons.yml` to run JavaScript syntax checks, Chinese lesson structural/content validation, typed-content/practice and Malay translation tests, and focused Lessons browser regressions.
- The two additive allowlist SQL drafts still cover all 55 new lesson IDs. They are not applied and must remain unapplied until explicit owner approval.

## Source-level verification

Independent source validation on the current application branch passed:
- Catalogue parses as JSON.
- 72 unique lesson IDs and exact 24/24/24 difficulty distribution.
- 442 questions total (146/148/148).
- Every lesson retains topic ID, bilingual/pinyin-supported headings, explanations, examples, mistakes and at least six practice questions.
- Every practice has four options with bilingual/pinyin support and an in-range answer index.
- Malay support translation coverage is 72/72.
- All 55 new IDs are represented in the two additive migration drafts.
- No generic Malay summary or explanation placeholders remain.

## Executable verification status

- Dedicated GitHub Actions workflow: [#48253330476](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48253330476).
- Tested application head: `1c3cc1ff3c77b271d20a9b59bf4ef3deba1b7e95`.
- At archive creation, the workflow was **in progress**. Do not treat syntax, Node or browser jobs as passed until the completed run and logs are inspected.
- Local repository cloning was unavailable in the execution environment because GitHub DNS resolution failed. The dedicated Actions run is the authoritative executable CI/browser evidence.
- Same-language Chinese–Chinese selector refresh, saved progress/resume and responsive desktop/mobile behaviour remain explicit acceptance checks; a successful static validator alone does not close them.

## Release and data safety

- Application branch: `u3.5-phase3-chinese-lessons`.
- Documentation branch: `docs/master-development-record`.
- No Supabase migration applied; no Staging or Production schema/data changes.
- No Staging preview, main merge or Production deployment.
- Human linguistic review remains a later Phase 6 gate under the owner's AI-assisted live-community-review decision.
- Phase 3 remains **IN PROGRESS** until workflow results are inspected and the remaining browser acceptance checks are verified.

## Recovery point

- Application head: `1c3cc1ff3c77b271d20a9b59bf4ef3deba1b7e95`.
- Documentation branch: `docs/master-development-record`.
- CI run: [#48253330476](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48253330476).
