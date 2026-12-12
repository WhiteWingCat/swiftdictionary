# MDR v2 consolidation and contradiction audit — 2026-12-12

## Owner request

Finalize the U3.7 plan and inspect the existing Master Development Record for outdated, contradictory or potentially misleading information. Clean up or establish a new MDR version containing only information needed for current and future development while retaining historical evidence.

## Outcome

Created `docs/MASTER-DEVELOPMENT-RECORD-v2.md` as the concise canonical MDR. The previous `docs/MASTER-DEVELOPMENT-RECORD.md` is retained intact as a chronological historical record, with a prominent superseded notice linking to v2. No historical implementation/test evidence was deleted.

## Findings in the legacy MDR

1. **Duplicated historical record:** the file was approximately 820 KB and 4,547 lines at audit time, and its later half repeated large sections already present earlier, including repeated top-level MDR/history headings.
2. **Contradictory U3.6 phase labels:** early checkpoints still called Phase 7 not started/pending and Phase 8 in progress, while later exact-head entries recorded Phase 7 closed and the U3.6 release merged. Those entries were valid snapshots when written but misleading when read as current status.
3. **Repeated “LATEST” markers:** many chronological snapshots were marked LATEST, making it difficult to identify the actual current release position.
4. **Superseded roadmap lists:** older forward-looking sequences remained embedded in historical sections after the 2026-12-12 owner roadmap revision. They are now explicitly non-authoritative.
5. **Outdated product baseline:** the old identity/baseline section described English and Simplified Chinese only, framed the application as GitHub Pages-compatible, and treated the five-page/navigation model and Google-only authentication as current without accounting for later Malay/Games expansion or the owner's future email/password preference.
6. **Release evidence distinction:** historical GitHub Actions jobs named `pages build and deployment` could be mistaken for Cloudflare Pages deployment evidence. V2 preserves the distinction: owner-confirmed live status and independently verified Cloudflare deployment evidence are not the same claim.
7. **Outstanding migration ledger mismatch:** Production records U3.6 migration versions `20261212100708` and `20261212100712`, while repository filenames use `20261212034002` and `20261212034318`. V2 preserves the repair requirement and explicit instruction not to reapply migrations.
8. **U3.7 scope was spread across separate decisions:** the four content streams, exclusion of Permanent Lessons expansion and required post-content navigation/achievement refresh are consolidated into one sequenced plan in v2.

## Final U3.7 plan captured in v2

- A — baseline audit and evidence-based target setting.
- B — Malay Dictionary morphology and word-family expansion.
- C — Malay Daily Learning activity expansion.
- D — Malay Quiz question-bank expansion.
- E — Malay Games question-bank expansion.
- F — after all four content streams are complete, refresh all affected existing navigation prompts and achievement descriptions/content/criteria; preserve achievement identity, earned states and account progress.
- G — integrated risk-based release readiness, legal/privacy/licensing review, performance checks, release documentation and explicit Production gates.

Permanent Lessons catalogue expansion is excluded from U3.7. The U4.1 Permanent Lessons Benefits milestone remains separate. No numeric content targets are invented before the live/repository baseline audit. The sequence uses one focused U3.7 application branch, not one branch per phase.

## Durable current facts retained in v2

- Cloudflare Pages is the production hosting target; `main` is the production source branch; documentation stays on `docs/master-development-record`.
- Production and Staging Supabase project identities/regions and explicit change gates.
- Google sign-in is current; email/password primary with Google alternative is a future owner preference, not yet implemented.
- Free/unlimited Dictionary search, privacy-first/cost constraints, account isolation, selector refresh, performance, lifecycle, artifact hygiene and risk-based regression requirements.
- U3.6 release/merge summary, migration-ledger follow-up and Cloudflare deployment evidence boundary.
- Current owner-approved U3.7–U4.2 roadmap.

## Change boundary and verification

- Documentation-only changes on `docs/master-development-record`.
- Created `docs/MASTER-DEVELOPMENT-RECORD-v2.md`.
- Added a superseded/historical notice to `docs/MASTER-DEVELOPMENT-RECORD.md`; the historical body was retained.
- Updated `docs/conversation-archive/README.md` to index this audit and point to the canonical v2 MDR.
- Read-back verification of all three documents is required before treating this consolidation as complete.
- No application source, `main`, Supabase Staging/Production data, migration, Cloudflare configuration, preview or deployment was changed.
