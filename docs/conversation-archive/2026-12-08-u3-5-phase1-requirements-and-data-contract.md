# 2026-12-08 — U3.5 Phase 1 requirements and data-contract decisions

## Owner direction

The owner authorized Phase 1 and confirmed:
- AI-assisted linguistic content should be marked approved for publication on the live website so the owner and friends can review it in real use.
- Accuracy must still be pursued carefully; approval is not permission to be careless.
- Dictionary catalogue expansion is held until the owner initiates Phase 2.
- Pinyin Family results remain limited to characters already present in the SwiftDictionary Chinese Dictionary catalogue. Missing common characters are added during the dedicated Dictionary phase, not pre-emptively in Phase 1.

## Phase 1 scope and safety boundary

Phase 1 is requirements, data-contract and content-architecture work only. No app code, feature branch, content package, database row, schema, migration, staging deployment or production deployment was changed. No new character or vocabulary entry was added.

## 1. Publication and correction policy

All newly authored or AI-assisted Chinese linguistic content in the U3.5 candidate is to carry publication status approved, per the owner's explicit direction, and may be included in the live-site candidate for community review.

This status means **owner-authorized for live review**, not independently verified by a native-language reviewer. Keep separate metadata for:
- contentStatus: approved for publication, or needs_correction / retired after feedback.
- reviewBasis: ai_assisted_owner_approved_for_live_review.
- provenance: source, source identifier/version, licence and transformation notes.
- reviewNotes: concise uncertainty, known limitation or feedback reference where useful.
- correctionHistory: dated record of affected record, old/new value, reason and change reference; do not collect personal information about reviewers.

Do not display internal editorial metadata to learners unless a dedicated disclosure UI is later approved. Do not claim human reviewed, native-speaker verified or equivalent. Use automated checks and careful linguistic reasoning before marking content approved. High-risk ambiguity, polyphonic readings and context-sensitive meanings should be checked against reliable references; if unresolved, omit the questionable assertion or present the ambiguity clearly rather than invent certainty. Live feedback should be triaged and corrected in the next content update, with critical misleading errors prioritised.

## 2. Chinese Dictionary data contract (for Phase 2 implementation)

Use stable IDs and normalized structured records rather than delimiter-separated display strings.

### Character / reading
- characterId: stable catalogue identifier.
- character: one Simplified Chinese Han character.
- readings[]: one record per verified Mandarin reading; fields pinyin, tone (1–4 or neutral), syllableKey, optional readingNote, and linked sense IDs.
- Polyphonic characters may have multiple reading records. A reading appears once in each applicable family; duplicate character/readings are removed within a tone group.
- Existing catalogue membership remains the source of truth for Pinyin Family navigation.

### Common Contexts
- contextId, characterId or vocabularyId, optional senseId.
- chinese: natural lexical word or phrase.
- pinyin: correctly segmented phrase pinyin with tone marks.
- meaning: concise context-specific explanation.
- translations: language-keyed en, zh, ms values, with Chinese–Chinese wording authored as a useful explanation rather than a blank/self-translation.
- provenance, contentStatus, reviewBasis, reviewNotes.
- Contexts are lexical collocations/usage contexts, not generic conversation sentences.

### Related Words
- relatedWordId, characterId, optional senseId.
- word, pinyin, meaning, language-keyed translations (en, zh, ms).
- Optional relationship type such as contains_character, same_sense, or semantic_related; do not imply a stronger linguistic relationship than the record supports.
- provenance, contentStatus, reviewBasis, reviewNotes.
- Prefer natural, useful vocabulary and sense relevance over mechanical character combinations.

### Pinyin Family
- Derive an index from verified reading records; do not maintain a second manually divergent character list.
- Family key is the standard Mandarin Hanyu Pinyin initial+final syllable with lexical tone removed.
- Group display by tones 1, 2, 3, 4 and neutral. Neutral tone is explicit; a missing tone mark must never be silently interpreted as neutral.
- A polyphonic character can occur in multiple families only where each reading is verified.
- Display each catalogue character once per applicable tone group with its reading and concise selected-language meaning. Selecting it opens the normal Dictionary detail.
- Phase 1 defines this contract only. No catalogue changes are allowed until Phase 2.

## 3. Pinyin normalization contract

- Normalize Unicode to NFC before parsing; accept canonical tone-marked Hanyu Pinyin and numeric-tone input in source/authoring tools.
- Normalize case and whitespace; preserve syllable boundaries.
- Convert tone-marked vowels and numeric tone suffixes to a canonical syllable plus explicit tone value.
- Preserve ü as the canonical umlaut vowel; normalize accepted u: spelling to ü only in valid Hanyu Pinyin contexts. Do not globally rewrite ordinary u.
- Apply standard orthographic conventions (including j/q/x plus u representations where the underlying sound is ü) consistently in the normalized key.
- Neutral tone is an explicit fifth tone state, not tone missing. Reject ambiguous unmarked syllables unless the source record explicitly declares neutral tone.
- Parse polyphonic readings as separate reading records; reject malformed slash-delimited values at validation time rather than silently guessing.
- Deduplicate by character + canonical syllable + tone + linked sense; preserve genuinely distinct readings and sense associations.
- Unit tests must cover tone marks, numeric tones, neutral tone, ü/u: handling, Unicode normalization, syllable boundaries, polyphonic readings and duplicate detection.

