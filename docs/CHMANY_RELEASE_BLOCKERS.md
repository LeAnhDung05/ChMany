# ChMany release blockers

**Status date:** 2026-11-09  
**Release decision:** **Production code is updated; full learning-platform readiness remains blocked.** The Preview and production code deployments are Ready, and selected production routes passed a post-deploy smoke check. Authentication, durable learning data, and the requested student workflows remain unavailable or unverified.

## Blocking items

| Priority | Blocker | Required before release |
|---|---|---|
| P0 | Production Supabase/Auth is not configured | Configure a dedicated production project, environment variables, redirect URLs, migrations, and email delivery. The production `/api/auth/status` returns `available:false`; do not copy staging credentials into production. Preview is deployed, but its `available:true` response alone did not verify project identity, migrations, email delivery, or writes. |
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
- `npm test -- --run` — 25 files / 186 passed / 7 skipped.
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

Preview `dpl_2i9VGhredavNF42uvYcjUBCtjXs8` and production `dpl_bv64RRXvZcnVo1Uav2vdyUbthcna` are Ready. Production alias `chmany.vercel.app` points to the latter; prior deployment `dpl_JCVH5PLM1TfgHRKqbpLPCFxdxkqW` remains Ready for rollback. Production has no environment variables. Staging email delivery is not configured and no authenticated student workflow or database write was tested. No production database row, learner account, or payment was changed. This report is not release approval.
