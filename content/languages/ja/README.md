# Japanese source-course preparation and U4.0 expansion

**Current status:** U3.10 Japanese target-language content is present in Production for the existing English, Simplified Chinese and Malaysian Standard Malay courses. Japanese remains inactive as a separate learning course. U4.0 source-course implementation has started with a in-progress, explicitly non-runtime Japanese Dictionary source catalogue.

## U4.0 Japanese source-course implementation

### Japanese Lessons source package

The in-progress Japanese Lessons catalogue is `content/languages/ja/lessons/source-content.json`:
- 76 original source lessons: 15 estimated N5, 15 estimated N4, 16 estimated N3, 20 estimated N2 and 10 estimated N1.
- 228 practice questions, with three answer-keyed questions per lesson.
- N5 foundations include greetings, self-introduction, core sentence patterns, demonstratives, location particles, time, polite verbs, adjectives, requests, plans, existence, object marking, desire, ongoing actions and time/place ranges.
- N4 expansion covers past events, plain forms, comparisons, counters, giving/receiving, action examples, ability, opinions, reasons, polite prohibitions, past experiences, advance preparation, lack of necessity, advice and limited quantities. N3 expansion covers conditionals, causative and causative-passive forms, honorifics, indirect quotation, cause and effect, contrast, changing habits, regret, certainty, expectations, necessity, logical conclusions, concessions, proportional change and paraphrasing. N2 expansion covers formal concession, partial negation, unavoidable action, conditional response, topic scope, accompanying change, discovered results, risk, outcomes after long processes, evidence-based reasoning, emphasis, strong contrast, limitation, prior preparation, procedural prerequisites, factual grounds and difficult hypothetical situations. N1 expansion covers reaching outcomes, unavoidable changes, evidence-based decisions, combined factors, conformity to standards, unconditional scope, concession, parallel activities and unavoidable emotional or social reactions.
- Each lesson includes Japanese explanations, key points, examples with kana readings and romaji, common learner mistakes, and practice explanations.
- JLPT bands are internal curriculum estimates, not official exhaustive classifications. The package is source-only and is not runtime-enabled; en/zh/ms lesson translations remain separate reviewer-owned Translation Bus records.

The dedicated validator is `scripts/japanese/validate-japanese-lessons.mjs`; its regression suite is `tests/japanese-lessons-source.test.mjs`. The workflow `.github/workflows/u4.0-japanese-lessons-validation.yml` validates the source package and answer keys on relevant branch changes.

The runtime adapter is prepared but deliberately not activated:
- `scripts/japanese/export-japanese-lessons.mjs` converts the canonical source package into the existing three-tab Lessons contract.
- `data/japanese-lessons-u4.0.js` is generated from the source package; N5/N4 map to beginner, N3 to intermediate, and N2/N1 to advanced. The existing difficulty tabs are retained, with a Japanese-only JLPT level filter so learners can select N5 through N1 directly. Each practice record is adapted to the runtime's `q/options/answer` shape while retaining the source answer index.
- `js/core/content-loader.js` registers the Japanese Lessons asset and source package. Japanese example cards preserve the original Japanese phrase and display its kana reading underneath; a reviewer translation can appear below those lines.
- The Japanese language registry and manifest still mark the learning course inactive and Lessons runtime-disabled. This is preparation for integration testing, not permission to expose Japanese as an active course.
- Run `node scripts/japanese/export-japanese-lessons.mjs --check` to verify that the generated runtime asset exactly matches the canonical source package.


The source course is separate from the U3.10 Japanese translations used by existing courses. U4.0 source records are Japanese-only; the Translation Bus reviewer owns English, Simplified Chinese and Malaysian Standard Malay outputs. Do not add reviewer-owned target translations to Japanese source records, and do not manually rewrite rejected reviewer output without explicit owner approval.

