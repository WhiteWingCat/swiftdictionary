# U3.6 Phase 2 — tranche 11 candidate recovery and editorial inventory (2026-12-11)

## Work performed

- Re-read the current U3.6 development plan, tranche 10 archive, legacy translation audit, and the feature-branch validator before continuing.
- Confirmed the current runtime catalogue at feature head `b9a84d754bbbaed2a29094f49bcd61a0f46056e5`: 1,741 unique English headwords (810 baseline + 506 legacy expansion + 425 U3.6 tranche entries).
- Confirmed tranche 10's 200-entry implementation and the successful U3.6 validation workflow run #107. The latest validator requires every tranche to have English/Chinese fields, two translated examples, Malay headword/definition/two examples, provenance, unique headwords, loader registration and variant metadata.
- Audited the original candidate inventory against all 1,741 current headwords. Its remaining candidate list is exhausted: every one of the 154 items is already present in the current catalogue. The old inventory's `remainingCandidateCount: 154` is therefore stale and cannot safely be used to author the next tranche.
- Added `data/english-expansion-u3-6-candidates-11.json` on the feature branch, containing 157 new editorially discovered candidates across everyday communication, work/society, learning/ideas, places/travel, nature/science, and technology/media. These are explicitly marked as candidates, not runtime dictionary entries.

## Important status distinction

No headwords were added to the runtime catalogue in this checkpoint. The 157-item inventory is a vetted starting queue, not a completed dictionary tranche; each candidate still needs a precise learner-facing definition, IPA, two natural English examples, Simplified Chinese definition/examples, Malaysian Standard Malay headword/definition/examples, duplicate/sense review, and provenance. Do not increase the 1,741 runtime count until those records are authored and the full validator plus browser regression pass.

## Release and safety boundary

- Feature branch only: `u3.6-phase2-english-dictionary`.
- Candidate inventory commit: `811f9ee0b3b5bf37fbae41ffd5e982cd5cd43263`.
- No `main` changes, PR, staging preview, Supabase migration/database write, Production deployment, or merge.
- Legacy example translation backlog remains 1,302 entries; broader retained-catalogue quality and British/American coverage audits remain open.
- Next step: author the next large batch from the new inventory with complete Chinese and Malaysian Standard Malay translations, then extend manifest/loader/validator/tests and run current-head CI before claiming a count increase.
