# ChMany release blockers

**Status date:** 2026-11-09  
**Release decision:** **Do not release this sprint to production.** Local changes improve language correctness and close unsupported flows, but the platform still lacks the persistence and external configuration needed for the requested end-to-end workflows. A staging Supabase project exists; Preview deployment is blocked by Vercel authentication. Production remains unchanged.

## Blocking items

| Priority | Blocker | Required before release |
|---|---|---|
| P0 | Preview is not deployed against staging | Re-authenticate Vercel and deploy a Preview build with staging public env values. Confirm the app's readiness checks against the intended project. Current Preview variables are encrypted; the dashboard is logged out and CLI token is invalid. |
| P0 | Learning repository remains in memory | Implement and connect persisted content, enrollments, lesson progress, SRS reviews, exam attempts/results, game sessions/results/XP, analytics, support reports, and user data export/deletion. Confirm write/read-after-restart behavior. |
| P0 | RLS is not tested against a database | Apply policies, then test student self-access, cross-student denial, teacher assignment scope, and admin role boundaries with real authenticated identities. Review privileged role provisioning. |
| P0 | Registration through session recovery is unverified | Configure email verification and redirect URLs; complete registration, verification, login, onboarding, language/enrollment, logout, and recovery E2E with disposable staging accounts. |
| P0 | Exams cannot start or persist | Implement server-authoritative attempt creation, deadline enforcement, autosave, scoring, submission, and result review on durable storage. Keep client answer keys protected until review eligibility. |
| P1 | GameZone cannot create durable sessions | Connect session/question/answer/scoring/result/XP/analytics services to storage; test all three requested games from session start through result retrieval and ensure no fake history. |
| P1 | Priority curriculum is incomplete | Complete German A1–A2 and Chinese HSK 1–2 / TOCFL 1 learning units across all requested skills. Add W/S materials, rubrics and keys; expand the limited lesson counts; obtain qualified educator review. |
| P1 | Resource provenance and licenses are not verified | Verify every source, license, content mapping, and moderation decision before reopening listings or assigning official trust labels. |
| P1 | Payment integration is not active | Connect and test an approved payment provider in sandbox, validate webhooks/signatures and entitlement fulfillment, and independently verify every advertised feature before accepting real payment. Current payment entry points fail closed. |
| P1 | Legal pages are interim notices | Obtain Vietnamese legal review for privacy, consumer, subscription, cancellation/refund, data retention, and cross-border processing terms before launch. This sprint did not provide legal approval. |
| P2 | Runtime/lint maintenance warnings | Lint exits successfully but emits many existing warnings; confirm Node runtime matches deployment configuration and dependency support before release. |
| P2 | Full browser/device and release QA absent | Run complete responsive matrix, browser console/network inspection, real E2E, RLS suite, integration suite, dependency/security review, and staging smoke/rollback rehearsal. |

## Checks that passed locally

- `npm run typecheck` — passed after latest candidate edits.
- `npm run lint` — exit 0; warnings remain.
- `npm test -- --run` — 25 files / 193 passed.
- `npm run build` — passed after commercial-copy updates.
- Local browser inspection of Chinese vocabulary, listening, reading, HSK 1 course/lesson, GameZone availability, resource hold, exam gate, and dashboard readiness messages
- Local API readiness probes returned expected fail-closed results

These checks validate the local code paths and bundled seed content only. They do not clear the database, real account, RLS, payment, legal, or staging blockers.

## Legal references for counsel review

These official Vietnamese texts were identified during the audit; counsel should confirm applicability, commencement, implementing guidance, and any later amendments before publication:

- [Law 91/2025/QH15](https://vanban.chinhphu.vn/?classid=1&docid=214590&pageid=27160&typegroup=)
- [Decree 356/2025/NĐ-CP](https://vanban.chinhphu.vn/?classid=1&docid=216387&pageid=27160)
- [Law on Protection of Consumer Rights](https://vanban.chinhphu.vn/?classid=1&docid=208363&orggroupid=1&pageid=27160&previousPage=other+articles)

## Deployment boundary

No staging deployment was made because Vercel CLI authentication is invalid and dashboard login is required. The staging Supabase project exists; email SMTP is still absent and staged content/learner records are empty. No production change was deployed. Do not treat this local report as release approval.
