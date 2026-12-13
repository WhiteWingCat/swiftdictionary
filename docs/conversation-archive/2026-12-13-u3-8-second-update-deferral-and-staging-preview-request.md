# U3.8 second-update deferral clarification and Staging preview request

**Date:** 2026-12-13

## Owner clarification

The owner clarified that the second U3.8 update is not an automatically scheduled follow-up. It must remain a deferred draft and should begin only when the owner later decides to start it.

The canonical MDR now explicitly records:
- Second-update scope is draft planning only, not authorized implementation.
- No second-update branch or implementation work is to begin.
- No Paddle Sandbox credentials, test price, or webhook destination are to be configured.
- No checkout, renewal, cancellation, failure, portal, refund, or other payment lifecycle testing is to be performed until the owner explicitly starts that update.
- The previously prepared manual checklist is a dormant reference, not an active task queue.

## First-update Staging preview request

The owner explicitly requested a Staging preview of the existing first-update candidate.

Current application branch and verified head:
- Branch: `u3.8-premium-subscription-foundation`
- Commit: `0d585d70bc299b4068ed7cbc5808746655b618c7`
- Exact-head CI: [run #49062990423](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49062990423), passed.

No Production action was taken. No merge or PR was created.

The repository workflow is a validation workflow, not a Cloudflare Pages deployment workflow. The available GitHub integration exposes repository/CI operations but no Cloudflare Pages deployment or preview-management action. The likely branch-preview hostname cannot be treated as a working preview without a Cloudflare deployment record or successful HTTP verification; attempted public access verification did not return a usable response. Therefore a live Staging preview is **not verified or claimed** at this checkpoint.

## Next action

Use the Cloudflare Pages project `swiftdictionary` to confirm whether the branch preview for the exact commit above was automatically deployed. If not, trigger the project’s supported branch-preview deployment using the isolated Staging environment configuration. Do not change Production settings, Production data, or Production deployment.
