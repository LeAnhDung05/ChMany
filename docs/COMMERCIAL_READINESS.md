# Commercial Readiness

**Production review:** 2026-11-09. No purchase, subscription, order, or payment request was submitted.

## Consistency check

| Surface | Result | Evidence |
|---|---|---|
| Homepage | **Passed** | Homepage says paid plans and durable progress are not available and directs visitors to current learning content. Header has no active payment CTA. |
| Pricing page | **Failed: availability overstatement** | `/pricing` says paid plans are not for sale and groups features by status, but its “Đang có” list says exams are available. German and Chinese exam catalogues render while every visible attempt-start control is disabled. |
| Dashboard | **Passed** | Says no paid package is available and no payment/Pro entitlement is activated. |
| Learning/exam upsells | **Failed: inconsistent labels** | Vocabulary shows “Mở khóa SRS Pro”; higher exam cards show “PRO VIP” and enabled “Mở khóa đề Pro” controls, while pricing says no Pro plan or payment is available. These controls may lead to pricing, but their destination/action was not opened. |
| Subscription entitlement accuracy | **Blocked** | No live subscription record or authenticated account was available to compare against entitlements. |
| Payment integration | **Not tested** | No order was created and no payment control was activated. The pricing page states payments are unavailable; no end-to-end provider workflow was verified. |
| Legal compliance for Vietnam | **Not tested** | This run did not conduct a legal review or validate statutory disclosures. |

## Current feature status

- **Available:** Current public lesson and practice content, with scope varying by language and level. The exam catalogue is visible, but exam attempts cannot currently start.
- **In development:** Curriculum expansion, six-skill completeness, durable learner progress, and account workflow validation.
- **Not available:** Pro/VIP subscription, online payments, AI writing/speaking grading, offline downloads, durable exam results, durable SRS history, and saved GameZone rewards.

The pricing page is factually cautious, but residual Pro controls outside that page contradict it. Payment must remain unavailable until an end-to-end staging payment test covers order creation, provider confirmation/webhook verification, entitlement grant, cancellation/refund handling, idempotency, and receipt/status display. No production payment activation was attempted.

