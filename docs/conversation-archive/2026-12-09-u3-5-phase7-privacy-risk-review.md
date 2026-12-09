# U3.5 Phase 7 — privacy and Malaysia PDPA risk review

**Date:** 2026-12-09  
**Review type:** source-level product/data-flow and public-law guidance review; not legal advice or certification.

## Product and data-flow observations

- SwiftDictionary is owner-operated, free to access and intended for a global audience. The product nevertheless supports accounts and stores account-linked preferences, saved words, lesson progress, quiz/game activity and age-eligibility confirmation. This is not a zero-personal-data service.
- Production Supabase is configured in `ap-northeast-1` (Tokyo). Google OAuth is available for sign-in. Cloudflare Pages hosts and serves the application. Supabase JS and Hanzi Writer are loaded from jsDelivr; Chinese stroke data is requested from the Hanzi Writer data CDN only when the relevant feature is opened.
- Static comparison of candidate `index.html` against `main` found no new external host or URL. Static scans of the shell, content/feature loaders and core learning scripts found no common analytics SDK markers, `sendBeacon` or WebSocket use. This is not runtime network evidence.
- The application currently exposes `Terms & Conditions` as a publication placeholder. Its own copy says publication is deferred until the service operator, contact details and data-handling disclosures are confirmed. No standalone Privacy Policy page/link was found in the main application shell during this review.

## Malaysia PDPA findings from official sources

1. The Personal Data Protection Act 2010 applies to processing and control of personal data in connection with commercial transactions, including persons established in Malaysia. Whether this particular free, owner-operated service falls within the Act's scope must be assessed against its actual operation and circumstances; do not assume that being free automatically makes it exempt. Official overview: https://www.pdp.gov.my/en/akta/application-and-non-application-of-the-act/ and https://www.pdp.gov.my/en/introduction/.
2. The 2024 amendment commenced in phases on 1 January, 1 April and 1 June 2025. Official Gazette commencement notice: https://lom.agc.gov.my/ilims/upload/portal/akta/outputp/2587515/PUB%20522_2024.pdf.
3. A DPO is required where processing exceeds 20,000 data subjects, processes sensitive/financial data for more than 10,000 subjects, **or** involves regular and systematic monitoring. The Commissioner’s guidance gives online tracking/profiling and behaviour-based monitoring examples. SwiftDictionary's learning-progress and activity-history features warrant a documented assessment of whether its processing meets the monitoring criterion; no assumption of exemption is recorded. Official FAQ/guidance: https://www.pdp.gov.my/en/faq/ and https://www.pdp.gov.my/wp-content/uploads/2025/08/GP_DPO_BM.pdf.
4. Cross-border transfer rules were amended from 1 April 2025. The Commissioner's guideline requires a valid Section 129 transfer condition and records of recipients, countries, data categories, purposes and supporting compliance evidence; it also addresses processor contracts and security. The Tokyo Supabase region and other external service providers make this a concrete review item. Official guideline: https://www.pdp.gov.my/ppdpv1/wp-content/uploads/2025/08/GP_CBPDT_EN.pdf.
5. The breach-notification guideline sets a maximum 72-hour period for notifying the Commissioner once the relevant notification criteria are met; data-subject notification is also required where significant harm is likely. A written incident-response and escalation process is therefore needed. Official guideline: https://www.pdp.gov.my/wp-content/uploads/2025/08/GP_DBN_ENG.pdf.

## Phase 7 disposition

**Static observations: PASSED.** No new external host/URL compared with `main`; no common analytics SDK markers, `sendBeacon` or WebSocket found in scanned files. Existing third-party services remain.

**Privacy/legal readiness: BLOCKED / OWNER REVIEW REQUIRED.** The current Terms placeholder itself identifies missing operator identity, contact and data-handling disclosures. No Privacy Policy was found. The service's PDPA scope, DPO status, cross-border transfer condition/impact assessment, processor terms, retention/deletion schedule, data-subject rights and breach-response process are not yet evidenced. A 16+ sign-in gate is a product control, not a universal legal conclusion for all countries or minors.

## Required follow-up before Phase 7 exit

- Confirm the legal service operator's display name and a suitable public contact channel; do not invent either.
- Prepare and owner/legal-review a Privacy Notice describing actual categories, purposes, legal bases/consent where applicable, retention, rights, processors/recipients, cross-border destinations and complaint contact.
- Inventory Supabase, Cloudflare, Google OAuth and CDN/service providers, their roles, data locations, contracts/DPA and transfer conditions; document the applicable Section 129 basis and any transfer impact assessment.
- Decide whether the learning/activity analytics amount to regular and systematic monitoring for DPO purposes; record the decision and appoint/register a DPO if required.
- Document retention, account deletion and data-portability handling; ensure the privacy notice matches actual application behaviour.
- Create a breach-response procedure with owner, evidence preservation, triage, Commissioner notification and affected-user notification steps.
- Conduct runtime network, cookie/storage and production-config inspection when a safely isolated, authorized environment is available. No real production account or personal data was used in this review.

No privacy/legal text was published, no code or database was changed by this review, and no Staging/Production, `main`, preview or deployment action occurred.


## Internal draft prepared

An internal, unpublished [Privacy Notice draft](../legal/PRIVACY-NOTICE-DRAFT.md) was prepared on the docs branch. It contains only source-observed categories/provider relationships and explicit owner/legal confirmation placeholders for unknown operator identity, contact details, legal basis, retention, provider terms, transfers and rights handling. It is not linked from the website, is not an effective notice, and must not be published until owner and qualified legal review are complete.
## Account deletion implementation inspection

- The frontend calls the `delete-account` Supabase Edge Function with the current access token and explicit confirmation. The function verifies the bearer token and recent authentication, revokes refreshable sessions globally, deletes the Auth user and checks that Auth no longer returns the user before reporting success.
- The UI warns that already-issued access tokens on other devices may remain valid until expiry. Signed-out saved words in local browser storage are preserved unless the user explicitly selects the option to clear them.
- Several inspected schema migrations define user-owned rows with `ON DELETE CASCADE` (including daily activity sessions, Flashcards records, favorite collections and age-eligibility attestation). The complete foreign-key/cascade map across all user data tables has not yet been audited, so the public notice must not promise immediate erasure of every backup/provider log or every record until that audit and retention review are complete.