## 4. Initial coverage targets and phase placement

Phase 0 baseline: 725 unique Chinese character records (206 base + 519 expansion), 299 tone-neutral pinyin groups, 188 multi-character groups, 97 slash-reading records, of which 10 lack explicit sense arrays. The ma family lacks 骂 in the current catalogue.

- Phase 1 adds zero characters and zero vocabulary entries.
- Phase 2 Dictionary expansion target: grow the 725-character baseline by at least 15% (minimum 109 net new, non-duplicate character records; target floor 834 total), subject to source/licence verification and quality. Do not count variants or duplicate readings as new characters.
- Phase 2 should ensure all existing catalogue entries have structured reading records and that the 10 multi-reading records without explicit sense arrays are resolved or explicitly documented as unresolved before family display.
- Common Contexts target: at least 2 useful context records per in-scope character/sense where reliable contexts exist; prioritize common/high-frequency meanings first. Do not fabricate contexts to hit a quota.
- Related Words target: at least 3 useful related-word records per in-scope character where linguistically justified; prioritize relevance and natural usage over numeric completion.
- Translation coverage target for each published context/related-word record: en, zh, and ms fields present for supported language pairs. The zh field is a learner-facing Chinese explanation, not a duplicate of the headword.
- These are candidate content targets, not a commitment to generate low-quality filler. Any shortfall must be reported with reason and remaining coverage.

Other feature targets are to be set at the start of their own implementation phases from the Phase 0 inventory; this avoids pre-authoring content before the relevant content contracts and QA are in place.

## 5. Translation and feature decisions

- Keep supported course/translation pairs, including English–English, Chinese–Chinese and Malay–Malay. Switching translation language must refresh every dependent label, explanation, context, related word and question without stale cached text.
- Chinese Daily Learning Malay coverage is a known gap. Define and author the translation package in the Daily Learning phase; do not silently substitute English when Malay is selected.
- Quiz: preserve the authenticated server snapshot and server-only answer keys. Phase 4 must trace the 63 direct zh-to-ms fill-blank rows and confirm whether they remain active or are legacy before changing the runtime path.
- Flashcards: retain existing runtime behavior until Phase 5 reconciles the draft metadata discrepancy. Owner publication policy means intended candidate records may be marked approved in the content source, but no bulk status mutation or database update is part of Phase 1.
- Chinese–Chinese Flashcard Translation mode must be explicitly defined during Phase 5; do not imply all 1,447 records have Chinese translation coverage when only 71 currently advertise it.
- EducationTile: preserve existing Q/T/L/B/R behaviour and private answer-key model. Production-approved and Staging-preview status difference remains environment-specific; do not bulk promote Staging content in Phase 1.
- Malay support: owner approval for live review does not waive source/model licence verification. Verify Argos model and corpus licensing before redistributing generated translations; retain the best available Malaysian Standard Malay quality and correct errors from live feedback.

## 6. Provenance, licensing, privacy and performance

- Audit provenance of the original 206 Dictionary base entries before making any blanket claim that the full catalogue has complete source attribution.
- Preserve CC-CEDICT CC BY-SA 4.0 attribution/share-alike obligations and Unicode Unihan notices. Verify the exact Argos model-package and corpus licences before redistribution. Do not infer licence permission from a successful local translation.
- No reviewer identity, account tracking or per-character click analytics is needed for community correction. Use the existing feedback channel or a non-identifying content issue reference; do not add raw answer logging.
- Preserve Google sign-in, account isolation, RLS, server-only Quiz answers, age-16+ safeguards and deletion semantics.
- Keep Chinese content lazy-loaded. Build Pinyin Family lookup from the selected Chinese package or a compact derived index; do not force the full catalogue or new feature UI into the initial HTML shell. A separate on-demand Dictionary detail module remains the preferred implementation direction, subject to Phase 2 source inspection.
- No new paid service, recurring infrastructure or Production/Staging schema change is justified by Phase 1.

## 7. Phase 1 acceptance criteria

- The Common Contexts, Related Words, Character/Reading and Pinyin Family contracts are explicit and machine-validatable.
- Pinyin normalization and tone/polyphonic rules are testable with positive and negative cases.
- Publication status is approved by owner instruction while review basis remains transparently AI-assisted/live-review, not falsely human-reviewed.
- Phase 2 Dictionary expansion is explicitly deferred; Phase 1 adds no dictionary content.
- Language-pair refresh, Malay Daily Learning gap, Quiz direct-row investigation, Flashcard status/mode decisions and EducationTile environment boundary are assigned to the appropriate feature phases.
- Provenance/licensing, privacy and lazy-loading constraints are documented.
- No application/database/hosting operation has been performed.

## Status

Phase 1 requirements/data-contract design: **COMPLETE**. Phase 2 Dictionary implementation: **NOT INITIATED — awaiting owner direction**.
