# U3.6 Phase 2 — English Dictionary tranche 12 implementation

Date: 2026-12-11
Feature branch: u3.6-phase2-english-dictionary

## Implementation

Added 25 new runtime English headwords: acknowledgement, apology, arrangement, announcement, invitation, conversation, discussion, explanation, introduction, reminder, response, warning, compliment, greeting, farewell, silence, slogan, translation, wording, accountability, accountant, applicant, cooperation, coordinator and department.

Every entry includes an IPA transcription, English definition and two contextual English examples, Simplified Chinese definition and two Chinese examples, category and AI-assisted provenance. The corresponding Malay overlay supplies a Malaysian Standard Malay headword, definition and two Malay examples.

Registered data/english-expansion-u3-6-batch-12.js and data/languages/english-u3-6-malay-translations-12.js in the runtime loader and manifest. Updated content version to u3.6.0-phase2-p9, asset cache version and build revision. Updated validator and Node tests to cover tranche 12 and the cumulative count. Removed the implemented words from the tranche 12 candidate queue; 124 editorial candidates remain.

## Verification

GitHub Actions run #128 on commit 60c745b8bd13a08a505158705221717052b776df passed the English expansion validator, cumulative U3.6 English Dictionary validator, targeted Node tests for dictionary batch content/translation overlay/search index, and Chromium English Dictionary browser regression.

Runtime catalogue: 1,875 unique English headwords (810 baseline + 506 legacy expansion + 559 U3.6 additions). At least 125 further unique entries are needed to exceed 2,000.

## Release boundary

Changes are limited to the feature branch and documentation branch. No PR, staging preview, Production deployment, Supabase operation, migration, main merge or database write was performed. Continue dictionary expansion on the same feature branch. Larger batches (over 100 entries) remain preferred when complete content and QA can be maintained.
