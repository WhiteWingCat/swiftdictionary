# U3.5 Phase 2 — eighth Chinese tranche and seventh-tranche detail completion

**Date:** 2026-12-09  
**Application branch:** `u3.5-phase2-dictionary`  
**Documentation branch:** `docs/master-development-record`

## Owner request

Continue building Common Contexts and Related Words while expanding the next 100+ batch of Chinese characters. The owner also reiterated that progress should be reported only after measurable work has been completed.

## Implementation

- Added **161 distinct Simplified Chinese single-character entries** in `data/chinese-dictionary-u3-5-tranche8.js`, beyond the requested 100+ batch floor. Topics include transport, weather and geography, food, work, education, technology, household life, relationships and everyday actions.
- Catalogue increased from **1,107 to 1,268 unique characters**. Net U3.5 additions increased from 382 to **543** over the 725-character Phase 0 baseline.
- New records carry source ID `swift-ai-draft-2026-12-09-batch4`, pinyin, English and Chinese definitions, Malaysian Malay definition, example, related vocabulary, category and provenance metadata. They are original AI-assisted drafts, not individually line-verified against CC-CEDICT or Unihan; owner approval is for live community review and is not independent human/native-speaker certification.
- Added explicit reading/sense mappings for ten polyphonic characters: 炸、夹、择、降、供、屏、扇、露、绷、刹.
- Completed structured enrichment for **all 100 characters in tranche 7**. Each has two Common Contexts and three Related Words with English, Chinese and Malaysian Malay translations. The detail dataset now covers **244 characters / 488 Common Contexts / 732 Related Words**.
- Audited all Malay detail translations for leftover Han characters; none were found. Corrected the discovered Malay-definition issue for 仔 in tranche 8.
- Preserved lazy loading. Added tranche 8 after tranche 7 in the selected-Chinese Dictionary package, advanced its package cache version to `u3.5.0-p3`, and advanced the on-demand detail asset cache version to `3.5.0-p2`.
- Updated focused Node and browser regression coverage, including reading-specific senses, complete seventh-tranche detail coverage, searching/opening 镜 and 码, and the catalogue grid count. Fixed the earlier 镜 browser test so it waits for the Chinese Dictionary package to finish loading before searching.

## Verification

- Focused workflow [#48236990803](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48236990803) passed on application/test commit `71788c15fd254bd64887f2024bbc75443a49db79`:
  - JavaScript syntax: **Passed**
  - Focused Node tests: **17/17 Passed**
  - Focused Chromium browser tests: **25/25 Passed**
  - Browser scope included U3.4 Dictionary filters, U3.5 Chinese detail/Pinyin Family, responsive detail width, lazy loading, new tranche search/open and U2.7 Chinese filter/grid regressions.
- A follow-up test-title-only correction changed the Chinese grid test label from 1,107 to 1,268 on commit `de826c512ca308ec2822943403dc3f1575d89d4a`; workflow [#48237159600](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48237159600) was running at the time this archive was prepared. The underlying count assertion had already passed in #48236990803; this follow-up only corrects the test's descriptive title.

## Boundaries and outstanding work

- No Supabase schema/data/RLS/RPC migration or write.
- No Staging preview or Staging data change; the owner has not requested a preview.
- No merge to `main`, PR merge, README/What's New release update or Production deployment.
- AI-assisted linguistic content remains subject to owner/community review. Automated structural and browser tests do not constitute human/native-speaker linguistic certification.
- Phase 2 remains IN PROGRESS. Outstanding work includes continuing structured enrichment for the new 161-character tranche, broader provenance/licensing review, cross-language refresh and pinyin coverage, and the remaining Phase 2/3+ QA gates.

## Recovery point

- Current application branch head at archive preparation: `de826c512ca308ec2822943403dc3f1575d89d4a`.
- Latest fully verified implementation/test head: `71788c15fd254bd64887f2024bbc75443a49db79`.
