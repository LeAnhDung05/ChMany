# Critical Bugs and Release Blockers

**Audit date:** 2026-11-09  
**Production code:** updated on 2026-11-09 as deployment `dpl_bv64RRXvZcnVo1Uav2vdyUbthcna`; selected routes were smoke-tested. No production database row, learner account, or payment was changed.

| ID | Severity | Finding | Evidence | Status / action |
|---|---|---|---|---|
| CB-01 | P1 | Registration and login are disabled in production. | Production `/api/auth/status` returns `available:false`; Vercel reports no Production environment variables. | **Failed in production; blocked in staging.** Preview is Ready, but no registration/email/login workflow was completed; SMTP is absent. |
| CB-02 | P1 | Learning progress, SRS, exam and learner records are not durable. | UI disables saves; runtime repository uses in-memory Maps; attempt/session endpoints fail closed. | **Confirmed; unresolved.** Staging tables were empty in prior audit. Connect and verify durable write/read with RLS. |
| CB-03 | P1 | Game sessions cannot start or be saved. | Three game listings exist; start is disabled; production challenge/achievement/leaderboard APIs return 503. | **Blocked.** No session, score, XP, result, or analytics record was produced. |
| CB-04 | P2 | TOCFL deep link was overwritten during production hydration. | Before update, `/learn/chinese?track=tocfl` reverted to HSK after hydration. Post-deploy, direct route stayed on TOCFL Band A with four lessons. | **Fixed and post-deploy browser-tested.** Full curriculum remains LIMITED. |
| CB-05 | P2 | Paid plan and mock-exam copy was inconsistent. | Earlier production copy overstated exam/Pro availability. Current `/pricing` marks paid plans and online payments unavailable and separates feature states. | **Corrected and post-deploy spot-checked.** Broader CTA inventory and payment workflow are not tested; no payment was activated. |
| CB-06 | P1 | Chinese curriculum content remains limited. | Post-deploy HSK 1 exam route shows Chinese HSK 1; HSK 1 course detail shows Chinese content and four lessons. TOCFL route displays Band A. | **Route mismatch fixed; content completeness remains a blocker.** Do not treat four lessons as a complete curriculum. |
| CB-07 | P2 | Unauthenticated dashboard route rendered generic student dashboard in the pre-deploy audit. | Direct production `/dashboard` rendered without session; no personal data was observed. It was not re-tested after the deployment. | **Previously confirmed; current production behavior unverified.** Decide and verify guest behavior in staging. |
| CB-08 | P2 | Speaking recorder did not start in tested production browser. | Clicking record left timer at 00:00 without a recording/permission state. | **Failed in tested environment.** Test microphone permissions and device support after a real recording pipeline exists. |
| CB-09 | P2 | Writing is not evaluated/saved; Chinese prompt is outside HSK1–2 priority. | UI says submissions are not sent/mock-graded; rubric action is disabled; Chinese prompt is HSK3. | **Confirmed limitation.** Do not advertise evaluated writing; author level-appropriate reviewed tasks. |
| CB-10 | P2 | Production DB records and cross-user RLS isolation remain unverified. | No production DB access; staging schema/policies were checked previously but data tables were empty. | **Blocked.** Use staged accounts and DB assertions; do not infer production tables are empty. |
| CB-11 | P2 | Empty exam-history state can be mistaken for a verified empty database. | No authenticated learner/result query was available; exam start is disabled. | **Confirmed ambiguity.** Show storage/auth unavailability until a real user query is performed. |
| CB-12 | P1 | Analytics showed fabricated scores and mistakes. | Local candidate removed hardcoded scores and sample mistakes; production code now includes this candidate. | **Code deployed; DB-backed learner metrics remain unverified** because there are no configured production auth/data services. |

## Staging and production safety

A ChMany Supabase staging project and encrypted Vercel Preview public-key variables exist. Preview is Ready and production code is deployed. Production has no environment variables, so production auth is unavailable. No registration, database write, or payment was performed; code deployment does not prove staging or database-backed workflows.

## Minimum release gates

1. Verify Preview points to the intended staging Supabase project, then configure production Supabase separately before enabling production auth.
2. Configure staging email; complete registration, verification, login, session recovery, logout and protected routes.
3. Connect content and learner repositories to Supabase; verify progress, SRS, exams and GameZone after refresh/restart.
4. Test RLS with two users and teacher/editor/admin roles.
5. Complete and independently review priority curricula; keep unapproved content LIMITED.
6. Keep Pro/payment unavailable until sandbox payment, entitlement, refund and webhook tests pass.
7. Verify speaking/writing, responsive UI, legal disclosures and release rollback plan.
