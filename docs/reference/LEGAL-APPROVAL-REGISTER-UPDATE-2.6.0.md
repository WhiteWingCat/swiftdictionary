# SwiftDictionary Update 2.6.0 — Legal Approval Register

**Date:** 20 November 2026  
**Status:** Open — not legally cleared. This register tracks decisions required before public legal-document publication and before Mock User testing is offered as release-ready.

This is an internal project-control document, not legal advice. Owner decisions do not replace qualified legal review where indicated.

| ID | Decision / evidence required | Current position | Who must resolve | Gate |
|---|---|---|---|---|
| L-01 | Does Malaysia's Personal Data Protection Act 2010 (Act 709) apply to this free, individually operated public learning service? Is any personal/household exemption available? | Unresolved; free use and individual operation do not automatically settle applicability. | Malaysian privacy lawyer + operator | Before publishing Privacy Notice |
| L-02 | Identify the data controller/operator and the capacity in which the service is operated. | Operator confirmed as individual; public legal identity/capacity not approved for publication. | Operator + lawyer | Before publishing either document |
| L-03 | Create a monitored public privacy/support contact route without unnecessarily exposing a private home address. | Project mailbox swiftdictionary.contact@tutamail.com has been created, but deliverability, monitoring and owner approval have not been verified. | Operator | Before publishing either document |
| L-04 | Determine lawful processing basis/purpose by purpose and whether consent under Regulation 3 is relied on. | Not determined. Do not treat Terms acceptance as blanket privacy consent. | Malaysian privacy lawyer | Before account onboarding/notice finalisation |
| L-05 | Resolve the Regulation 3(3) issue for users aged 16–17 if Regulation 3 consent is used. | 16+ product intent; no age gate or parental-consent process implemented. | Malaysian privacy lawyer + operator | Before accepting 16–17-year-old users |
| L-06 | Confirm DPO appointment requirement, especially regular/systematic monitoring. | Numeric thresholds appear unlikely based on current early-stage project, but monitoring criterion needs assessment because adaptive revision uses learning activity over time. | Malaysian privacy lawyer / appointed DPO if required | Before broader public onboarding |
| L-07 | Complete DPIA determination and, if required/adopted, full DPIA. | Preliminary screen recommends full DPIA before broader public onboarding as a precaution. | Controller/DPIA lead + lawyer | Before broader public onboarding |
| L-08 | Complete cross-border transfer assessment for Supabase, Cloudflare, Google, jsDelivr and GitHub. | Provider map exists; account-specific contracts, exact subprocessors and some processing/retention details remain unverified. | Operator + provider account owners + lawyer | Before Privacy Notice publication |
| L-09 | Approve retention periods for each category, including logs/backups. | Provider plan-level evidence now recorded: Supabase Free lists 24-hour Auth Audit Logs and 1-day API/Database log retention; Cloudflare Observability Usage displays 7 days for the logs/traces represented there. Cloudflare Pages HTTP request-log retention scope remains unverified. No numeric operator-controlled application retention periods are approved; backup/PITR and broader provider operational/security retention must remain distinct. | Operator + providers + lawyer | Before Privacy Notice publication |
| L-10 | Implement account deletion and define residual JWT, logs and backup behaviour. | The UI control exists, and staging `delete-account` Edge Function v3 is active; production Edge Functions list is empty. Production self-service deletion is therefore not operational. | Development + operator + legal review | Before promising account deletion or publishing deletion wording |
| L-11 | Confirm access/correction/data portability/privacy-request handling process. | Request route and export process not fully implemented or operationally assigned. | Operator + development + lawyer | Before Privacy Notice publication |
| L-12 | Review Terms under Electronic Commerce Act 2006, Consumer Protection Act 1999 and general contract law. | Working Terms draft exists; no recorded acceptance flow. | Malaysian lawyer + operator | Before Terms publication/acceptance |
| L-13 | Verify copyright provenance/licensing for dictionary content, translations, examples, Hanzi Writer and stroke-order assets. | Third-party notices exist; source-by-source provenance and use rights need final verification. | Operator + content/legal review | Before broader distribution or commercial use |
| L-14 | Decide whether feedback is private or public and define the data request route. | Current feedback flow is copy-first and can lead to GitHub issues; private inbox proposal is not implemented. | Operator | Before publishing support instructions |
| L-15 | Add versioned Terms acceptance and accessible Privacy Notice links. | No published links or recorded Terms acceptance flow. | Development after legal approval | Before account onboarding under new Terms |
| L-16 | Review other target markets, especially EU/EEA and UK, given global audience and 16–17-year-old users. | Applicability screen started; active targeting/territorial scope and required local safeguards need legal review. | Operator + relevant counsel | Before deliberate market targeting |

