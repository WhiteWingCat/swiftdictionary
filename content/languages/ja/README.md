# Japanese content preparation contract

**Status:** U3.10 preparation only. Japanese is inactive and hidden. This directory contains metadata only; no production Japanese dictionary or learning content is shipped.

## Record requirements

The deterministic validator is `scripts/japanese/validate-japanese-content.mjs`. A future JSON content file should contain an `entries` array. Each entry requires:

- A stable `ja.`-prefixed ID, NFC-preserved Japanese `word`, and a kana `reading`.
- One or more part-of-speech tags. Verbs and adjectives require an explicit conjugation class.
- A JLPT band N5–N1 marked `estimated`, with confidence and rationale. These bands are curriculum estimates, not official JLPT vocabulary lists.
- Explicit headword translations into English, Simplified Chinese and Malaysian Standard Malay, each with its own translation provenance/licence record.
- At least one sense with non-placeholder English, Simplified Chinese and Malaysian Standard Malay translations.
- Non-placeholder headword translations in English, Simplified Chinese and Malaysian Standard Malay. Every translated text value is stored in NFC.
- A separate `translationProvenance` record for each of `en`, `zh` and `ms` on Japanese source entries. This metadata applies to headword, sense and example translations unless a more specific field-level override is supplied; it must not be inferred from the Japanese source entry's licence. For incoming English/Chinese/Malay→Japanese translations, record headword provenance at `translationProvenance.ja` and each sense's provenance at `senses[].translationProvenance.ja`.
- Optional furigana segments must concatenate exactly to the headword and full kana reading. Example sentences and inflected forms, when present, require NFC text, readings and all three support-language translations for examples.
- Source `provenance`: source type, source name, licence and licence status for the Japanese entry itself. Each target-language translation has its own `translationProvenance` entry using the same schema. Third-party/model-assisted material requires verified rights and source/attribution or model-version metadata before it can enter a content package. In particular, do not assume that a source dictionary's rights extend to its non-English translations.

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
- Keep all six directed pairs explicit: ja→en, en→ja, ja→zh, zh→ja, ja→ms and ms→ja. Coverage in one direction never implies coverage in the reverse direction. For en/zh/ms→ja, the source-language package must carry entry-level `headwordTranslations.ja` plus `translationProvenance.ja`, and per-sense `senses[].translations.ja` plus `senses[].translationProvenance.ja`; registering ja→source does not create the reverse records.

## AI-led linguistic screening checklist

During development, run an AI-assisted accuracy pass over each batch and its neighbouring context. This is a screening aid, not expert certification. Check at least:

- Headword spelling, kana reading, kanji selection and context-specific readings; do not assume one reading per kanji.
- Okurigana, rendaku, long vowels, small kana, sokuon and common orthographic variants.
- Part of speech and conjugation class; distinguish godan, ichidan, irregular, suru/kuru, i-adjectives and na-adjectives.
- Transitive/intransitive verb pairs, particles, counters, auxiliaries, politeness level and register.
- Sense boundaries and natural example sentences; avoid merging homonyms or treating a context-specific gloss as universal.
- Japanese/Chinese cognates and false friends; Simplified Chinese support must not be a literal character-by-character gloss.
- Malaysian Standard Malay wording rather than Indonesian-only vocabulary; English and Chinese translations must preserve the Japanese sense and register.
- Furigana segment alignment, sentence readings and punctuation.
- JLPT band rationale as an estimated curriculum placement, not an official classification.
- Duplicate headwords/senses, missing translations, placeholder text and inconsistent metadata.

When evidence is uncertain, lower the confidence and record the uncertainty instead of inventing a reading, grammatical rule, source or official JLPT classification.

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
