# U3.6 Phase 2 — final English Dictionary tranche 15 implementation

Date: 2026-12-11  
Feature branch: `u3.6-phase2-english-dictionary`  
Verified application head: `16339bb7025f559b2e393a475e4fb15673ba4eb5`  
GitHub Actions workflow run ID: `48733662259` (success)

## Implementation

- Added **148 unique English headwords** in `data/english-expansion-u3-6-batch-15.js`.
- Added matching Malaysian Standard Malay headword, definition and two example translations for all 148 entries in `data/languages/english-u3-6-malay-translations-15.js`.
- Each record includes an English headword, part of speech, IPA, English definition, two English examples, Simplified Chinese definition and two Chinese examples, category, and AI-assisted draft/provenance metadata.
- 146 entries are nouns and 2 are adjectives (`thermal`, `ultraviolet`).
- Candidate reconciliation was performed against the complete pre-tranche catalogue (810 baseline + 506 legacy expansion + 806 prior U3.6 additions). The candidate pool contained 184 terms; 36 were already present in the catalogue or prior tranches and were excluded. The 148 selected headwords are unique.
- No duplicate headwords were found within tranche 15 or against the previous catalogue.
- Malay overlay includes all 148 headwords, definitions and two example translations each. No CJK characters were found in the tranche's Malay definitions/examples; Chinese definitions/examples contain no untranslated Latin-script text.
- The tranche examples were refined into category-specific learning contexts, and the English/Chinese/Malay pairs were regression-checked for headword alignment. All content remains AI-assisted drafts pending independent language review.

## Category distribution

### Learning & Ideas (23)
abacus, aesthetic, affinity, anthology, archetype, contour, denominator, derivative, dilemma, geometry, literacy, manuscript, margin, narrative, numerator, orientation, perimeter, radius, regression, rhetoric, syntax, theorem, threshold

### Work & Society (17)
accolade, adversity, aftermath, artisan, auction, barter, bureaucracy, ceramic, choreography, commodity, delegate, diplomacy, hierarchy, negligence, obstacle, recession, restoration

### Nature & Science (78)
adhesive, algae, amphibian, amplitude, aquarium, artery, astronomy, avalanche, axis, canopy, capsule, catalyst, chromosome, circumference, combustion, compost, conductivity, constellation, convection, corrosion, crater, dehydration, density, deposition, diameter, dinosaur, discharge, displacement, drought, ecology, elasticity, electron, embryo, endurance, enzyme, epidemic, equilibrium, excavation, fibre, filtration, fracture, frequency, friction, galaxy, glacier, glucose, gravity, hemisphere, marathon, metabolism, meteor, nebula, orbit, parasite, photon, pigment, pollutant, projectile, receptor, reservoir, resonance, retina, sediment, skeleton, specimen, spectrum, spiral, stimulus, stratum, telescope, thermal, trajectory, ultraviolet, velocity, vessel, vibration, viscosity, wavelength

### Places & Travel (15)
altitude, asphalt, auditorium, beacon, coastline, compass, corridor, elevation, expedition, frontier, latitude, oasis, plateau, recreation, wilderness

### Technology & Media (15)
antenna, aperture, attachment, bandwidth, circuit, compression, directory, electrode, filament, icon, lens, propaganda, protocol, refinery, simulation

## Runtime integration

- Registered tranche 15 and its Malay overlay in the English lazy-loading path.
- Advanced the English content package to `u3.6.0-phase2-p12`, updated `content/languages/en/manifest.json`, and set the known English headword count to **2,270**.
- Updated `index.html` to cache-bust the content loader at `3.6.0-p12`.
- Extended the cumulative validator and Node regression suite through tranche 15; expected U3.6 tranche records are now 954 and the complete English catalogue is 2,270.
- Updated the Chromium browser regression to require the 2,270-entry catalogue and verify that `abacus` from tranche 15 opens in the existing Dictionary detail drawer.

## Verification

GitHub Actions workflow run `48733662259` completed successfully at application head `16339bb7025f559b2e393a475e4fb15673ba4eb5`:

- Both English Dictionary validators: passed; **2,270 unique headwords**, 954 U3.6 tranche records, 954 Chinese translation records and 954 Malay translation records; no validator failures.
- Node tests: **11/11 passed**.
- Chromium English Dictionary browser regression: **6/6 passed**, including final tranche 15 search/detail rendering, 2,270 count and Chinese catalogue isolation.
- Independent static reconciliation: baseline 810 + legacy 506 + U3.6 tranches 1–15 (954) = 2,270; all 2,270 unique. Tranche 15: 148/148 IPA and English/Chinese examples present, 148/148 Malay overlay records complete, zero Chinese Latin leakage and zero Malay CJK leakage.

## Release boundary and remaining work

- Application changes remain on `u3.6-phase2-english-dictionary`; this archive and development-plan updates remain on `docs/master-development-record`.
- No PR, Staging preview, Production deployment, Supabase operation, migration, database write, main merge or release was performed.
- All new translation content remains AI-assisted draft material pending independent native-language review. CI validates structure, integration and rendering, not native-speaker certification.
- This is the **final English Dictionary expansion tranche** for the current 2,000+ headword target. The English Dictionary now contains **2,270 unique headwords**, exceeding the requested target by 270.
- Retained-catalogue Chinese/Malay example completeness, British/American variety audit and the remaining approved U3.6 learning-content work remain separate tasks; completion of this final dictionary tranche does not imply those wider U3.6 tasks are complete.
