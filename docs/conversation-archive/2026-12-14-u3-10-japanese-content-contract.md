# U3.10 Japanese content contract and deterministic QA foundation

**Date:** 2026-12-14  
**Application branch:** `u3.10-japanese-preparation-performance`  
**Checkpoint:** `e4ef3bf094975fd59189c49b5ceae5e4382743c9`

## Scope and availability

Japanese remains inactive as a learning course throughout U3.10. The `content/languages/ja` directory contains only a preparation manifest and a content-contract README; there is no Japanese source-course dictionary, lesson, Daily Learning item, Quiz question or Flashcard deck. Following subsequent owner clarification, U3.10 separately includes Japanese translation overlays for existing English, Simplified Chinese and Malaysian Standard Malay courses. Those target overlays live in the existing course assets and private translation-overlay tables, not in a Japanese source-course package.

The original six-pair preparation plan is superseded for the three existing-course-to-Japanese directions. U3.10 now implements:
- en→ja
- zh→ja
- ms→ja

The reverse Japanese-source directions (ja→en, ja→zh, ja→ms) remain planned for U4.0. Each direction is independent; A→B never implies B→A. Japanese remains unavailable as a learning-course language.

## Deterministic content validator

Added `scripts/japanese/validate-japanese-content.mjs` and a non-shipped test fixture at `tests/fixtures/japanese-content-valid.json`.

Each future entry requires:
- Stable `ja.`-prefixed identifier, NFC-preserved headword and kana reading.
- Headword translations into en/zh/ms, with independent target-language provenance. Sense and example translations require all three targets; the entry-level translation provenance applies unless a field-specific override is provided.
- Part-of-speech tags; verbs require a valid conjugation class (godan, ichidan, irregular, suru or kuru), and i-/na-adjectives require the matching class.
- JLPT N5–N1 estimated band, confidence and rationale. The validator rejects unsupported bands and any claim that a band is an official classification.
- Optional furigana segments whose surfaces concatenate exactly to the headword and whose readings concatenate to the full kana reading.
- Explicit headword translations into English, Simplified Chinese and Malaysian Standard Malay, with separate per-target translation provenance. This translation provenance applies to headword, sense and example translations unless a field-specific override is introduced.
- At least one sense with non-placeholder English, Simplified Chinese and Malaysian Standard Malay translations.
- Optional examples and inflected forms, with NFC text, kana readings and complete support-language translations for examples.
- Provenance source type, source name, licence and licence status. Third-party material requires verified rights, URL and attribution; model-assisted material requires verified rights plus model name/version and generation timestamp.
- Globally unique entry and sense IDs.

The validator permits human review to be absent or marked only as post-release pending/completed. It does not create a pre-release human-review gate. Rights/provenance checks remain deterministic prerequisites for third-party/model-assisted material.

The shared package layer also has focused tests for en→ja, zh→ja and ms→ja headword and sense registration. Each source package must carry entry-level `headwordTranslations.ja` / `translationProvenance.ja` and per-sense `translations.ja` / `translationProvenance.ja`. A preflight test confirms incomplete provenance is rejected before any headword or sense pair is partially registered. A generic provenance object without the `ja` target key is also rejected; source-language provenance cannot be reused as target-language translation provenance.

## Superseding owner clarification — 2026-12-16

The original “Japanese remains inactive and hidden” decision applies to Japanese as a learning course, not to Japanese as a translation/support language for the existing courses. The owner clarified that U3.10 is intended to translate existing English, Chinese and Malay course content into Japanese rather than expand a separate Japanese course. The implementation therefore keeps `ja` inactive in the course registry and learning selectors, while enabling it as a translation target in the main translation selector and account preferences. The database learning-language constraint remains `en/zh/ms`; the translation-language preference allows `ja`.

Current translation coverage is partial and is reported separately from course availability: Dictionary overlays cover 810 English, 206 Chinese and 650 Malay entries; runtime dictionary audits continue to report untranslated source entries. Quiz and EducationTile overlays are separate private tables and do not create Japanese source questions. No Japanese learning-course package is launched by this change.

## Linguistic safeguards

- Store source/display text in NFC; apply NFKC compatibility folding only to search queries/matching, never to stored source text.
- Readings are explicit kana fields; romaji is optional support metadata.
- Browser-native `Intl.Segmenter("ja-JP", { granularity:"word" })` is only a word segmenter. It does not provide POS tagging, lemmatization, conjugation analysis, furigana alignment or authoritative readings.
- JLPT levels are estimated curriculum bands. The official JLPT FAQ says the post-2010 vocabulary/kanji/grammar Test Content Specifications are not published; use the official level-competence summaries and sample-question formats for calibration, not an invented “official word list”.
- The Japanese package README includes an AI-led screening checklist for readings, okurigana, conjugation, transitivity, particles, register, false friends, Malay/Chinese translation quality and JLPT rationale. This is a development screening aid, not expert certification.
- Do not reproduce official practice-workbook questions or third-party passages without checking copyright and permission requirements.

## Existing translation-model provenance issue

The existing Malay support Quiz translation source uses Argos en-ms 1.9 and zh-en 1.9. The Argos maintainer's model-origin breakdown identifies both exact packages as OPUS-MT CC BY 4.0, distinct from Argos Open Tech-trained MIT/CC0 models. The source/manifest now record `CC-BY-4.0` with attribution review pending; the exact package README/NOTICE and upstream OPUS corpus terms still require verification. No new Argos model or Japanese corpus was imported. See [Japanese data and tokenizer research](2026-12-14-u3-10-japanese-data-and-tokenization-research.md).

## Validation evidence

Latest U3.10 language foundation run [#49251662734](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49251662734) passed:
- **37 tests passed, 0 failed, 0 cancelled.**
- Syntax checks for shared language modules and the Japanese validator.
- Japanese registry inactivity, Unicode/search, word segmentation, package translation, IME composition, inactive-loader rejection.
- Explicit en→ms / zh→ms supplemental asset routing and English Dictionary concurrent loading.
- Live language manifest consistency, the three U3.10 Japanese target-only pairs plus three reverse pairs planned for U4.0, Chinese-to-Malay Quiz translation metadata and Malay Production package counts.
- Japanese validator valid/invalid fixture tests, CLI readiness without a corpus, and CLI validation of the test-only fixture.

The fixture is not referenced by the Japanese manifest and is not included in any production asset list.

## Guardrails

No Supabase writes/migrations, Staging or Production changes, public preview, merge or deployment occurred. Human linguistic review remains post-release and is not a development gate.


## Field-level translation provenance follow-up

A further QA review found that entry-level source provenance alone was insufficient: a Japanese headword/source dictionary licence must not be assumed to cover independently sourced or generated English, Chinese and Malay translations. The contract now requires:

- Non-placeholder headword translations in all three support languages.
- A separate `translationProvenance` record for each of `en`, `zh` and `ms`, validated using the same owner-authored / third-party / model-assisted rules as source provenance.
- NFC normalization for translated strings as well as Japanese source/headword/reading fields.
- The package adapter preserves source provenance, per-language translation provenance and optional post-release human-review status alongside Japanese reading, furigana, conjugation, JLPT, forms and examples.

The entry-level `provenance` describes the Japanese source record. The three `translationProvenance` records apply to headword, sense and example translations unless a future field-specific override is explicitly introduced. This is particularly important where a third-party dictionary's non-English glosses have separate copyright conditions.

The test-only fixture now includes headword translations and explicit owner-authored translation provenance. New deterministic tests reject missing headword translations, missing per-language provenance, unverified third-party translation provenance and non-NFC support-language text. This is a licensing/data-quality control, not a human-review gate.
