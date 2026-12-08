# 2026-12-08 — U3.5 Phase 2 expansion and lazy-enrichment progress

## Current branch state

- Repository: WhiteWingCat/swiftdictionary
- Feature branch: u3.5-phase2-dictionary
- Latest verified branch head: f1bec08e9e8c486220749b57c4b60f417f9f5212
- Main baseline: 2e4d9c399d11ff6104ab365fd9fc813f7b8b370b
- Phase 2 status: IN PROGRESS; no PR or merge to main.

## Content expansion

- Phase 0 baseline: 725 unique Chinese characters.
- Added 129 net new unique characters; current catalogue is 854, exceeding the target of at least 109 new characters / 834 total.
- Structured enrichment covers 129 characters: 258 Common Contexts and 387 Related Words.
- Every new entry and structured enrichment record carries en/zh/ms translation values and owner-approved live-review metadata. This does not claim independent human/native-speaker verification.
- Malay-language automated validation rejects Han characters in Malay glosses and structured translations. Two earlier stray-Hanzi Malay strings and one English gloss error were corrected.
- New character entries use the pinned CC-CEDICT and Unihan source IDs; HSK 3.0 is candidate-selection metadata only.

## Pinyin Family and legacy readings

- Pinyin Family is derived from the current Chinese Dictionary catalogue and groups readings by canonical tone-neutral syllable and tone. Clicking a member opens the normal character detail.
- Reading parsing handles tone marks, numeric tones, neutral tone, ü/u: normalization and polyphonic readings.
- Added explicit reading/sense overrides for ten legacy slash-reading records: 当、没、答、六、么、跑、期、玩、远、骑.
- Seven records now have distinct sense associations for their readings. Three are partially resolved: only qī for 期, wán for 玩 and yuǎn for 远 are shown in the Dictionary phonetic display and Pinyin Family. Original source phonetics are retained in sourcePhonetic; qí, wàn and yuàn remain explicitly excluded pending reliable sense-specific confirmation.
- Reading-specific family entries display the sense associated with that reading, not a combined character definition.

## Performance architecture

- Character additions and reading overrides load only with the Chinese Dictionary package.
- Structured Common Contexts and Related Words are split into data/chinese-dictionary-u3-5-details.js and loaded only when a Chinese character detail panel opens; the stylesheet is also loaded on first detail open.
- Raw source sizes at the latest branch state: index.html 430,116 bytes (+1,252 vs main); character additions 74,466 bytes; sixth-tranche character additions 26,558 bytes; reading overrides 6,881 bytes; detail enrichment 275,397 bytes; detail module 12,227 bytes; detail CSS 1,989 bytes. These are raw source bytes, not compressed transfer measurements.
- Browser tests assert that enrichment data and CSS are not requested before opening a character, then are fetched on first open. Warm re-render reuse is covered by the passing browser test. Actual compressed transfer metrics and detailed cold/warm timings remain to be measured.

## Verification and deployment

- Focused workflow #47984393211 passed on exact branch head f1bec0852e8a9b006f9ef2f472e21cff518e093b: JavaScript syntax, structured-content/pinyin Node tests, focused Chromium browser tests and regression coverage. The browser test verifies the detail dataset and stylesheet are fetched only on first modal open, then reused for translation-triggered re-render without duplicate requests.
- The lazy-loading browser test also verifies that Common Contexts/Related Words are fetched only when the detail modal opens. The latest focused workflow pass is linked from the current branch commit checks; no manual browser review of the deployed preview has been recorded.
- Cloudflare Pages branch preview passed and deployed for commit 24f9e91 at https://u3-5-phase2-dictionary.swiftdictionary.pages.dev. The separate Workers Builds check for the retired swiftdictionary-testing service failed on earlier feature commits; it is not the intended Pages deployment.
- A separate Workers Builds check for the retired swiftdictionary-testing service failed. This is the old Workers Builds integration, not the intended Cloudflare Pages preview and not Production.
- Supabase migrations/schema/RLS/RPC changes: NONE. Production/Staging data writes: NONE. Main merge/Production deployment: NOT RUN and not authorized.

## Remaining Phase 2 work

1. Manually inspect the deployed branch preview on desktop and mobile, including Dictionary detail layout, selector refresh, stroke order and word-grid search.
2. Complete provenance audit for the original 206 base entries; the new source IDs do not retroactively certify them.
3. Complete final source and licence verification, including CC-CEDICT share-alike attribution and Unicode notices. Public data-sources.html now includes the U3.5 AI-assisted/live-review disclosure and legacy 206-entry provenance note.
4. Verify same-language and cross-language course/translation refresh, plus any remaining legacy catalogue coverage gaps. The 206 original base entries now have a completed headword/pinyin/tone match against the pinned CC-CEDICT snapshot (206/206); this provenance cross-check is not a human gloss review.
5. Perform focused performance measurements on the deployed preview (cold/warm requests, compressed bytes, timings, desktop/mobile) before Phase 2 is closed.
6. Keep Phase 2 IN PROGRESS until these gates are addressed. No Production changes without explicit authorization.

## Recovery point

Continue from u3.5-phase2-dictionary at 24f9e9152e8a9b006f9ef2f472e21cff518e093b.


- Updated public data-sources.html with a U3.5 attribution/disclosure paragraph covering the 129 additional records, AI-assisted Common Contexts/Related Words and Malaysian Malay translations, owner-approved community review status, and the fact that independent native-speaker verification has not occurred. Cloudflare Pages deployed this page successfully for commit ae066a0.


- The 206-entry audit matched all 206 base records to the pinned CC-CEDICT snapshot by single-character headword and pinyin/tone, normalizing ü/u: and neutral-tone syllables. The 519 earlier expansion records retain their source IDs. The runtime provenance overlay now marks all 854 character records approved for owner-led community review, with review basis/provenance metadata; no independent human/native-speaker review is claimed.