## Current release position

- Privacy Notice draft: created in Bahasa Malaysia and English; not approved or published.
- Terms of Use draft: created; not approved or published.
- Data retention schedule: created; no numeric periods approved.
- DPIA screening: created; recommends full DPIA before broader public onboarding as a precaution.
- Incident response playbook: created; not yet approved or rehearsed.
- Staging ACL follow-up: applied and verified in Singapore staging.
- Production security remediation: pending separate owner approval.
- Cloudflare staging preview/OAuth: owner confirmed preview sign-in works with both test accounts, account data/progress is isolated, and all three expected OAuth scopes are visible. Account-deletion staging validation remains open.
- Mock User testing: not yet declared ready.

## Do not close this register until

1. The operator/controller identity and privacy contact route are approved.
2. Malaysian counsel has addressed Act 709 scope, the 16–17-year-old consent issue, DPO/DPIA and Terms enforceability.
3. Provider and cross-border facts and retention periods are verified.
4. Account deletion and privacy-request procedures match the actual product.
5. Final bilingual notice and Terms are reviewed, published and accepted through a tested versioned flow.
6. All remaining technical staging and browser smoke tests pass.


## Acceptance implementation design

A separate proposed technical design is recorded at `docs/reference/LEGAL-DOCUMENT-ACCEPTANCE-AND-AGE-GATE-DESIGN.md`. It separates Terms acceptance, Privacy Notice acknowledgement and any consent that must be separately obtained; uses server-derived identity and timestamps; preserves versioned records; and explicitly leaves the 16–17-year-old consent approach unresolved pending Malaysian legal advice. No acceptance UI, age gate or schema has been implemented.


## 2026-11-29 — U3.1 pre-release technical and data-flow update

This addendum records current technical evidence only. It does not close any legal decision, approve publication, or replace counsel's review.

### U3.1 processing change

- Permanent Lesson typing is evaluated in the browser against the published lesson practice content. Raw Lesson responses are not sent to Supabase; the existing aggregate practice/progress model remains the server-side record.
- Quiz typed responses are sent to an authenticated Supabase RPC for server-side matching against private answer-key snapshots. The RPC stores only `typed_is_correct` and `answered_at`; it does not store raw submitted text, a raw-answer hash, or accepted alternatives.
- The browser keeps the submitted text temporarily in page memory to show the learner's response beside the expected answer in the immediate completed-Quiz review. A reload does not restore the raw response; correctness remains available. This is not a guarantee about all provider-side transient processing or logs.
- Existing multiple-choice Quiz selections, question/session snapshots and other learning records continue to be stored as described in the current product data map.

### Current Supabase security evidence (read-only)

| Check | Production `pzymiesazmpyvnfvsbsc` (Tokyo) | Staging `ivatvkfrtifgfheeaelj` (Singapore) |
|---|---:|---:|
| Public tables with RLS enabled | 13/13 | 13/13 |
| Private tables directly SELECTable by anon/authenticated | 0/14 | 0/16 |
| Anon USAGE on `private` schema | No | No |
| Authenticated USAGE on `private` schema | Yes | Yes |
| Public SELECT policies without `auth.uid()` condition | Active languages and enabled learning-plan limits | Active languages and readable learning-plan limits |
| Health advisor lints | 0 | 0 |

Authenticated USAGE on the private schema is present in both environments and is part of the current RPC invocation model. The application relies on public invoker wrappers calling private SECURITY DEFINER implementations. The private schema's inclusion/exclusion in the PostgREST/Data API exposed-schema setting was not independently verified through the available account interface; confirm that `private` is not exposed before release. Do not infer API exposure solely from schema grants.

