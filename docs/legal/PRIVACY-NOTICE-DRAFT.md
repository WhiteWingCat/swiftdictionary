# SwiftDictionary Privacy Notice — internal draft

> **STATUS: INTERNAL DRAFT — NOT FOR PUBLICATION, NOT LEGAL ADVICE, AND NOT AN OWNER-APPROVED NOTICE.**
>
 > This document is a working draft to identify the information that a future public Privacy Notice may need to disclose. The public operator name and contact email are intentionally reserved for the owner to provide later. All `[OWNER CONFIRMATION REQUIRED]` and `[LEGAL REVIEW REQUIRED]` items must be resolved before publication. Do not link this file from the website or treat it as an effective privacy notice.
>
> **2026-12-10 owner direction:** Privacy/legal publication readiness is deferred and must not block U3.5 Phase 7 regression closeout. This placeholder is internal only; it does not authorize publication or imply legal compliance.

**Draft date:** 2026-12-09  
**Service:** SwiftDictionary (free, owner-operated, global audience)  
**Proposed operator/contact:** [PUBLIC OPERATOR NAME — TO BE PROVIDED BY OWNER] / [PUBLIC CONTACT EMAIL — TO BE PROVIDED BY OWNER]

## 1. Who operates SwiftDictionary

SwiftDictionary is operated by [PUBLIC OPERATOR NAME — TO BE PROVIDED BY OWNER]. The public privacy contact is [PUBLIC CONTACT EMAIL — TO BE PROVIDED BY OWNER]. Do not publish until the operator identity and contact channel are confirmed.

## 2. Information that may be processed

Based on the current application source, the following categories may be processed when a person uses account or learning features. Confirm exact fields and database persistence before publication:

- **Account and sign-in:** account identifier, email address and authentication/session information; Google OAuth may be used for sign-in. Confirm which identity fields are retained by SwiftDictionary versus the identity provider.
- **Profile and preferences:** display name, avatar reference, learning-language and translation-language choices, and account preferences. The app source also uses local browser storage keys for avatar and saved-word state.
- **Learning and usage records:** saved/favourite words, collections, lesson progress, daily learning activity, quiz attempts/results, Flashcards and EducationTile sessions, and related timestamps or language selections.
- **Age eligibility:** the product currently uses a 16+ sign-in eligibility prompt. Confirm whether the system stores only an acknowledgement/eligibility flag or any additional age/date-of-birth information.
- **Support/feedback:** the current feedback page directs users to GitHub Issues. Confirm whether any in-app feedback fields or support messages are collected elsewhere.
- **Technical and security information:** hosting, authentication and service providers may process IP address, device/browser details, request metadata, security logs and diagnostic information. Confirm provider logging, retention and disclosure details.

Static source scan found no direct `document.cookie` use in the inspected shell and no common analytics SDK marker, `sendBeacon` or WebSocket usage. This does not prove that providers do not create logs, set cookies, or process metadata. Runtime verification is still required.

## 3. Purposes of processing

Provisional purposes, subject to owner and legal confirmation:

- Create and authenticate user accounts.
- Save and synchronize user preferences, favourites, collections and learning progress across devices.
- Deliver Lessons, Quiz, Flashcards, EducationTile, daily activities and course-aware progress history.
- Apply account entitlements, usage allowances, security controls and age-eligibility restrictions.
- Operate, maintain, troubleshoot and protect the service.
- Respond to user support requests and feedback.

Do not state a legal basis or consent mechanism until each purpose and data category has been mapped to the actual product flow and reviewed for applicable jurisdictions.

## 4. Service providers and international processing

Current known provider/service map requiring contractual and transfer review:

| Provider/service | Current role in the product | Confirmation required |
|---|---|---|
| Supabase (production region `ap-northeast-1`, Japan) | Authentication and account-linked application data | Exact personal-data categories, subprocessors, DPA, security terms, retention, backup/log locations, transfer mechanism and transfer impact assessment |
| Google OAuth | Optional account sign-in identity provider | OAuth data fields, Google controller/processor roles, privacy notice references and international transfer details |
| Cloudflare Pages | Static hosting and content delivery | Access/security logs, edge processing, retention, subprocessors and data locations |
| jsDelivr | Delivery of Supabase JS and Hanzi Writer library | CDN request metadata, cache/log retention and transfer details |
| Hanzi Writer data CDN | Chinese character stroke-order data requested when the feature is opened | Request metadata, service provider and data-location details |

Confirm the exact legal entity and role of each recipient. For any transfer of personal data outside Malaysia, document the applicable legal condition, recipient, country, data categories, purpose, transfer impact assessment where required, and relevant processor/security contract clauses.

## 5. Retention and deletion

[OWNER/LEGAL CONFIRMATION REQUIRED] Document retention periods for account records, learning activity, saved words, feedback, security logs, backups and provider logs. The current deletion flow calls a Supabase Edge Function that verifies recent authentication, revokes refreshable sessions, deletes the Auth user and verifies that Auth no longer returns the user. Several user-owned tables have `ON DELETE CASCADE` constraints, but the full cascade map across all user tables has not yet been audited. Already-issued access tokens on other devices may remain valid until expiry. Signed-out saved words in local browser storage are preserved unless the user explicitly chooses to clear them. Backup expiry, provider logs and all deletion exceptions remain to be verified before claiming that all copies are immediately erased.

## 6. User rights and choices

Subject to applicable law and technical requirements, explain how users can request access, correction, deletion, account closure, withdrawal of consent where relevant, and data portability. Confirm the operational process, identity verification, response timelines and public contact channel. Do not promise rights or timelines beyond applicable law and actual system capability.

## 7. Children and age eligibility

SwiftDictionary currently presents a 16+ sign-in eligibility requirement. This product gate is not a universal legal determination for every country or every person under 18. Confirm age-related rules for the jurisdictions in which the service is offered, whether parental/guardian consent is required, and how an ineligible account is handled and retained/deleted.

## 8. Security and incident response

[OWNER/SECURITY REVIEW REQUIRED] Describe only controls that have been verified in the deployed system (for example, transport security, database access policies, authentication protections, administrative access controls and incident monitoring). Document the incident owner, triage, evidence preservation, containment and recovery steps. For Malaysia PDPA purposes, confirm the applicable breach-notification criteria and the 72-hour Commissioner notification process where required.

## 9. Changes and contact

Explain how material notice changes will be communicated, how the effective date is recorded, and how users can contact the operator. `[OWNER CONFIRMATION REQUIRED]`

## 10. Required sign-off before publication

- [ ] Confirm operator's public/legal identity and contact channel.
- [ ] Confirm exact data fields and where each is stored (browser, Supabase, Google, Cloudflare or other provider).
- [ ] Confirm whether PDPA applies to this operation and whether any registration obligations apply.
- [ ] Assess DPO appointment requirement, including regular/systematic monitoring.
- [ ] Complete provider/subprocessor inventory, DPAs and cross-border transfer assessment/records.
- [ ] Confirm age-related requirements for the global audience and the meaning of the 16+ gate.
- [ ] Verify account deletion, retention, backups, access/correction and data-portability workflows.
- [ ] Document incident response and breach-notification obligations.
- [ ] Obtain owner and qualified legal review of the final notice and terms.
- [ ] Publish only after the owner explicitly approves the final text and effective date.