The Japanese source catalogue is `content/languages/ja/dictionary/source-content.json`:
- Quality remediation batch 24 adds five contextual Kanji character records (次, 回, 県, 庁, 舎), aligned furigana and character-component links for the corrected `次回` and `県庁舎` headwords. The package now contains 82 character records. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-24`.
- Quality remediation batch 23 repairs 49 batch-04 time, duration, frequency and scheduling entries with specific definitions and natural examples; it also corrects the malformed `つぎかい` headword to standard `次回` (じかい). Readings are kana-only and affected revisions are incremented. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-23`.
- Quality remediation batch 22 corrects the malformed `けんちょうしょ` headword to the standard `県庁舎` (けんちょうしゃ), keeping its definition and contextual example aligned; the source revision is incremented. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-22`.
- Quality remediation batch 21 repairs 48 public-facility, transport, school and location entries with specific definitions and contextual examples; kana readings and romaji are aligned. Affected revisions are incremented. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-21`.
- Quality remediation batch 20 repairs 30 batch-04 descriptive adjectives with sense-specific definitions and contextual example sentences; kana readings and romaji are synchronized. Affected source revisions are incremented. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-20`.
- Quality remediation batch 19 repairs 150 batch-03 date, time, place, transport and nature records with specific Japanese definitions and contextual examples. The expanded audit now reports 714 generic definitions and 769 placeholder examples remaining: batch 03 contributes 218 definitions and 273 examples, while batch 04 contributes 496 definitions and 496 examples. This supersedes the earlier narrow audit, which missed batch-04 category templates. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-19`.
- Quality remediation batch 19 repairs 30 batch-04 onomatopoeia and descriptive-word entries with distinct lexical definitions and contextual examples. Kana readings and romaji are aligned; affected revisions are incremented. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-19`.
- Quality remediation batch 18 removes punctuation from all 30 example readings authored in batch 17, ensuring kana-only readings; affected source revisions are incremented. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-18`.
- Quality remediation batch 17 repairs 30 batch-04 verb records with lexical definitions and contextual examples. Kana readings and romaji are aligned; affected source revisions are incremented. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-17`.
- Quality remediation batch 16 normalizes all 60 example-reading fields authored in batches 14–15 to kana-only text without punctuation; affected source revisions are incremented. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-16`.
- Quality remediation batch 15 repairs 30 batch-04 household and personal-care entries with precise definitions and contextual examples; kana readings and romaji are aligned and affected revisions are incremented. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-15`.
- Quality remediation batch 14 repairs 30 batch-04 food and meal entries with precise definitions and contextual examples; kana readings and romaji are aligned and affected revisions are incremented. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-14`.
- Quality remediation batch 13 repairs 110 batch-04 travel, finance and sports records with precise definitions and contextual examples. A later expanded audit uncovered additional category-template definitions and examples in other batch-04 groups; batches 14 onward continue correcting those missed patterns. Root and example romanization are synchronized. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-13`.
- Quality remediation batch 12 replaces 150 generic definitions across arts, technology and travel with lexical meanings and contextual examples; it also corrects the nonstandard `こえんそう` headword to `えんそう` and repairs the related `えんそうか` definition. Romanization and readings are synchronized. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-12`.
- Quality remediation batch 11 corrects the malformed `しゅつせき` reading, separates `しゅっせき` (attendance) from `しゅっせきりつ` (attendance rate), and replaces both generic definitions and examples. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-11`.
- Quality remediation batch 10 repairs 150 batch-04 education, communication, workplace and arts entries with lexical definitions and contextual example sentences. Readings remain kana-only, romanization is synchronized, and affected source revisions are incremented. Catalogue version: `u4.0-ja-source-batch-04-family-01-quality-batch-10`.
- Quality remediation batch 09 replaces 116 repeated nature and health example templates with contextual Japanese sentences, kana-only readings and romanization. Fifteen particle romanizations were manually corrected for natural pronunciation. Affected source revisions are incremented; the catalogue version is `u4.0-ja-source-batch-04-family-01-quality-batch-09`.
- Quality remediation batch 08 replaces 116 generic batch-04 nature and health definitions with word-specific Japanese meanings. Source revisions are incremented and the manifest/content version is synchronized at `u4.0-ja-source-batch-04-family-01-quality-batch-08`.
- Quality remediation batch 06 repairs 30 additional batch-03 family, workplace and date vocabulary records with word-specific definitions and contextual Japanese examples. Batch 07 normalizes the 30 new example readings to kana-only form; affected source revisions are incremented. The catalogue version is `u4.0-ja-source-batch-04-family-01-quality-batch-07`.
- Quality remediation batch 05 normalizes the 120 newly authored example-reading fields to kana-only readings (without sentence punctuation), as required by the Japanese source contract. Each affected record revision is incremented. The catalogue version is `u4.0-ja-source-batch-04-family-01-quality-batch-05`.
- Quality remediation batch 04 repairs 30 additional batch-03 personal, clothing and family vocabulary records with word-specific definitions and contextual Japanese examples; each changed record revision is incremented. The catalogue version is `u4.0-ja-source-batch-04-family-01-quality-batch-04`.
- Quality remediation batch 03 repairs 30 additional batch-03 food and kitchen vocabulary records with word-specific definitions and contextual Japanese examples; each changed record revision is incremented. The catalogue version is `u4.0-ja-source-batch-04-family-01-quality-batch-03`.
- Quality remediation batch 02 repairs 30 additional batch-03 home and household vocabulary records with word-specific definitions and contextual Japanese examples; each changed record revision is incremented. The catalogue version is `u4.0-ja-source-batch-04-family-01-quality-batch-02`.
- Quality remediation batch 01 repairs 30 batch-03 food vocabulary records with lexical definitions and contextual Japanese examples; each changed record increments its revision. The catalogue version is `u4.0-ja-source-batch-04-family-01-quality-batch-01`.
- 82 kanji-character records and 1,794 lexical word headwords across the initial model pilot and source batches 01–04. Batch 03 adds 574 headwords; batch 04 adds 1,144 headwords across food, home, people, time, places, nature, health, education, communication, work, culture, technology, travel, finance, sports, grammar, adjectives, verbs, interjections and onomatopoeia. This remains an in-progress authoring package, not runtime content.
- Character records are distinct from lexical word records. Each character's contextual readings point to example words; compound entries link back through explicit character-component and Related Words edges.
- A character's grid reading is an explicitly selected contextual reading. It is not presented as the one universal reading of that kanji.
- Kana readings remain canonical; romaji is separate assistance text. Furigana is explicit, surface-aligned segment data and is required for kanji-bearing lexical headwords.
- JLPT bands are estimated N5–N1 curriculum placements, never official exhaustive classifications.
- Source text is NFC-preserved. Search-only compatibility normalization must not overwrite source strings.
- Every character and lexical word record has a positive integer `revision`. Increment only the affected record's revision whenever its translatable source payload changes; the Japanese Dictionary exporter uses this revision to invalidate stale Translation Bus output.
- The release target remains at least 1,000 unique lexical headwords. Character records, senses, examples and relationship edges do not count toward that target.

The U4.0 source-only validator is `scripts/japanese/validate-japanese-source-content.mjs`. It checks character/word identity, kana and romaji fields, contextual kanji readings, furigana alignment, parts of speech, conjugation classes, estimated JLPT bands, provenance, unique headwords and reciprocal character/compound relationships. It rejects embedded translation payloads. Use `--min-headwords=1000` only for final release-candidate validation.

Japanese Dictionary presentation direction:
- Character-centred compact grid, with meaningful standalone kanji records as tiles and complete compound vocabulary explored through Related Words.
- Keep full compound headwords independently searchable.
- Display the canonical Japanese written form regardless of supplementary display preferences.
- When romaji assistance is enabled, place it directly below the Japanese text.
- Show supplementary hiragana, katakana and furigana in the expanded word panel according to user preferences.
- Reuse the existing SwiftDictionary page appearance and responsive Dictionary grid conventions; do not introduce a Japanese-only visual theme.


## U3.10 Japanese support for existing courses

U3.10 implements Japanese as a **translation/support language** for the existing English, Simplified Chinese and Malaysian Standard Malay courses. This is separate from the Japanese source-course package described by this directory. Dictionary, Lessons, Daily Learning and UI-localization assets are in `data/languages/japanese-*.js`; Quiz and EducationTile use private approved translation overlays. These do not add Japanese as a learning course. A client-side cache-version defect meant some browsers could show the Japanese selector while running pre-U3.10 renderers. U4.0 PR #61 refreshes the affected asset URLs and Cloudflare Pages rewrite rules; the fix requires no translation regeneration or database migration.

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

The overlay validator reported **19 content batch files / 705 rows**; all **26 U3.10 migration files** passed migration/content validation with no duplicate versions or content errors. The local Supabase/Auth/RPC integration previously passed on a disposable Staging-bootstrap schema. A read-only Production audit on 2026-12-19 confirmed that all active approved Japanese Quiz overlays have exact source revisions: English 117, Chinese 120 and Malay 108. The 34 additional stale Chinese Quiz overlay rows belong only to retired source questions. EducationTile has 120 active approved overlays per course (30 per Q/T/L/B type), all matching current source revisions. No database write or migration is needed to repair the client cache defect. Japanese remains inactive as a learning course; its translation-target records are already present in Production. The Translation Bus source enqueue remains disabled, and no paid provider activation was used. AI-assisted translation and automated QA do not constitute human linguistic certification; human review remains post-release follow-up.

## Record requirements

**Legacy U3.10 fixture contract only — not the U4.0 Japanese source schema.** The deterministic validator `scripts/japanese/validate-japanese-content.mjs` preserves the earlier translation-required preparation fixture. Do not use this en/zh/ms-required structure for U4.0 source-course authoring. U4.0 source records use `scripts/japanese/validate-japanese-source-content.mjs` and the source-only package above. The legacy fixture validator's historical requirements were:

- A stable `ja.`-prefixed ID, NFC-preserved Japanese `word`, and a kana `reading`.
- One or more part-of-speech tags. Verbs and adjectives require an explicit conjugation class.
- A JLPT band N5–N1 marked `estimated`, with confidence and rationale. These bands are curriculum estimates, not official JLPT vocabulary lists.
- Explicit headword translations into English, Simplified Chinese and Malaysian Standard Malay, each with its own translation provenance/licence record.
- At least one sense with non-placeholder English, Simplified Chinese and Malaysian Standard Malay translations.
- Non-placeholder headword translations in English, Simplified Chinese and Malaysian Standard Malay. Every translated text value is stored in NFC.
- A separate `translationProvenance` record for each of `en`, `zh` and `ms` on Japanese source entries. This metadata applies to headword, sense and example translations unless a more specific field-level override is supplied; it must not be inferred from the Japanese source entry's licence. For incoming English/Chinese/Malay→Japanese translations, record headword provenance at `translationProvenance.ja` and each sense's provenance at `senses[].translationProvenance.ja`.
- Optional furigana segments must concatenate exactly to the headword and full kana reading. Example sentences and inflected forms, when present, require NFC text, readings and all three support-language translations for examples.
- Source `provenance`: source type, source name, licence and licence status for the Japanese entry itself. Each target-language translation has its own `translationProvenance` entry using the same schema. Third-party/model-assisted material requires verified rights and source/attribution or model-version metadata before it can enter a content package. In particular, do not assume that a source dictionary's rights extend to its non-English translations.

## Japanese source expansion batches

- Batch 03 adds 574 lexical records (650 total in the current authoring package, including the original 76 pilot entries). This is an in-progress source-only expansion; the new entries contain no reviewer-owned English, Chinese or Malay translations and are not runtime-enabled. Linguistic review and Translation Bus output remain separate follow-up work.



## Japanese Dictionary filters

The source catalogue now carries stable `categories` topic IDs on every lexical entry. The prepared filter module `japanese-category-filters.js` exposes four independent facets:
- **Topics:** daily life, food, home/objects, people, time, places, nature, health, education, communication, work, culture, technology, travel, finance, sports, grammar, qualities, verbs, onomatopoeia and interjections.
- **Part of speech:** nouns, verbs, i-adjectives, na-adjectives, adverbs, conjunctions and interjections.
- **JLPT curriculum band:** estimated N5 through N1; never presented as official exhaustive vocabulary classification.
- **Writing system:** kanji-containing, kana-only and katakana entries.

The source validator now enforces the allowed topic IDs and word-class tags. The filter module is intentionally **prepared but not runtime-loaded** while Japanese remains inactive as a separate learning course. This avoids affecting the existing English, Chinese and Malay course interfaces or their U3.10 Japanese translation overlays. It can be activated with the Japanese Dictionary source exporter/runtime integration.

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

Run the U4.0 source validator with:

```sh
node scripts/japanese/validate-japanese-source-content.mjs content/languages/ja/dictionary/source-content.json
```

For a release-candidate package, add `--min-headwords=1000`. The older `tests/fixtures/japanese-content-valid.json` fixture validates only the legacy U3.10 translation-required contract and is not shipped as Japanese course content.


## Japanese word families

The source package now contains nine curated shared-kanji word families linking 34 existing lexical headwords. Each family identifies a representative word, the shared character, member headword IDs, and explicit Japanese relationship notes. The word links are also exposed through each member's `wordFamilyIds` and `relatedWordIds` so a future Japanese detail panel can present them in the same discoverable Related Words pattern used elsewhere in SwiftDictionary. Families are curated explicitly; membership is never inferred from substring matching. Family links do not count toward the unique lexical headword total.

Current source content version: `u4.0-ja-source-batch-04-family-01-quality-batch-14`.


## U4.0 Japanese Lessons

The Japanese Lessons source package is `content/languages/ja/lessons/source-content.json`.

- The first authoring batch contains 10 everyday Japanese N5 lessons and 30 practice questions. Topics cover greetings, self-introduction, noun sentences, demonstratives, location particles, time and routines, polite verb forms, adjectives, requests/permission and plans/invitations.
- The curriculum is organized across estimated JLPT N5–N1 bands. These are internal teaching placements, not official exhaustive JLPT grammar or vocabulary lists.
- Each lesson has a stable `ja.lesson.n5.*` ID, positive source `revision`, topic/category metadata, Japanese explanations, key points, examples with kana readings and romaji assistance, common mistakes, and deterministic multiple-choice answer indexes.
- Japanese example phrases, readings and romaji are learning-source material. Translation Bus outputs for English, Simplified Chinese and Malaysian Standard Malay must remain separate reviewer-owned records; do not embed translations into the Japanese source package.
- Package-level source provenance is recorded alongside a positive revision on each lesson. The validator checks NFC Japanese text, kana readings, romaji format, answer indexes, lesson identity, estimated JLPT bands, provenance and the source-only translation boundary.
- This first batch is authoring content only. It is not loaded into the runtime and does not activate Japanese as a learning course.

Validate with `node scripts/japanese/validate-japanese-lessons.mjs` and run `node --test tests/japanese-lessons-source.test.mjs`.
