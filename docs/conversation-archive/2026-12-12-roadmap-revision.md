# SwiftDictionary roadmap revision — 2026-12-12

## Owner decision

The owner approved a revised forward roadmap after U3.6 English Expansion was confirmed live on the main website. U3.7 and U3.8 retain their existing scope and order. U3.9 onward is revised as follows:

1. **U3.7 — Malay Expansion** (unchanged).
2. **U3.8 — Subscription Implementation** (unchanged).
3. **U3.9 — SwiftDictionary Application Implementation** (newly inserted).
4. **U3.10 — Japanese Preparation & Performance Update** (moved from U3.9 without changing its intent).
5. **U4.0 — Japanese Expansion** (retained).
6. **U4.1 — Permanent Lessons Benefits** (new).
7. **U4.2 — Quiz Add-on** (new).

## New milestone scope

### U3.9 — SwiftDictionary Application Implementation

Introduce the planned SwiftDictionary application implementation as its own milestone before Japanese preparation. Platform, technical architecture, distribution, account/session handling, offline behaviour, privacy, and release scope remain to be defined during its planning phase; this roadmap entry does not pre-approve a platform or implementation approach.

### U3.10 — Japanese Preparation & Performance Update

Move the previous Japanese preparation/performance milestone from U3.9 to U3.10. Its preparation, multilingual architecture, performance and scalability intent remains in the roadmap, ahead of Japanese content expansion.

### U4.1 — Permanent Lessons Benefits

Permanent Lessons should become the access point for the complete set of relevant knowledge associated with a completed topic. This includes terms, idioms, phrases, quotations and comparable learning material that may not be directly discoverable through Dictionary, Quiz or Games. Examples supplied by the owner include “Two birds one stone” and “Rolling on the floor”.

When a learner completes the relevant topic, the associated knowledge list becomes accessible. The same principle applies across the other language courses, with course-appropriate content and translations. Detailed unlock rules, content taxonomy, progress tracking and presentation are to be designed during the milestone.

### U4.2 — Quiz Add-on

Add a sentence-building activity in which a user writes and submits their own sentence. The system translates that sentence into the selected learning course. The translated sentence is then presented as a randomized set of words for the user to arrange into the correct sentence order.

The detailed translation approach, sentence segmentation, punctuation handling, accepted-answer rules, privacy/retention policy for user-submitted text, and course/translation selector behaviour must be designed and validated during planning. No external paid translation service or new data-retention behaviour is approved by this roadmap entry.

## Preserved roadmap scope

U3.7 remains Malay Expansion. U3.8 remains Subscription Implementation. U4.0 remains Japanese Expansion. Their previously established scope is not changed by this revision.

## Change boundaries and recovery

- Documentation-only update on `docs/master-development-record`.
- No application source, production `main`, Supabase schema/data, Cloudflare Pages configuration, deployment, or release state was changed.
- The current Master Development Record is the canonical roadmap reference; this dated archive records the owner's decision and its interpretation.
