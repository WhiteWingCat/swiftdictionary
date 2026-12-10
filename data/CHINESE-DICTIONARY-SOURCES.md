# Chinese Dictionary Expansion — Data Sources and Provenance

Last reviewed: 2026-11-21

This file records source provenance for the new Chinese single-character records. The per-entry `sourceIds` field points to the sources below. This document is a data notice, not legal advice.

## Source registry

### `cc-cedict-2026-11-20`

- Source: CC-CEDICT, a community-maintained Chinese–English dictionary, using the 2026-11-20 snapshot mirrored by [rhcarvalho/cedict](https://github.com/rhcarvalho/cedict).
- Snapshot commit: `9f027e342cc57310780f4db0355f54f90d33674d`.
- Data blob: `f78ede59be528797ba1ff6aa625f0b0ba77befae`.
- Original source: https://cc-cedict.org/ and https://www.mdbg.net/chinese/dictionary?page=cc-cedict.
- Licence: [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/).
- Fields used: concise English glosses/meaning references and cross-checking of common pronunciations. New English definitions and Chinese summaries are adapted/translated from the source and must retain CC BY-SA 4.0 attribution/share-alike conditions.
- The app's Dictionary remains free and unrestricted. Do not place CC-CEDICT-derived dictionary content behind a subscription or otherwise add restrictions inconsistent with the licence.

### `unihan-18.0.0`

- Source: Unicode Unihan Database, Unicode 18.0.0.
- Official data: https://www.unicode.org/Public/18.0.0/ucd/Unihan.zip.
- Extracted reference files used: [mozillazg/pinyin-data](https://github.com/mozillazg/pinyin-data), branch `update-unihan-18.0.0`, commit `fe29ad32bdf352b31a02b9936e537f575432e9a6`; `kMandarin.txt` blob `7d4aa1189dce0f8da5f3dc79a8094abc1d73bc31`, `kHanyuPinyin.txt` blob `05579572f51639218e5e23b21594bc63f2d5ec0e`, `kHanyuPinlu.txt` blob `abc37486838a6bcb5b6a619b4a61fee1710dfd59`.
- Reference property documentation: https://www.unicode.org/reports/tr38/.
- Upstream data licence: Unicode License v3, https://www.unicode.org/license.txt; copyright notice Copyright © 2021-2026 Unicode, Inc.
- Extraction repository: `mozillazg/pinyin-data`, branch `update-unihan-18.0.0`, commit `fe29ad32bdf352b31a02b9936e537f575432e9a6`; licence MIT, Copyright (c) 2016 mozillazg.
- Fields used: `kMandarin` and related pronunciation data to establish pinyin readings; Unihan readings are reference data, not a guarantee of pronunciation in every word or sentence.
- Preserve the Unicode copyright and permission notice in associated documentation. Validate polyphonic readings against actual common words and sentences.

### `hsk30-pleco`

- Source: HSK 3.0 character list from https://github.com/elkmovie/hsk30.
- Snapshot commit: `7f3d4fdcfcb6e826001df062747c943d1fa8160e`.
- Data blob: `e055ee77b4f3062c32a7e9b291a39db7c8ce3bd5`.
- Licence: MIT; the source file header credits Pleco Inc. (2021).
- Use: candidate selection and HSK level metadata only. The source itself warns that the list was OCR-processed and not extensively proofread. Every selected character and level must be independently checked before inclusion.

## SwiftDictionary-authored fields

- `categories`: original SwiftDictionary learning classifications. A character can belong to multiple categories.
- `examples`: original SwiftDictionary example sentences, subject to linguistic review.
- `breakdown`: original learning hints; these are mnemonic/visual learning associations, not claims of historical etymology.
- `related`: selected related words with pinyin, authored/curated for learning use.
- `definitionZh`: concise Chinese explanations adapted from the English glosses. Since the English glosses are CC-CEDICT-derived, the adapted translations retain the CC BY-SA 4.0 provenance.
- `sourceIds`: source registry IDs identifying the provenance used for each new entry.
- `hskLevel`: selection metadata from the HSK 3.0 candidate list.

## Separation from Chinese Lessons

Do not copy CC-CEDICT definitions or its expressive wording into the Chinese Lessons curriculum. Lessons should use original explanations, examples and exercises. Reusing a character as a linguistic fact/headword is distinct from copying the dictionary's gloss text; keep lesson content authored separately and review its own sources/licences.

## Validation safeguards

- Keep the source snapshot commit/blob identifiers stable in the record.
- Verify every character is a single Simplified Chinese Han character and does not duplicate an existing entry.
- Verify pinyin tone marks and all common readings; avoid importing obscure readings merely because a source lists them.
- Verify definitions, categories and example sentences in context.
- Do not infer that the existing 206 entries are cleared by these new-source notices; their original provenance remains to be audited separately.


## U3.5 Phase 2 additions — first community-review tranche

The first U3.5 tranche adds the following Simplified Chinese characters: **冰、福、父、古、强、桥、切、容、呀、义、张、骂**.

- Each added character record carries the source IDs `cc-cedict-2026-11-20`, `unihan-18.0.0` and `hsk30-pleco`. CC-CEDICT glosses and readings are cross-checked against Unihan; HSK 3.0 remains candidate-selection metadata only because its upstream character list is OCR-derived.
- The CC-CEDICT-derived English glosses remain subject to CC BY-SA 4.0 attribution and share-alike requirements. Unicode reading references retain the Unicode License v3 notice above.
- SwiftDictionary-authored examples, learning notes, Common Contexts and Related Words are original editorial content. Their English, Chinese and Malaysian Malay explanations are AI-assisted translations approved by the owner for live community review; they are **not** represented as independently human- or native-speaker-verified.
- Correction feedback should be recorded against the affected content record and applied in a subsequent content update. Do not collect reviewer identities or add per-character tracking for this purpose.

The existing 206 base Dictionary records still have incomplete source-provenance documentation; this U3.5 tranche does not retroactively certify them.


### Second U3.5 content tranche

The second curated tranche adds **丰、否、夫、付、负、富、概、赶、敢、格、各、根、功、姑、挂、怪、管、光、规、害**. Each record is cross-checked against the pinned CC-CEDICT snapshot and Unihan reading data; HSK 3.0 is used only as a candidate list. The tranche adds 40 Common Contexts and 60 Related Words, each with English, Chinese and Malaysian Malay translations and owner-approved live-review metadata. These translations are AI-assisted and are not represented as independent human review.


### Third U3.5 content tranche

The third curated tranche adds **何、互、华、化、环、婚、积、基、及、极、集、纪、技、济、继、架、坚、简、建、将**. It adds 40 Common Contexts and 60 Related Words, each translated into English, Chinese and Malaysian Malay. Polyphonic entries (including 济 and 将) preserve separate reading records and sense notes. All added records are owner-approved for live review with AI-assisted provenance retained.


### Fourth U3.5 content tranche

The fourth curated tranche adds **品、评、破、齐、奇、器、巧、亲、庆、区、缺、群、任、仍、赛、散、沙、衫、善、伤**. It adds 40 Common Contexts and 60 Related Words, each with English, Chinese and Malaysian Malay translations. Polyphonic records preserve distinct readings and sense associations for 奇、亲、区、任 and 散. All new records are owner-approved for live review with AI-assisted provenance retained.


### Fifth U3.5 content tranche

The fifth curated tranche adds **设、社、深、升、胜、失、始、世、式、势、首、输、属、束、双、死、速、台、谈、跳**. It adds 40 Common Contexts and 60 Related Words with English, Chinese and Malaysian Malay translations. The 属 record distinguishes the common shǔ reading from the literary zhǔ reading. All new records are owner-approved for live review with AI-assisted provenance retained.


### Sixth U3.5 content tranche

The sixth tranche adds **暗、财、尝、冲、丢、翻、隔、构、官、含、航、核、呼、货、获、价、江、解、金、居、巨、宽、良、料、列、林、灵、律、梦、模、纳、偶、伞、盘、判、陪、配**. Its 37 character records load with the Chinese Dictionary package; its 74 Common Contexts and 111 Related Words are stored in the separate enrichment asset and loaded only when a character detail panel opens. These records use the same CC-CEDICT/Unihan/HSK candidate provenance and owner-approved AI-assisted live-review status.


### Legacy polyphonic reading resolution

The U3.5 reading override package explicitly adds structured pinyin-reading and sense associations for the ten legacy slash-reading records identified in the Phase 0 audit: 当、没、答、六、么、跑、期、玩、远、骑.

- Seven records retain all separately described readings with sense associations: 当、没、答、六、么、跑、骑.
- Three records are partially resolved: only the common verified reading is exposed in the Dictionary phonetic display and Pinyin Family for 期 (qī), 玩 (wán) and 远 (yuǎn). Their original slash-reading strings are retained in sourcePhonetic; ambiguous alternatives qí, wàn and yuàn remain documented as excluded pending reliable sense-specific confirmation, and are not silently grouped or displayed.
- These overrides are for reading-family navigation and sense display. They do not claim independent native-speaker review and do not retroactively complete provenance for the original 206 base entries.


### On-demand enrichment delivery

The structured Common Contexts and Related Words for all U3.5-enriched characters are stored in data/chinese-dictionary-u3-5-details.js. This asset is not part of the initial page shell or the Chinese Dictionary word-grid package; it is fetched only when a Chinese character detail panel opens. The compact character records and pinyin-reading overrides remain in the on-demand Chinese Dictionary language package.


### Original 206-entry base provenance audit (U3.5)

The original 206 base records previously lacked per-record source IDs. They have now been cross-checked against the pinned CC-CEDICT snapshot (repository rhcarvalho/cedict, commit 9f027e342cc57310780f4db0355f54f90d33674d; file cedict_1_0_ts_utf-8_mdbg.txt).

- 206/206 records matched a single-character simplified/traditional CC-CEDICT headword and pinyin/tone after normalizing CC-CEDICT u: to ü and treating the five unmarked neutral-tone particles 呢、们、吗、吧、啊 as tone 5.
- The automated gloss token-overlap check is only a provenance cross-check, not a human source-text review. Adapted glosses remain owner-approved for live community review and are not described as independently human-verified.
- All 206 base records now carry sourceIds including cc-cedict-2026-11-20 and provenance.auditStatus = headword_pinyin_tone_match. The 519 U2.7 expansion records retain their existing source IDs.
- All 1,268 current Chinese character records carry contentStatus = approved and a reviewBasis that identifies owner approval for live community review; this is not a claim of native-speaker verification.


### U3.5 Phase 2 additions — 153-character AI-assisted expansion tranche

The 153-character tranche is recorded in `data/chinese-dictionary-u3-5.js` and the dated conversation archive. Its entries use source ID `swift-ai-draft-2026-12-09`, are original AI-assisted drafts, and are not individually line-verified against CC-CEDICT or Unihan. Owner approval is for live community review, not independent human/native-speaker certification. Do not attribute these records to CC-CEDICT/Unihan.
- All 153 records are owner-approved for live community review under the existing AI-assisted review basis. This is not a claim of independent native-speaker verification.
- The expanded dataset is still loaded through the existing selected-language Dictionary package. The content-loader asset version was bumped to avoid stale cached content.


### `swift-ai-draft-2026-12-09`

- Origin: original AI-assisted Chinese Dictionary drafting for the second U3.5 Phase 2 expansion batch (153 characters).
- Scope: candidate pinyin, English gloss, concise Chinese explanation, Malaysian Malay definition, Chinese example sentence and related vocabulary were drafted from common Mandarin usage and general language knowledge.
- Verification status: **not independently line-verified against CC-CEDICT or Unihan on a per-entry basis**. The owner approved AI-assisted content for live community review; this approval is not represented as native-speaker or human linguistic certification.
- Use this source ID to distinguish these draft entries from earlier records that carry explicit CC-CEDICT/Unihan source references. Corrections from the owner and invited reviewers should be incorporated in later content updates.


### Seventh U3.5 content tranche — 100-character household and everyday-objects expansion

The seventh tranche adds 100 distinct single-character entries across household items, rooms, clothing, tools, materials, cleaning, technology and everyday objects. Entries include pinyin, English gloss, Chinese explanation, Malaysian Malay definition, a contextual example, related vocabulary, category and provenance. Source ID `swift-ai-draft-2026-12-09-batch3` identifies original AI-assisted drafts that have not been individually line-verified against CC-CEDICT or Unihan. Owner approval is for live community review, not independent human/native-speaker certification. Malay definitions were checked for untranslated Han characters. Nine polyphonic records (匙、钉、扇、抹、露、屏、绷、扫、盖) retain explicit reading and sense mappings where common alternate readings materially change meaning.


### Eighth U3.5 content tranche — 161-character AI-assisted expansion

The eighth tranche adds 161 distinct Simplified Chinese single-character entries in `data/chinese-dictionary-u3-5-tranche8.js`, covering transport, weather and geography, food, work, education, technology, household life, relationships and everyday actions. Source ID `swift-ai-draft-2026-12-09-batch4` identifies original AI-assisted drafts based on common Mandarin usage and learner-oriented wording. These entries are not individually line-verified against CC-CEDICT or Unihan. The owner approved them for live community review, not independent human/native-speaker certification. Each entry includes pinyin, English and Chinese definitions, Malaysian Malay definition, example, related vocabulary, category and provenance metadata. Ten common polyphonic characters (炸、夹、择、降、供、屏、扇、露、绷、刹) carry explicit reading and sense mappings.

### Seventh-tranche structured detail enrichment

Added two Common Contexts and three Related Words, each with English, Chinese and Malaysian Malay translations, for all 100 seventh-tranche household/everyday characters: 厅、帘、枕、毯、镜、柜、箱、桶、盆、壶、叉、钥、锁、梯、瓦、顶、屋、厕、浴、巾、梳、妆、裙、袜、帽、围、袋、扣、线、棉、丝、革、墨、砚. These are original AI-assisted SwiftDictionary-authored learning records, owner-approved for live community review and not independently human-reviewed.


### Structured detail coverage after the seventh-tranche enrichment

The on-demand detail dataset now covers **244 characters** with **488 Common Contexts** and **732 Related Words**. The seventh tranche's 100 characters each have two Common Contexts and three Related Words, all with English, Chinese and Malaysian Malay translations. A structural audit found no untranslated Han characters in Malay detail translations. This is automated content validation, not human/native-speaker linguistic certification.


### Ninth U3.5 content tranche — 109-character AI-assisted expansion

The ninth tranche adds 109 distinct Simplified Chinese single-character entries in `data/chinese-dictionary-u3-5-tranche9.js`. The batch focuses on common vocabulary in daily actions, people, objects, nature, food, study and social contexts. Source ID `swift-ai-draft-2026-12-09-batch5` identifies original AI-assisted drafts based on common Mandarin usage. Entries include pinyin, English and Chinese definitions, Malaysian Malay definitions, examples, related vocabulary and provenance. They are not independently line-verified against CC-CEDICT or Unihan; owner approval is for live community review, not independent human/native-speaker certification.

### Ninth-tranche detail enrichment

Added two Common Contexts and three Related Words, each translated into English, Chinese and Malaysian Malay, for 熬、傲、疤、掰、扳、拌、瓣、傍、梆、膀. The on-demand detail dataset now covers **254 characters**, with **508 Common Contexts** and **762 Related Words**. These records are AI-assisted SwiftDictionary-authored content approved for live community review, not independently human-reviewed.


### Ninth-tranche extended detail enrichment

Added two Common Contexts and three Related Words, with English, Chinese and Malaysian Malay translations, for 19 additional characters: 暴、爆、辨、辩、滨、宾、饼、捕、猜、裁、踩、残、灿、藏、测、拆、潮、撤、储. The detail dataset now covers **273 characters**, **546 Common Contexts** and **819 Related Words**. Automated checks found no untranslated Han characters in Malay detail translations. These are AI-assisted SwiftDictionary-authored records approved for live community review, not independent human/native-speaker review.


### Tenth-tranche detail enrichment

Added two Common Contexts and three Related Words, translated into English, Chinese and Malaysian Malay, for 19 catalogue characters: 城、成、程、迟、重、春、打、带、单、但、地、调、都、朵、而、儿、发、法、反. Seventeen were already in the legacy catalogue; 迟 and 朵 are new in the tenth tranche. The on-demand detail dataset now covers **292 characters**, **584 Common Contexts** and **876 Related Words**. These are AI-assisted SwiftDictionary-authored records approved for live community review, not independent human/native-speaker review.


### Tenth-tranche catalogue overlap audit correction

A full comparison against the complete 1,377-character catalogue (including the 519-character legacy `data/chinese-characters.js` asset) found that the initial draft selection overlapped heavily with existing headwords. The tranche was corrected before acceptance: only **迟、朵、派** are retained as unique new headwords in the current candidate, and the claimed 110-character expansion is withdrawn. Current U3.5 additions are **655** (725 baseline + 655 = **1,380 unique catalogue characters**). The remaining 97+ candidates are not counted; they will be rebuilt from the full inventory rather than treated as additions. The 19-character detail enrichment remains valid because it extends contextual detail for 19 catalogue entries, including existing legacy characters.


### Eleventh U3.5 content tranche — 110-character AI-assisted expansion

The eleventh tranche adds **110 distinct Simplified Chinese single-character entries** in `data/chinese-dictionary-u3-5-tranche11.js`. The candidates were checked against the complete current inventory: the 206-entry language-owned base, the 519-entry legacy catalogue, the 245-entry initial U3.5 expansion and tranches 6–10. No selected headword overlaps the 1,380-character pre-batch catalogue or another entry in this tranche. New records use source ID `swift-ai-draft-2026-12-09-batch7` and include pinyin, English/Chinese/Malaysian Malay definitions, a Chinese example, related vocabulary, category and provenance. These are original AI-assisted drafts based on common Mandarin usage, owner-approved for live community review; they are not independently human-reviewed or individually line-verified against CC-CEDICT/Unihan.

### Eleventh-tranche structured detail enrichment

Added two Common Contexts and three Related Words, each with English, Chinese and Malaysian Malay translations, for 矮、碍、岸、昂、奥、拔、坝、摆、拜、棒. The on-demand detail dataset now covers **302 characters**, **604 Common Contexts** and **906 Related Words**. The details remain lazy-loaded; the data cache revision was advanced.

### Eleventh-tranche catalogue totals

The current candidate catalogue contains **1,490 unique characters**, comprising the 725-character Phase 0 baseline plus **765 net U3.5 additions**. JavaScript syntax validation passed; 23/23 Node content/pinyin tests and 27/27 focused Chromium browser tests passed in workflow #48244935638 (35.4 seconds). AI-assisted content is not a substitute for independent Mandarin/Malay linguistic review; the owner has approved it for live community review.


### Twelfth U3.5 content tranche — 110-character AI-assisted expansion

The twelfth tranche adds **110 distinct Simplified Chinese single-character entries** in `data/chinese-dictionary-u3-5-tranche12.js`. The candidates were compared with the complete 1,490-character pre-batch catalogue; no selected character overlaps the existing catalogue or another candidate. Source ID `swift-ai-draft-2026-12-09-batch8` identifies original AI-assisted SwiftDictionary drafts based on common Mandarin usage. Each entry includes pinyin, English, Chinese and Malaysian Malay definitions, a contextual example, related vocabulary, category and provenance. These are owner-approved for live community review, not independently human-reviewed or individually line-verified against CC-CEDICT/Unihan.

### Twelfth-tranche structured detail enrichment

Added two Common Contexts and three Related Words, each translated into English, Chinese and Malaysian Malay, for 宝、抱、倍、笨、崩、逼、毕、避、编、沉. The on-demand detail dataset now covers **312 characters**, **624 Common Contexts** and **936 Related Words**. Detail data remains lazy-loaded; the data cache revision was advanced. Automated structural validation is not independent linguistic certification.


### Final U3.5 Phase 2 content tranche — 110-character expansion

The thirteenth and final Dictionary tranche adds **110 distinct Simplified Chinese single-character records** in `data/chinese-dictionary-u3-5-tranche13.js`. The candidate set was checked against the complete 1,600-character pre-batch inventory and within itself; all 110 headwords are new and unique. Source ID `swift-ai-draft-2026-12-09-batch9` identifies original AI-assisted SwiftDictionary drafts based on common Mandarin usage. Each entry includes pinyin, English/Chinese/Malaysian Malay definitions, a contextual Chinese example, related vocabulary, category and provenance. These are owner-approved for live community review, not independently human-reviewed or individually line-verified against CC-CEDICT/Unihan.

### Final-tranche structured detail enrichment

Added two Common Contexts and three Related Words, each translated into English, Chinese and Malaysian Malay, for 探、挑、偷、弯、稳、夕、仙、虾、讯、邀. The on-demand detail dataset now covers **322 characters**, **644 Common Contexts** and **966 Related Words**. Detail data remains lazy-loaded. Automated structure and translation-language checks do not constitute independent linguistic certification.

### Final Dictionary catalogue totals

The complete Chinese Dictionary catalogue now contains **1,710 unique single-character headwords**, comprising the 725-character Phase 0 baseline plus **985 net U3.5 additions**. The final tranche is integrated through the selected-Chinese package loader and covered by focused Node/Chromium regression and CI path/syntax checks. Phase 2 exit-gate verification remains pending until the final focused workflow completes; broader translation-pair refresh, provenance/licensing review, linguistic review, performance and responsive QA remain subsequent U3.5 phases.


### U3.5 Phase 8 legacy Related Words enrichment — candidate

The Phase 8 remediation adds a separate, lazy-loaded data/chinese-dictionary-u3-5-related-lexicon.js generated from the pinned CC-CEDICT snapshot above. Exact simplified-headword matches provide source pinyin and adapted English glosses; offline Argos en→zh and en→ms translations provide the Chinese explanation and Malaysian Malay meaning. Each generated record retains the CC-CEDICT source ID, CC BY-SA 4.0 licence, machine-assisted translation method and owner-approved live-review basis. This is not independent native-speaker verification.

The generator includes the full 1,710-character catalogue when auditing legacy Related Words. A legacy item is eligible for display only when a pinyin reading and all three en/zh/ms translations are available. Unmatched terms and pinyin conflicts are recorded in the generated audit and omitted from the display rather than guessed. The lexicon is fetched only after a Chinese character detail panel opens; it is not part of the initial Dictionary shell or search package. The generated inventory and final coverage figures are recorded after the focused CI workflow completes.


### Phase 8 generated legacy Related Words inventory — validated candidate

- Generator run #30 completed successfully on 2026-12-10. The pinned CC-CEDICT snapshot yielded **2,099 generated records** from 2,480 unique candidate terms; 381 candidates were skipped by exact-match or translation-quality gates. The generated JavaScript file is approximately **1,146,105 UTF-8 bytes (1.09 MiB)** and is loaded only when a Chinese character detail panel opens.
- Full legacy Related Words coverage audit: **3,102 / 3,506 rows resolved (88.5%)**, with 404 unresolved rows. Every displayed generated record has exact-match CC-CEDICT pinyin and non-empty English, Chinese and Malaysian Malay translations. Automated validation found no missing fields, invalid language scripts or adjacent duplicate tokens. Node validation passed **29/29**.
- Skip reasons: 208 had no exact CC-CEDICT headword match; 108 had no gloss passing paired-translation validation; 62 failed translation quality validation; two legacy pinyin readings did not match an exact CC-CEDICT reading; one had ambiguous CC-CEDICT readings without contextual pinyin. Some skipped candidate terms may still be resolved by the structured detail or exact Dictionary index. Unresolved rows are omitted, not guessed.
- Example reviewed by automated checks: 旧书 — pinyin `jiù shū`; English `second-hand book; old book; ancient book`; Chinese `二手书; 旧书; 古书`; Malay `Buku bekas; Buku lama; Buku kuno`.
- All generated records retain the pinned source ID, CC BY-SA 4.0 licence, and the note that Argos translations are machine-assisted and not independently human-reviewed. Automated tests establish structure/quality gates, not native-speaker certification.


### Supplemental Phase 8 Related Words source — Free Mandarin Learner's Dictionary (FMLD)

- Source: [jiong3/fmld](https://github.com/jiong3/fmld), pinned commit `de1a3c543fb35ede7f46e335d12f28572578c2b6`, file `dict/fmld.en.txt`; source snapshot ID `fmld-2026-05-17-de1a3c5`.
- Licence: **CC BY-SA 4.0**. The upstream project identifies itself as CC BY-SA 4.0 and documents its data as based on English-Chinese Wiktionary via Kaikki (January 2025) and MDBG/CEDICT. Upstream source tags `w` (Wiktionary/Kaikki) and `m` (MDBG/CEDICT) are retained per generated record.
- Use: exact-headword supplemental pinyin/definition fallback only when CC-CEDICT has no usable exact match or its gloss pair fails validation. Definitions and pinyin are taken from FMLD; Chinese and Malaysian Malay explanations are generated with offline Argos translation from the English gloss. These translations remain machine-assisted and are not independently human-reviewed.
- Attribution and share-alike notices are embedded in the generated Related Words lexicon. Unmatched or ambiguous terms remain hidden rather than guessed.


### FMLD filtering and attribution details

The pinned upstream project describes FMLD as alpha-stage. Its human-editable text format carries source tags and definition tags. The Phase 8 parser retains source tags `w` and `m`, selects exact-headword pinyin, excludes definitions marked AI-assisted (`a`/`A`) and obsolete/archaic/dated entries, and prefers non-name definitions when available. This filtering does not independently validate the Argos en→zh/ms translations; those remain machine-assisted and are clearly disclosed in the About dialog. The upstream licence text is `dict/LICENSE.txt` at the pinned commit; the applicable licence is [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).


The adapted/generated Phase 8 Related Words lexicon is distributed under **CC BY-SA 4.0** to comply with the share-alike condition. The public About dialog identifies the upstream sources, credits their contributors, links the sources and licence, and discloses machine-assisted Chinese/Malay translations.
