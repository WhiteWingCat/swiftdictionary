# Japanese content preparation contract

**Status:** U3.10 target-only support. Japanese remains inactive and hidden as a learning course; it is available as a translation target for the existing English, Simplified Chinese and Malaysian Standard Malay courses. This directory contains Japanese source-course metadata only; no Japanese learning-course dictionary or lesson package is shipped.

## U3.10 Japanese support for existing courses

U3.10 implements Japanese as a **translation/support language** for the existing English, Simplified Chinese and Malaysian Standard Malay courses. This is separate from the Japanese source-course package described by this directory. The support overlays live in the application content assets under `data/languages/japanese-*.js` and in private Quiz/EducationTile migration files; they do not add Japanese as a learning course or make this `ja` source package selectable. The separate translation-target selector exposes Japanese only as the explanation/support language for the three existing courses.

Latest verified feature-branch content checkpoint (U3.10 Japanese Dictionary completion; application branch `u3.10-japanese-preparation-performance`, 2026-12-18):

- Japanese Dictionary support is **complete across all three full runtime catalogues**: English **2,414/2,414 entries and 3,029/3,029 senses**; Simplified Chinese **1,710/1,710 entries and 1,849/1,849 senses**; Malaysian Standard Malay **3,848/3,848 entries and 3,870/3,870 senses**. The exact full-runtime audit loads 101 source assets and reports zero missing or partial entries/senses in every course.
- The final Malay tranches 51–54 add 159 source-linked Japanese entries. A dedicated regression verifies all 159 records against the exact Malay source; the exact runtime audit verifies the combined English, Chinese and Malay catalogues.
- Permanent Lessons: **72/72** in each of the three existing courses.
- Daily Learning: English **28 topics / 25 applications**, Chinese **6 / 7**, Malay **60 / 60**; English adaptive Revision has five translated topics.
- Daily Discovery: English **95/95**, Chinese **93/93**, Malay **93/93**.
- Private Quiz translation overlays: **117 English, 120 Chinese and 108 Malay** source questions. A read-only Production source-revision audit confirmed all 345 overlay IDs/revisions map to approved canonical question rows and meet the existing per-difficulty minimums. Staging imports only 333 approved revisions; nine retired and three missing source revisions are skipped.
- Private EducationTile translation overlays: **120 per course**, with **30 per Q/T/L/B question type per course**. Staging's preview/pending source rows are eligible only under its existing status constraint; Production remains approved-only.
- UI localization: **527** unique dynamic English-copy catalogue entries, with regression checks for registered messages, keyed HTML/JavaScript attributes and standalone information pages.
- Flashcards support Japanese Dictionary-derived cards and Japanese-translated custom-card/session snapshots.

The earlier English and Simplified Chinese completion tranches are retained in the history below. The final Malay completion checkpoint supersedes the earlier partial Malay counts. Exact-head U3.10 language foundation run **50211216102** passed **454/454 tests**, zero failures and zero skips, on application commit `35928d9c1e200589a1c4f0c9b4652f8faa8fc800`; its full-runtime audit confirms zero missing or partial Dictionary records across all three courses. The PWA contract passed on run **50210913644**, including service-worker/offline fallback and Cloudflare Pages preview smoke checks. The latest exact-head language-foundation rerun on commit `eefbfd5ecab5d21db55a3b020eaf70842de0177c` also passed **454/454 tests** in run **50212766053**. Subsequent changes are limited to CI path coverage and removal of a duplicate test assertion; the new exact-head regression suite is rerunning.

The overlay validator reported **19 content batch files / 705 rows**; all **26 U3.10 migration files** passed migration/content validation with no duplicate versions or content errors. The local Supabase/Auth/RPC integration previously passed on a disposable Staging-bootstrap schema, applying all seven structural migrations and 19 content batches, then passing Japanese overlay SQL assertions and authenticated Chromium Quiz, signed-out Flashcards/Preferences, Lessons allowance and Chinese Dictionary regressions (run `49747737296`). These are feature-branch preparation results only: the remote migrations remain unapplied. Japanese remains inactive as a learning course, while its translation-target selection and overlays are prepared for U3.10 after separately authorized Staging and Production database migration execution. No Staging or Production application content has been changed. AI-assisted translation and automated QA do not constitute human linguistic certification; human review remains post-release follow-up.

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
