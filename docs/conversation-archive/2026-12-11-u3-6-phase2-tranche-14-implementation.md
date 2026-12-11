# U3.6 Phase 2 — English Dictionary tranche 14 implementation

Date: 2026-12-11  
Feature branch: `u3.6-phase2-english-dictionary`  
Verified head at CI closeout: `e69d1bfc6619953353c839722e77ac33fa77e060`

## Implementation

- Added **117 new unique English headwords** in `data/english-expansion-u3-6-batch-14.js`.
- Added matching Malaysian Standard Malay headword, definition and two example translations for every entry in `data/languages/english-u3-6-malay-translations-14.js`.
- Each entry includes part of speech, IPA, English definition, two contextual English examples, Simplified Chinese definition and two translated Chinese examples, category, and AI-assisted draft/provenance metadata.
- Categories: Work & Society 16; Learning & Ideas 42; Places & Travel 21; Nature & Science 24; Technology & Media 14.
- The tranche 11 candidate inventory was reconciled: 117 candidates marked authored, 39 already-present overlaps marked as existing, and no unresolved candidates remain. `programme` is separately deferred for sense-level British/American review because the existing `program` record currently represents computing senses; the event/broadcast sense must not be conflated.
- British/American linked spellings were added for `organisation/organization` and `judgement/judgment` with search aliases.
- Polished 94 contextual example pairs across Learning & Ideas, Places & Travel, Nature & Science and Work & Society so translated examples use a single natural gloss rather than semicolon-separated alternatives. Corrected Malaysian Standard Malay choices for `route` and `province`.
- No exact headword duplicates were found against the complete prior catalogue or within tranche 14.

## Runtime integration

- Registered tranche 14 and its Malay overlay in the lazy English Dictionary loader.
- Advanced the English package version to `u3.6.0-phase2-p11`; cache-busted the content loader and updated the English manifest to **2,122 known headwords**.
- Extended the cumulative validator and Node regression tests through tranche 14, including exact counts, all translation overlays, provenance and language-script checks.
- Added browser regression coverage for the new tranche 14 headword `employment`; the browser suite now requires the full 2,122-entry catalogue.

## Verification

GitHub Actions run **#149** passed at the exact head above:

- Both English Dictionary validators: passed; cumulative catalogue **2,122 unique headwords**, 806 U3.6 tranche records, 806 Chinese translation records and 806 Malay translation records.
- Node tests: **10/10 passed**.
- Chromium English Dictionary browser regression: **5/5 passed**, including tranche 14 search/detail rendering and Chinese catalogue isolation.
- The initial tranche 13 CI checks exposed three inherited content defects (a malformed Malay acclimatisation translation and untranslated Latin text in two Chinese example pairs); these were corrected before the final passing run. The tranche 14 Malay overlay also passed a zero-CJK scan.

## Release boundary and remaining work

- Application changes remain on `u3.6-phase2-english-dictionary`; documentation and archive updates remain on `docs/master-development-record`.
- No PR, Staging preview, Production deployment, Supabase operation, migration, database write, main merge or release was performed.
- New content remains AI-assisted draft content pending independent language review; CI checks structure and integration, not native-speaker certification.
- The English Dictionary has exceeded the approved 2,000+ target. Continue Phase 2 work on retained-catalogue Chinese/Malay example completeness (1,302 legacy headwords remain from the prior audit), British/American variety audit, and the remaining approved U3.6 Dictionary/learning work before later phase gates.

## Tranche 14 headwords

### Work & Society (16)
employment, executive, funding, income, leadership, membership, negotiation, organisation, partnership, procedure, recruitment, responsibility, secretary, supervisor, teamwork, workforce

### Learning & Ideas (42)
abstract, citation, classification, clue, coherence, comparison, competence, complexity, confirmation, consideration, constraint, creativity, description, determination, emphasis, evaluation, examination, exception, expectation, expertise, extent, foundation, illustration, implication, impression, indication, inference, innovation, intention, interaction, investigation, judgement, justification, logic, measurement, principle, proof, proposal, technique, theory, thesis, trend

### Places & Travel (21)
accommodation, campsite, cathedral, cemetery, district, facility, highway, intersection, landmark, landscape, pavement, peninsula, province, railway, residence, route, suburb, terminal, territory, tunnel, venue

### Nature & Science (24)
bacteria, continent, current, erosion, extinction, fossil, humidity, irrigation, mammal, microorganism, molecule, nutrient, organism, oxygen, particle, precipitation, pressure, radiation, rainfall, species, temperature, tissue, universe, wildlife

### Technology & Media (14)
database, interface, processor, storage, streaming, broadcast, content, editor, headline, journalist, media, podcast, press, reporter
