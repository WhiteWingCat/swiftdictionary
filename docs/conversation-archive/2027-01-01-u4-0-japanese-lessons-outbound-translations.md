# U4.0 Japanese Lessons outbound translations — 2027-01-01

## Scope and outcome

Completed the Japanese Lessons outbound translation package on feature branch `u4.0-japanese-expansion`. The 76 permanent Japanese Lessons now have complete English, Simplified Chinese and Malaysian Standard Malay card and detailed translations.

| JLPT level | Lessons | Target-language detail records |
|---|---:|---:|
| N5 | 15 | 45 |
| N4 | 15 | 45 |
| N3 | 16 | 48 |
| N2 | 20 | 60 |
| N1 | 10 | 30 |
| **Total** | **76** | **228** |

- Card translations: 76 titles and summaries per target, 228 target-language card records.
- Detailed translations: 76 lessons per target, 228 lesson-target records.
- The first three detailed records remain in the original outbound translation catalogue; the other 73 are maintained in the revision-pinned `content/languages/ja/lessons/detail-translations.json` package.
- Detailed fields cover topic, title, summary, explanation, learning points, translated example sentences, common mistakes, practice prompts and practice explanations.
- The original Japanese source text, readings, romaji/Furigana, practice answer options and answer indexes remain unchanged. The translation regression checks all source-to-target array lengths and answer-key integrity.

## Runtime integration and defects resolved

- Added the merged runtime catalogue `data/japanese-lessons-u4.0-translations.js`, loaded for the Japanese Lessons course through `js/core/content-loader.js`.
- Integrated the target-language detail/card overlays in `lessons.js`, including refresh when the selected translation language changes.
- Removed duplicate `ja|en`, `ja|zh` and `ja|ms` entries from the generic pair-translation loader. Browser inspection showed that the old three-record catalogue was loaded a second time after the expanded catalogue and overwrote its detail records. The regression now asserts that the legacy outbound asset is loaded only once.
- Bumped cache versions for the changed runtime chain: content loader `4.0.0-ja3`, feature loader and Lessons runtime `4.0.0-ja-preview2`, outbound runtime data `4.0.0-ja-outbound2`. The unchanged Lessons stylesheet remains at `4.0.0-ja1`.
- Updated the Cloudflare build-routing guard and legacy lesson UI regression to match the current cache versions.
- Corrected translated learning-point counts to match every Japanese source lesson; source and target array parity is regression-tested.

## Verification evidence

All results below are on the final feature-branch head `8724b735979a1630a68e8db73a22a61a949db8c7).

- Japanese Lessons source validation run `53140805296`: passed. The Japanese source regression passed 15/15; outbound translation regression passed 5/5, including all 76 runtime detail overlays, all 76 card records per target, manifest completion, target pair status, source integrity and array parity.
- Chrome signed-out Japanese Lessons preview smoke run `53140805292`: passed. Verified all JLPT bands and lesson inventory, Japanese lesson browsing, target-language switching across English/Chinese/Malay, translated lesson details and practice completion. The preview recorded zero Supabase writes and zero uncaught JavaScript errors.
- Cloudflare build-routing guard run `53140808493`: passed.
- Cloudflare Pages check on commit `8724b73`: successful. Branch preview URL was returned by the deployment check and is now verified:
  `https://u4-0-japanese-expansion.swiftdictionary.pages.dev/?swiftJapaneseLessonsPreview=1#lessons`

## Safety and remaining U4.0 scope

- Preview remains branch/query-gated, signed-out and read-only. Practice completion is local preview state only.
- No Supabase Production or Staging writes or migrations, Translation Bus claim/retry/publish actions, paid translation services, main merge, Production deployment or production activation occurred.
- The Japanese Lessons outbound translation package is complete. Japanese Dictionary, Quiz and Games remain separate U4.0 work and are not claimed complete by this checkpoint.
