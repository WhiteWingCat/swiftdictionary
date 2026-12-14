# U3.10 Japanese linguistic, tokenizer and source-licensing research

**Date:** 2026-12-14  
**Status:** Research checkpoint; no Japanese corpus or third-party tokenizer dependency imported.

## JLPT levels: use as curriculum bands, not official word lists

The official JLPT describes five levels, with N5 easiest and N1 hardest. N4/N5 focus on basic Japanese mainly learned in class; N1/N2 cover Japanese used in a broad range of real-life settings; N3 bridges the two. The official level descriptions are framed around reading and listening activities and the language knowledge needed to perform them.

The JLPT FAQ states that current post-2010 Test Content Specifications containing vocabulary, kanji and grammar lists are not published. Therefore:
- SwiftDictionary may organize its own original curriculum into N5–N1 estimated bands.
- Do not label any third-party vocabulary list as an official JLPT list.
- Keep a per-record level rationale/provenance and allow cross-level terms where appropriate.
- Use official ability descriptions and official sample-question structure for broad difficulty guidance only.
- Do not reproduce official practice-workbook questions, passages or audio without checking copyright and obtaining permission where required. The official site warns that test items may contain third-party copyrighted material.

Official references:
- JLPT level summary: https://www.jlpt.jp/e/about/levelsummary.html
- JLPT FAQ: https://www.jlpt.jp/e/faq/
- Official practice workbooks and copyright notice: https://www.jlpt.jp/e/samples/sampleindex.html

## Candidate lexicon sources and licensing constraints

### JMdict / EDRDG

The EDRDG General Dictionary Licence Statement applies to JMdict's Japanese and English components; translations into other languages are separately copyrighted by their compilers. The dictionary files are offered under CC BY-SA 4.0, with attribution and ShareAlike obligations. For software, websites and apps, EDRDG requires source acknowledgement and links/copies of licence documentation. If a dictionary function displays data mixed with other sources, the licence says a general acknowledgement is sufficient. The statement also requires a procedure for regular updates and says web dictionary services should update at least monthly.

Implications:
- Do not import JMdict Chinese/Malay translation equivalents without separately establishing their rights.
- If JMdict Japanese/English material is adopted, preserve source attribution, version, licence and ShareAlike obligations in the content provenance and Sources/About presentation.
- Establish a repeatable monthly data-update process before shipping a JMdict-backed dictionary.
- Treat JMdict as a candidate source, not an approved corpus import in this checkpoint.

Reference: https://www.edrdg.org/edrdg/licence.html

### KANJIDIC2

KANJIDIC2 is included in the EDRDG licence statement and has additional contributor-specific conditions. The statement identifies SKIP codes as separately licensed under CC BY-NC-SA 4.0. Other included fields also have contributor attribution/rights notes.

Implications:
- Do not ingest SKIP codes into a potentially commercial SwiftDictionary release unless the separate non-commercial restriction is resolved with the rights holder.
- Keep KANJIDIC2 field-level provenance and exclude any fields whose individual rights are not compatible with intended use.
- No KANJIDIC2 data has been imported.

References:
- https://www.edrdg.org/edrdg/licence.html
- https://www.edrdg.org/wiki/KANJIDIC_Project.html

## Existing Argos translation-model provenance follow-up

The existing Malay support Quiz translation source `data/languages/malay-learning-support-quiz.js` declares the exact model chain as `en-ms 1.9` and `zh-en 1.9` followed by `en-ms 1.9`.

A recent Argos maintainer community post categorizes both `en_ms-1_9` and `zh_en-1_9` under OPUS-MT models licensed CC BY 4.0. The same post distinguishes Argos Open Tech-trained models (MIT/CC0) from OPUS-MT models (CC BY 4.0). Therefore the general Argos library licence and the MIT/CC0 statement for Argos-trained binaries must not be applied to these two OPUS-MT packages.

The Argos package index lists package versions/download links but does not expose a licence field. The exact model README/NOTICE attribution and the relevant upstream OPUS corpus dataset terms still need an exact-version audit. The manifest and source metadata now record `CC-BY-4.0` with status `identified_cc_by_4.0_attribution_review_pending`; this is not yet a completed attribution clearance.

Implications:
- Preserve CC BY 4.0 attribution for both identified OPUS-MT models and complete the package/corpus attribution audit before any further redistribution or model-package bundling.
- Do not mark these model terms as MIT/CC0 merely because the Argos Translate library itself is MIT/CC0.
- Do not introduce an Argos model package as the Japanese translation source until the exact package provenance and licence are verified.
- No Argos model was downloaded or imported during U3.10. This licensing audit is distinct from linguistic human review, which remains post-release.

References:
- Argos maintainer model-origin/licence breakdown: https://community.libretranslate.com/t/model-licenses-for-argos-translate/2442
- Argos model package index: https://github.com/argosopentech/argospm-index/blob/main/index.json
- Argos Translate library/package architecture and library licence: https://github.com/argosopentech/argos-translate
- The package index itself does not currently declare a per-model licence field: https://github.com/argosopentech/argos-translate/issues/533


## Japanese text normalization

Unicode's normalization guidance distinguishes canonical normalization from compatibility normalization:
- NFC is suitable for canonical source/display text.
- NFKC collapses compatibility distinctions, including half-width/full-width katakana; this is useful for loose matching but is lossy and must not be blindly applied to arbitrary authored text.

U3.10's Japanese adapter therefore preserves source/display text with NFC and uses NFKC only in its search normalizer. Search aliases/readings remain explicit data fields; the adapter does not silently transliterate kana to romaji or change hiragana into katakana.

References:
- https://www.unicode.org/faq/normalization.html
- https://www.unicode.org/reports/tr15/

## IME and tokenizer strategy

Japanese text entry must account for IME composition. Dictionary filtering now ignores intermediate composition candidates and refreshes on composition completion. A final-value guard avoids duplicate filtering when browsers dispatch a trailing input event after compositionend.

For segmentation, the initial U3.10 foundation uses the browser's built-in `Intl.Segmenter("ja-JP", { granularity:"word" })`:
- No new network dependency, recurring service, dictionary download or third-party data licence is introduced.
- The adapter exposes surface segments, UTF-16 indices and `isWordLike`.
- If `Intl.Segmenter` is unavailable, the method returns `null`; it does not pretend whitespace or code-point splitting is Japanese word tokenization.
- This is segmentation only, not morphological analysis. It does not supply dictionary lemmas, POS tags, conjugation analysis or reliable readings. Those require explicit authored data or a separately evaluated morphological analyzer.

Kuromoji is a credible later candidate: it provides segmentation, POS tagging, lemmatization and readings, and its code is Apache 2.0. However, its bundled dictionary/statistical model has separate third-party notices/licensing, and the browser JavaScript distribution's size and runtime cost need measurement before inclusion. No Kuromoji or other tokenizer package was added in this checkpoint.

References:
- Intl.Segmenter API: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter
- Kuromoji features and licence: https://github.com/atilika/kuromoji
- Kuromoji.js package: https://github.com/takuyaa/kuromoji.js

## Implementation status at this research checkpoint

- Japanese registry profile remains inactive with all user-facing features disabled.
- Japanese adapter now includes NFC source preservation, search-only NFKC compatibility folding, kana/kanji/reading/romaji search fields, locale sorting and built-in word segmentation.
- Dictionary IME composition is handled explicitly.
- No Japanese content, JMdict/KANJIDIC2 data, official JLPT test material, external tokenizer, paid service or Supabase change was added.
- Focused CI and Windows resource-detail baseline are still being verified; do not infer passing results until the latest run completes.
