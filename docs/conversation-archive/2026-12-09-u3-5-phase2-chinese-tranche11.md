# 2026-12-09 — U3.5 Phase 2 eleventh Chinese tranche and detail enrichment

## Owner direction and boundaries

- Continue the Chinese Dictionary expansion in batches of approximately 100+ unique characters and continue structuring Common Contexts and Related Words.
- Continue on `u3.5-phase2-dictionary`; no main merge, Production deployment, Supabase migration/write or Staging preview unless explicitly requested.

## Full-catalogue audit and new entries

- Reconstructed the complete pre-batch inventory from `data/languages/chinese-dictionary.js` (206), `data/chinese-characters.js` (519), `data/chinese-dictionary-u3-5.js` (245), and tranches 6–10.
- Audited 110 candidates against the full 1,380-character pre-batch set and within the candidate set. All 110 are unique and non-overlapping.
- Added 矮、碍、岸、昂、奥、拔、坝、摆、拜、棒、宝、抱、倍、笨、崩、逼、毕、避、编、沉、承、尺、呆、担、胆、挡、岛、盗、德、敌、叠、斗、独、锻、夺、躲、恶、恩、凡、返、犯、废、奋、疯、锋、逢、缝、扶、浮、符、幅、妇、附、搞、估、孤、鼓、固、刮、乖、拐、逛、归、滚、寒、耗、横、胡、缓、惑、击、激、即、挤、寄、既、嫁、监、剑、浆、津、惊、竞、敬、聚、军、均、君、抗、壳、肯、矿、扩、括、啦、览、懒、聊、临、令、略、率、罗、矛、眉、秒、敏、磨、闹、尿.
- Catalogue now **1,490 unique characters**: 725 Phase 0 baseline + **765 net U3.5 additions**.
- Each record includes pinyin, English/Chinese/Malaysian Malay definitions, Chinese example, related vocabulary, category, `swift-ai-draft-2026-12-09-batch7` source ID and provenance. These are AI-assisted original SwiftDictionary drafts approved for live community review, not independently human-reviewed or individually line-verified against CC-CEDICT/Unihan.

## Common Contexts and Related Words

- Added two Common Contexts and three Related Words, each with en/zh/ms translations, for 矮、碍、岸、昂、奥、拔、坝、摆、拜、棒.
- Structured detail coverage is **302 characters / 604 Common Contexts / 906 Related Words**.
- Preserved on-demand lazy loading; Chinese package cache revision advanced to `u3.5.0-p5`, detail data cache to `3.5.0-p6`.

## Implementation and verification

- Added `data/chinese-dictionary-u3-5-tranche11.js` to `js/core/content-loader.js`; package version advanced.
- Updated `.github/workflows/u3-5-phase2-dictionary.yml` path filters and syntax checks for tranche 11.
- Updated Node content/pinyin/detail count assertions and added a 110-entry provenance/translation validator.
- Added Chromium coverage for searching/opening 矮 and switching Related Words translation to Malaysian Malay.
- Updated legacy Chinese grid regression count to 1,490.
- Candidate `45b42479803f6645fd7ad8065e1e78b0395a2a57`; workflow [#48244935638](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48244935638).
- JavaScript syntax: **Passed**.
- Structured-content and pinyin Node tests: **Passed**.
- Focused Chromium browser tests: **27/27 Passed** in 35.4 seconds. This includes tranche-eleven search/detail/translation coverage and the 1,490-card cross-page catalogue test.
- Earlier CI attempts caught and corrected the malformed detail object merge, double-escaped Unicode Han regex, provenance wording mismatch and stale catalogue-size assertion. The first browser run passed 26 tests but the 1,490-card grid assertion saw only 1,440 because its legacy test loop stopped after ten pages. Extended the loop to 20 pages; the final run passed all 27 tests.

## Legal/privacy screen and release safety

- Static educational-content expansion adds no personal-data collection or payment functionality; no new PDPA processing change identified. This is a project risk screen, not legal advice or certification.
- New text is SwiftDictionary-authored AI-assisted content; no CC-CEDICT definition text was copied into the new tranche. Existing third-party attribution/licence notices remain in place.
- No Supabase migration/write, Staging/Production data change, main merge, PR merge or Production deployment occurred. No Staging preview was shown.

## Recovery point

- Repository: `WhiteWingCat/swiftdictionary`
- Application branch: `u3.5-phase2-dictionary`
- Latest application branch head: `387777bdc22e6a0dc818137a963e825e91d6376b` (documentation-only source-notes commit after tests)
- Final verified runtime/test commit: `d86ac1bd38773d98e4695c95aa0de9febff47117`.
- Subsequent source/provenance documentation-only commit: `387777bdc22e6a0dc818137a963e825e91d6376b`.
- Documentation branch: `docs/master-development-record`
