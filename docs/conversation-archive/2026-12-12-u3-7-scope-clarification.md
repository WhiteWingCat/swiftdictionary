# U3.7 Malay Expansion — owner scope clarification (2026-12-12)

## Owner decision

The owner narrowed U3.7. Malay Permanent Lessons already have substantial coverage from the earlier Malay course work, so expanding Permanent Lessons is explicitly out of scope for this update. U3.7 is limited to four workstreams:

1. **Malay Dictionary expansion — primary focus.** Expand coverage of Malay base words and their morphological/derivational families. Add structured prefix, suffix, infix, circumfix and other relevant word-form relationships where linguistically appropriate, especially forms that change meaning, word class or grammatical function. Owner examples include `ber-`, `per-`, `men-`, `meng-` and `-nya`. Treat these as examples, not an exhaustive or automatically applicable list. Record the base form, affix/form, resulting form, part of speech/function, meaning change and usage constraints accurately. Account for Malay morphophonemic/allomorphic spelling changes (for example, nasal-prefix variants) rather than mechanically attaching affixes. Distinguish productive derivation from inflection, clitics/particles and unrelated lookalike strings. Avoid invalid, redundant or misleading family groupings.
2. **Daily Learning expansion.** Increase the amount and breadth of Malay Daily Learning content, preserving the existing activity types, language-pair behaviour, scheduling/rotation and allowance rules unless separately approved.
3. **Quiz question-bank expansion.** Add a substantial, validated body of Malay Quiz questions with appropriate coverage across the supported question formats, difficulty and course/translation pairs. Preserve existing approved questions and session/history behaviour.
4. **Games question-bank expansion.** Expand Malay question content for existing Games activities, preserving each game's content contract, difficulty/variety, language-pair support, allowances and gameplay behaviour.

## Explicitly excluded

- Do not spend U3.7 expanding the Malay Permanent Lessons catalogue; its existing substantial coverage is considered sufficient by the owner.
- No new Lessons benefit/unlock system is part of U3.7; that remains the separately approved U4.1 milestone.
- This scope clarification does not authorize Production data changes, Supabase migrations, main merge or deployment.

## Planning and quality requirements

- Audit the current live/repository Malay Dictionary, Daily Learning, Quiz and Games inventories before setting numeric targets or adding content. Identify existing morphology that is present but not correctly categorized, as well as missing high-value word families.
- Prioritize broad, meaningful batches and validate for duplicate entries, incorrect affixation, spelling alternations, part-of-speech/function errors, semantic drift and Malaysian Standard Malay usage.
- For every expansion, follow MDR Section 2: legal/privacy and licensing review, selected-course/translation refresh checks, performance/scalability safeguards, focused risk-based regression and explicit production gates.
- Preserve the free and unlimited Dictionary search experience. Do not introduce paid services or unnecessary collection of raw practice answers.

## Recovery and change boundaries

- Documentation-only scope update on `docs/master-development-record`.
- No application source, database, Staging, Production, Cloudflare Pages or `main` changes.
- The current MDR roadmap entry is the canonical U3.7 scope; this archive preserves the owner's clarification.


## Required U3.7 completion task — navigation prompts and achievements

After all four U3.7 content workstreams (Malay Dictionary morphology/word families, Daily Learning activities, Quiz questions and Games questions) have been implemented, perform a cross-feature content-consistency pass:

- Review every existing navigation prompt and update its wording, descriptions and contextual guidance wherever the newly added Malay content changes what the user can find or do. Keep prompts accurate for the selected course and translation language; do not leave stale counts, examples, labels or claims.
- Review the existing achievements and update their descriptions, displayed content, progress/criteria and any related guidance so they correctly represent the expanded Malay content and activities. Preserve achievement identity, earned state, account progress and historical records unless a separately approved design requires otherwise; do not reset or silently rewrite user progress.
- Check the affected navigation prompts and achievements across the supported course/translation selections, including switching away from and back to Malay, so content and descriptions refresh correctly and do not leak stale course-specific text.
- Derive any counts, thresholds or completion criteria from the final approved content inventory rather than guessing. Do not invent achievements or alter reward/eligibility rules without a separate owner-approved decision.
- Run focused regression for the navigation and achievement surfaces, selector refresh, progress persistence and any shared component/data contract directly affected. No full regression by default unless the impact analysis warrants it.

This work begins only after the four content workstreams are implemented and validated. It is a required U3.7 completion/polish task, not a fifth content expansion stream. It does not authorize Production database changes, migration, merge or deployment by itself.
