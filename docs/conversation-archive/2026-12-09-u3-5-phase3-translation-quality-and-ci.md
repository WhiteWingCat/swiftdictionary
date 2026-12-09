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
- The first run [#48253330476](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48253330476) passed syntax/content/Node checks and 11/11 existing browser tests. A new translation-switching test then exposed test-only assumptions about the existing bilingual card layout (the UI correctly renders Chinese + pinyin + selected support text); assertions were corrected to use contained text rather than exact-only text. The cancelled intermediate run was superseded. Final workflow [#48253881607](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48253881607) passed all jobs on final head `5ea355f5ef0a2601de786875b41d2888c4628dba`, including syntax, content/translation/practice validation, **18/18 Node tests** across three focused test files and **12/12 browser tests**. The new test confirms Chinese Lessons switching through English, Chinese and Malay and back without stale text.
- Local repository cloning was unavailable in the execution environment because GitHub DNS resolution failed. The dedicated Actions run is the authoritative executable CI/browser evidence.
- Same-language Chinese–Chinese selector refresh and responsive mobile behaviour passed the final browser suite. The original 17 lesson records and `lessons.js` progress implementation were independently compared against `main` and found byte-for-byte unchanged; saved progress lookup/insert/completion logic therefore remains intact. All 17 baseline lesson records and the `lessons.js` progress runtime were independently confirmed byte-for-byte unchanged from `main`; no authenticated end-to-end save/resume test was run because the phase did not modify the progress runtime or persistence contract.

## Release and data safety

- Application branch: `u3.5-phase3-chinese-lessons`.
- Documentation branch: `docs/master-development-record`.
- No Supabase migration applied; no Staging or Production schema/data changes.
- No Staging preview, main merge or Production deployment.
- Human linguistic review remains a later Phase 6 gate under the owner's AI-assisted live-community-review decision.
- **Phase 3 exit gate: PASSED / COMPLETE.** The approved lesson count, translation quality, source validation, focused Node/browser regression, same-language selector refresh, responsive behaviour and existing lesson identity/progress preservation are verified. Human linguistic review remains in Phase 6.

## Recovery point

- Application head: `5ea355f5ef0a2601de786875b41d2888c4628dba`.
- Documentation branch: `docs/master-development-record`.
- Final CI run: [#48253881607](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48253881607) — passed.
