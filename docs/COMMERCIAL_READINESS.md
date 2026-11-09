# Commercial Readiness

**Production review:** 2026-11-09. No purchase, subscription, order, or payment request was submitted.

## Consistency check

| Surface | Result | Evidence |
|---|---|---|
| Homepage | **Passed** | Homepage says paid plans and durable progress are not available and directs visitors to current learning content. Header has no active payment CTA. |
| Pricing page | **Passed post-deploy spot check** | Current `/pricing` states paid plans and online payments are unavailable and separates available, in-development, and unavailable features. Exam attempts remain unavailable. |
| Dashboard | **Passed** | Says no paid package is available and no payment/Pro entitlement is activated. |
| Learning/exam upsells | **Not fully reverified after deployment** | The pre-deploy audit found “Mở khóa SRS Pro”/“PRO VIP” controls. The candidate changes those CTAs, but a complete production sweep of vocabulary, exam, course, and profile surfaces was not performed. |
| Subscription entitlement accuracy | **Blocked** | No live subscription record or authenticated account was available to compare against entitlements. |
| Payment integration | **Not tested** | No order was created and no payment control was activated. The pricing page states payments are unavailable; no end-to-end provider workflow was verified. |
| Legal compliance for Vietnam | **Not tested** | This run did not conduct a legal review or validate statutory disclosures. |

## Deployed correction

The pricing page now states that short feedback exercises exist only in some activities and that mock exam sessions/results are unavailable. Production spot-check confirms paid plans and online payments are unavailable and feature status is separated. Navbar and course/exam/vocabulary/profile upgrade-call-to-action fixes are in the deployed candidate, but a full public text/CTA sweep has not been repeated.

## Current feature status

- **Available:** Current public lesson and practice content, with scope varying by language and level. The exam catalogue is visible, but exam attempts cannot currently start.
- **In development:** Curriculum expansion, six-skill completeness, durable learner progress, and account workflow validation.
- **Not available:** Pro/VIP subscription, online payments, AI writing/speaking grading, offline downloads, durable exam results, durable SRS history, and saved GameZone rewards.

The local candidate aligns the reviewed pricing and upgrade surfaces with the unavailable state. Other public surfaces still need a complete text inventory before release. Payment must remain unavailable until an end-to-end staging payment test covers order creation, provider confirmation/webhook verification, entitlement grant, cancellation/refund handling, idempotency, and receipt/status display. No production payment activation was attempted.

**Staging/Preview:** Preview deployment is Ready and detects Supabase configuration; project identity, email delivery, and learner workflows remain unverified. Payments remain **Not tested** and **Blocked**; no payment button or provider request was activated. Production deployment is live, but production has no environment variables and payments remain unavailable.

