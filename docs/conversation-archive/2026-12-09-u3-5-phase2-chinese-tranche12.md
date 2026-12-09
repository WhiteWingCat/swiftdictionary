# 2026-12-09 — U3.5 Phase 2 twelfth Chinese tranche and detail enrichment

## Owner direction and boundaries

- Continue expanding the Chinese Dictionary in batches of approximately 100+ unique characters and continue adding structured Common Contexts and Related Words.
- Continue on `u3.5-phase2-dictionary`.
- Preserve the explicit release boundary: no main merge, Production deployment, Supabase migration/write, or Staging preview unless separately requested.
- All new AI-assisted content is approved for live community review, not independent human/native-speaker certification.

## Full-catalogue audit and expansion

- Reconstructed the complete pre-batch character inventory from the 206-entry language-owned Chinese base, 519-entry legacy catalogue, 245-entry initial U3.5 expansion and tranches 6–11.
- Audited the 110 selected characters against all **1,490** existing headwords and against one another. No duplicates or overlaps were found.
- Added **110 unique Simplified Chinese single-character records** in `data/chinese-dictionary-u3-5-tranche12.js`:
  未、无、需、与、却、若、之、尚、竟、余、乎、嘛、呗、唉、哎、哦、噢、嗯、呃、嘿、哼、喔、嗨、咦、哟、哇、阿、罢、伴、扮、贝、辈、奔、彼、臂、伯、驳、掺、抄、陈、诚、赤、川、炊、搭、贷、戴、丹、党、荡、档、稻、笛、抵、帝、雕、吊、钓、丁、盯、兜、豆、逗、督、堵、赌、杜、渡、端、堆、盾、额、帆、繁、芳、仿、菲、匪、沸、纷、芬、愤、粪、枫、讽、凤、奉、佛、敷、拂、府、俯、辅、咐、赴、副、赋、腹、覆、澳、鞭、曹、仇、锄、瓷、祷、颠、鼎、舵、阀.
- Each record includes pinyin, English gloss, concise Chinese explanation, Malaysian Malay definition, contextual Chinese example, related vocabulary, category and batch-specific AI-draft provenance.
- Catalogue now contains **1,600 unique characters**, including **875 net U3.5 additions** over the 725-character Phase 0 baseline.

## Structured Common Contexts and Related Words

- Added two Common Contexts and three Related Words, with English, Chinese and Malaysian Malay translations, for 宝、抱、倍、笨、崩、逼、毕、避、编、沉.
- Detail coverage is now **312 characters / 624 Common Contexts / 936 Related Words**.
- The detail asset remains lazy-loaded only when a Chinese character detail panel opens. The Chinese selected-language package version advanced from `u3.5.0-p5` to `u3.5.0-p6`; detail data cache advanced from `3.5.0-p6` to `3.5.0-p7`.

## Implementation and test changes

- Added tranche 12 to `js/core/content-loader.js`; it is not added to the initial page shell.
- Updated `tests/chinese-dictionary-u3-5.test.cjs` for 875 net additions, 1,600 catalogue characters, 624 contexts and 936 related words. Added tranche-12 provenance/field/translation checks and structured-detail coverage checks.
- Updated `tests/browser/u3-5-chinese-dictionary.spec.js` with a search/open/translation smoke test for 未.
- Updated `.github/workflows/u3-5-phase2-dictionary.yml` with tranche-12 path and syntax coverage.
- Updated `data/CHINESE-DICTIONARY-SOURCES.md` with the batch's provenance and review limitations.
- Candidate application head: `79a74bec18297c0963716c55d556b4ee842c66db`.
- **Static/content validation:** not yet run in this session.
- **Node tests:** not yet run in this session.
- **Focused Chromium tests:** not yet run in this session.
- Workflow lookup for the tranche and final test commits returned no associated workflow run; do not infer that CI has passed. Next step is to trigger or otherwise obtain the focused U3.5 workflow and inspect its results before claiming verification.

## Content-quality and legal/privacy notes

- The new records are original AI-assisted SwiftDictionary drafts based on common Mandarin usage. They are not individually line-verified against CC-CEDICT or Unihan and are not independently human/native-speaker reviewed.
- The source ID is `swift-ai-draft-2026-12-09-batch8`; the new tranche is not attributed to CC-CEDICT/Unihan.
- This static educational-content expansion introduces no new personal-data collection, tracking, payment flow or backend operation. This is a project risk screen, not legal advice or a compliance certification.
- Existing source/licence notices remain in place.

## Recovery point

- Repository: `WhiteWingCat/swiftdictionary`
- Application branch: `u3.5-phase2-dictionary`
- Application head: `79a74bec18297c0963716c55d556b4ee842c66db`
- Documentation branch: `docs/master-development-record`
- No Staging preview, Supabase write/migration, main merge or Production deployment occurred.
