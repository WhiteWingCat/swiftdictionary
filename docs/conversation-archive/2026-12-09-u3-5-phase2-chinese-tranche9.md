# 2026-12-09 — U3.5 Phase 2 ninth Chinese tranche and structured detail enrichment

## Owner direction and boundaries

- Continue Chinese Dictionary expansion and structured Common Contexts / Related Words work.
- The owner requested expansion batches of approximately 100+ distinct characters and asked for measurable progress rather than status-only reports.
- Continue on the existing u3.5-phase2-dictionary branch. Do not merge to main, apply Supabase migrations, write Staging/Production data or present a Staging preview unless the owner explicitly requests it.

## Implementation

- Added **109 distinct Simplified Chinese single-character entries** in data/chinese-dictionary-u3-5-tranche9.js.
- New tranche source ID: swift-ai-draft-2026-12-09-batch5.
- Entries include pinyin, English gloss, Chinese explanation, Malaysian Malay definition, contextual usage example, related vocabulary, category and provenance.
- These are original AI-assisted SwiftDictionary drafts based on common Mandarin usage. Owner approval is for live community review; it is not independent human/native-speaker certification or a claim that every record was individually line-verified against CC-CEDICT/Unihan.
- Catalogue increased from 1,268 to **1,377 unique characters**; U3.5 additions increased from 543 to **652** over the Phase 0 baseline of 725.
- Added structured Common Contexts and Related Words for 29 characters: 熬、傲、疤、掰、扳、拌、瓣、傍、梆、膀、暴、爆、辨、辩、滨、宾、饼、捕、猜、裁、踩、残、灿、藏、测、拆、潮、撤、储. Each has two Common Contexts and three Related Words, all translated into English, Chinese and Malaysian Standard Malay.
- Detail dataset increased from 244 to **273 characters**, from 488 to **546 Common Contexts**, and from 732 to **819 Related Words**.
- Added sense-specific readings for 薄 (báo/bó/bò), 泊 (bó/pō) and 藏 (cáng/zàng). Existing 膀 is retained as an existing catalogue character and is not counted as a new tranche entry.
- Kept the new tranche and Chinese detail data lazy-loaded. Advanced the Chinese package, tranche and detail module cache versions.
- Removed untranslated Han characters found in Malay detail translations; an automated audit of the expanded detail dataset found none remaining.
- Updated the U3.5 CI workflow, Node tests, browser tests and the legacy Chinese grid count assertion to reflect the 1,377-character catalogue.

## Verification

- Initial ninth-tranche acceptance head: 2de18394fc35ea6cc24862b68487fba3b071a04f.
- Current candidate head after 19 additional structured-detail records: c722a8435bd9106657bf14e3035d305ab7f6664b.
- GitHub Actions current candidate job ID: 148083680006.
- JavaScript syntax checks: **Passed**.
- Structured-content, provenance, translation completeness, pinyin-family and reading/sense Node tests: **20/20 Passed** on the current candidate.
- Focused Chromium Dictionary/regression browser suite: **25/25 Passed** on the initial ninth-tranche acceptance head in 24.2 seconds. The final Chromium rerun for the 19 additional structured-detail records is still in progress at the time of this archive update.
- Cloudflare Pages branch build check: successful on the initial acceptance head; current candidate build check pending.
- Automated checks do not constitute independent human/native-speaker linguistic review. Content remains owner-approved for live community review under the AI-assisted authoring basis.

## Release and data safety

- No Supabase migration, schema, RLS, RPC, configuration or data write.
- No Staging or Production data change.
- No merge to main, no Production deployment and no Staging preview presented.
- Phase 2 remains IN PROGRESS. Continue useful 100+ character tranches and structured enrichment, then complete the remaining provenance/licensing, translation-refresh, linguistic, responsive, performance, privacy and regression gates. Staging review remains owner-requested only.

## Recovery point

- Repository: WhiteWingCat/swiftdictionary
- Application branch: u3.5-phase2-dictionary
- Candidate: c722a8435bd9106657bf14e3035d305ab7f6664b
- Documentation branch: docs/master-development-record