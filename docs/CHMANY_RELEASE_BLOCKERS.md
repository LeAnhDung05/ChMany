# ChMany release blockers

**Status date:** 2026-11-09  
**Release decision:** **Do not release this sprint to production.** Local changes improve language correctness and close unsupported flows, but the platform still lacks the persistence and external configuration needed for the requested end-to-end workflows. No staging target was configured or used; production remains unchanged.

## Blocking items

| Priority | Blocker | Required before release |
|---|---|---|
| P0 | No configured Supabase project in this workspace | Provision the intended staging project; set server/client environment values; apply and verify migrations and seed policy. Confirm `auth/status` reports readiness only after the project and required settings are verified. |
| P0 | Learning repository remains in memory | Implement and connect persisted content, enrollments, lesson progress, SRS reviews, exam attempts/results, game sessions/results/XP, analytics, support reports, and user data export/deletion. Confirm write/read-after-restart behavior. |
| P0 | RLS is not tested against a database | Apply policies, then test student self-access, cross-student denial, teacher assignment scope, and admin role boundaries with real authenticated identities. Review privileged role provisioning. |
| P0 | Registration through session recovery is unverified | Configure email verification and redirect URLs; complete registration, verification, login, onboarding, language/enrollment, logout, and recovery E2E with disposable staging accounts. |
| P0 | Exams cannot start or persist | Implement server-authoritative attempt creation, deadline enforcement, autosave, scoring, submission, and result review on durable storage. Keep client answer keys protected until review eligibility. |
| P1 | GameZone cannot create durable sessions | Connect session/question/answer/scoring/result/XP/analytics services to storage; test all three requested games from session start through result retrieval and ensure no fake history. |
| P1 | Priority curriculum is incomplete | Complete German A1–A2 and Chinese HSK 1–2 / TOCFL 1 learning units across all requested skills. Add W/S materials, rubrics and keys; expand the limited lesson counts; obtain qualified educator review. |
| P1 | Resource provenance and licenses are not verified | Verify every source, license, content mapping, and moderation decision before reopening listings or assigning official trust labels. |
| P1 | Payment integration is not active | Connect and test an approved payment provider in sandbox, validate webhooks/signatures and entitlement fulfillment, and independently verify every advertised feature before accepting real payment. Current payment entry points fail closed. |
| P1 | Legal pages are interim notices | Obtain Vietnamese legal review for privacy, consumer, subscription, cancellation/refund, data retention, and cross-border processing terms before launch. This sprint did not provide legal approval. |
| P2 | Runtime/lint maintenance warnings | Build ran under Node.js 18 and `@supabase/supabase-js` warned that Node 20 and earlier are deprecated; set and verify the intended Node 22+ runtime for staging/deployment. Lint exits successfully but emits many existing warnings. |
| P2 | Full browser/device and release QA absent | Run complete responsive matrix, browser console/network inspection, real E2E, RLS suite, integration suite, dependency/security review, and staging smoke/rollback rehearsal. |

## Checks that passed locally

- `pnpm typecheck`
- `pnpm lint` (exit 0; warnings remain)
- `pnpm test` — 22 files / 163 tests
- `pnpm build` — successful local production build
- Local browser inspection of Chinese vocabulary, listening, reading, HSK 1 course/lesson, GameZone availability, resource hold, exam gate, and dashboard readiness messages
- Local API readiness probes returned expected fail-closed results

These checks validate the local code paths and bundled seed content only. They do not clear the database, real account, RLS, payment, legal, or staging blockers.

## Legal references for counsel review

These official Vietnamese texts were identified during the audit; counsel should confirm applicability, commencement, implementing guidance, and any later amendments before publication:

- [Law 91/2025/QH15](https://vanban.chinhphu.vn/?classid=1&docid=214590&pageid=27160&typegroup=)
- [Decree 356/2025/NĐ-CP](https://vanban.chinhphu.vn/?classid=1&docid=216387&pageid=27160)
- [Law on Protection of Consumer Rights](https://vanban.chinhphu.vn/?classid=1&docid=208363&orggroupid=1&pageid=27160&previousPage=other+articles)

## Deployment boundary

No staging deployment was made because this workspace did not expose a confirmed staging project/credential target. No production change was deployed. The next release step is to provision staging and clear the P0 blockers there; do not treat this local report as release approval.
