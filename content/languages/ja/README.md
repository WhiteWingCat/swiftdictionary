# Japanese content preparation contract

**Status:** U3.10 preparation only. Japanese is inactive and hidden. This directory contains metadata only; no production Japanese dictionary or learning content is shipped.

## Record requirements

The deterministic validator is `scripts/japanese/validate-japanese-content.mjs`. A future JSON content file should contain an `entries` array. Each entry requires:

- A stable `ja.`-prefixed ID, NFC-preserved Japanese `word`, and a kana `reading`.
- One or more part-of-speech tags. Verbs and adjectives require an explicit conjugation class.
- A JLPT band N5–N1 marked `estimated`, with confidence and rationale. These bands are curriculum estimates, not official JLPT vocabulary lists.
- At least one sense with non-placeholder English, Simplified Chinese and Malaysian Standard Malay translations.
- Optional furigana segments must concatenate exactly to the headword and full kana reading. Example sentences and inflected forms, when present, require NFC text, readings and all three support-language translations for examples.
- Provenance: source type, source name, licence and licence status. Third-party/model-assisted material requires verified rights and source/attribution or model-version metadata before it can enter a content package.

## JLPT alignment

The JLPT has five levels (N5–N1), but the official FAQ explains that the vocabulary/kanji/grammar `Test Content Specifications` lists are no longer published after the 2010 revision. Therefore:
- Treat N5–N1 as estimated curriculum bands, never as an official exhaustive vocabulary list.
- Calibrate bands against the official summary of linguistic competence required at each level and official sample-question formats.
- Design for communicative competence, not vocabulary memorisation alone; the JLPT assesses language knowledge alongside reading and listening.
- Do not reproduce official practice-workbook questions or third-party passages without checking the relevant copyright and permission requirements.

Official references:
- JLPT FAQ on the discontinued Test Content Specifications: https://www.jlpt.jp/e/faq/
- JLPT levels and communicative competence: https://www.jlpt.jp/e/about/points.html
- Official practice workbooks and copyright notes: https://www.jlpt.jp/e/samples/sampleindex.html

## Linguistic and storage rules

- Preserve display/source text in NFC. NFKC compatibility folding is search-only; never overwrite source text with folded text.
- Store kana readings explicitly. Romaji is optional support metadata, not a replacement for kana.
- Record conjugation class for verbs and adjectives; do not infer full morphology from word segmentation.
- The current `Intl.Segmenter("ja-JP", { granularity: "word" })` adapter provides word segmentation only. It does not provide POS tagging, lemmatization, conjugation analysis or authoritative readings. Furigana must be supplied as explicit segments; the validator checks surface/readings alignment but does not generate it.
- Keep all six directed pairs explicit: ja→en, en→ja, ja→zh, zh→ja, ja→ms and ms→ja. Coverage in one direction never implies coverage in the reverse direction.

## QA and review

- Deterministic validation checks structure, Unicode normalization, required translations, estimated JLPT metadata, conjugation metadata and provenance/licensing.
- AI-assisted linguistic screening is a separate development QA step and must not be described as expert certification.
- Human linguistic review is post-release follow-up. The validator does not require a human-review approval status and rejects only misleading pre-release review-gate metadata.
- No third-party corpus or translation model may be imported without recording the exact source/version and verifying the applicable licence, attribution and redistribution terms.

Run the validator against a future content file with:

```sh
node scripts/japanese/validate-japanese-content.mjs path/to/japanese-content.json
```

The test fixture under `tests/fixtures` exists only to validate this contract and is not shipped as Japanese course content.