Staging-specific checks:
- 441 approved typed Quiz questions and 441 private answer keys; zero invalid blank counts and zero Chinese rows missing pinyin.
- Both answer-revealing QA helper RPCs are revoked from anon and authenticated.
- The U3.1 authenticated answer and review functions use SECURITY DEFINER implementations with empty search_path, derive the user from `auth.uid()`, and check session ownership/status before reading or writing.
- Security advisor reports 12 INFO-level private-schema RLS/no-policy notices and one WARN for leaked-password protection disabled. The latter is an existing owner-deferred item and was not changed. The 12 private-table notices are consistent with the RPC-only design but must continue to be evaluated alongside schema exposure and effective grants.

Production baseline:
- The production migration ledger still ends at Update 3.0.1; no U3.1 migration has been applied.
- Production security advisor reports 10 INFO-level private-schema RLS/no-policy notices and the same leaked-password-protection WARN. Production health advisor reports zero lints.
- Production read-only checks found 13/13 public tables with RLS, zero direct SELECT grants on 14 private tables for anon/authenticated, no anon USAGE on private, and authenticated USAGE on private.

### Current blockers unchanged

- Malaysian counsel has not resolved Act 709 applicability, processing basis, Regulation 3(3) for 16–17-year-olds, DPO screening, cross-border transfer conditions or Terms enforceability.
- The age gate, final Privacy Notice/Terms pages, versioned acceptance flow, privacy request/export process and numeric application retention schedule are not implemented/approved.
- Public operator identity and monitored privacy contact route are not approved. The previously created contact mailbox must be externally tested before publication.
- Supabase/Cloudflare/Google/jsDelivr/GitHub account-specific contracts, subprocessors, transfer safeguards and exact log/backup retention remain incomplete.
- Full DPIA remains recommended as a precaution; no completed DPIA or legal sign-off exists.
- Owner browser/device/Chinese IME/assistive-technology acceptance remains outstanding.

Official JPDP reference materials reviewed for this checkpoint:
- Privacy Notice guide (Section 7 notice; Bahasa Malaysia and English): https://www.pdp.gov.my/wp-content/uploads/2025/01/A-Quick-Guide-to-PRIVACY-NOTICE.pdf
- DPO criteria FAQ: https://www.pdp.gov.my/en/faq/
- Cross-border transfer guideline: https://www.pdp.gov.my/en/akta/personal-data-protection-guidelines-on-cross-border-transfer-of-personal-data-cbpdt/
- Data breach notification guideline (72-hour Commissioner notification where threshold is met): https://www.pdp.gov.my/wp-content/uploads/2025/08/GP_DBN_ENG.pdf


### Phase 7 — full DPIA and production account-deletion status (29 November 2026)

- Created the structured full DPIA working draft at [FULL-DPIA-DRAFT-2026-11-29.md](FULL-DPIA-DRAFT-2026-11-29.md). This is not an approved DPIA, legal opinion or compliance certification.
- Updated the bilingual Privacy Notice, Terms, retention schedule and incident response playbook for U3.1 typed-answer processing. Raw Quiz typed text is transiently processed by the authenticated RPC but is not persisted in application tables; correctness and answered_at are persisted. Provider request logging remains unverified.
- Read-only Edge Function inventory: production project has zero deployed Edge Functions; staging project has delete-account version 3 active. The application source contains a Delete account control, but production self-service deletion is not operational until a production function is separately approved, deployed and tested.
- Read-only database review: both environments have 13/13 public tables with RLS; no anon/authenticated direct SELECT on private tables (production 0/14, staging 0/16); anon has no private-schema USAGE; authenticated has private-schema USAGE for the RPC wrapper design. The PostgREST/Data API exposed-schema list has not been independently verified; confirm private is excluded.
- Production/staging health advisors: zero findings. Security advisor: production 10 INFO private-schema RLS/no-policy notices plus owner-deferred leaked-password-protection WARN; staging 12 INFO notices plus same WARN. The owner-deferred setting was not changed.
- The age gate, final public legal pages, versioned acceptance flow, monitored privacy contact, access/correction/portability request process and approved numeric retention schedule remain unresolved.
- No production migrations, Edge Functions, settings or data were modified.
