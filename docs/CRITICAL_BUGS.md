# Critical Bugs and Release Blockers

**Audit date:** 2026-11-09  
**Production changes:** none. The production site was tested read-only.

| ID | Severity | Finding | Evidence | Status / action |
|---|---|---|---|---|
| CB-01 | P1 | Registration and login are disabled in production. | `/api/auth/status` returned `available:false`; production forms are disabled. | **Failed in production; blocked in staging.** Supabase staging exists, but Preview is not deployed and SMTP is absent. |
| CB-02 | P1 | Learning progress, SRS, exam and learner records are not durable. | UI disables saves; runtime repository uses in-memory Maps; attempt/session endpoints fail closed. | **Confirmed; unresolved.** Staging tables were empty in prior audit. Connect and verify durable write/read with RLS. |
| CB-03 | P1 | Game sessions cannot start or be saved. | Three game listings exist; start is disabled; production challenge/achievement/leaderboard APIs return 503. | **Blocked.** No session, score, XP, result, or analytics record was produced. |
| CB-04 | P2 | TOCFL deep link is overwritten during production hydration. | Live URL `/learn/chinese?track=tocfl` briefly rendered Band A, then client state reverted to HSK 3.0 while URL stayed unchanged. Local candidate remains TOCFL. | **Fixed and browser-tested locally; production still fails.** Deploy Preview and rerun. |
| CB-05 | P2 | Paid plan and mock-exam copy was inconsistent. | Production said plans unavailable while pricing grouped tests as available and upsells suggested Pro. | **Local candidate copy/CTA updated and pricing inspected. Production unchanged; full public copy sweep remains.** No payment was activated. |
| CB-06 | P1 | Deployed Chinese curriculum claims conflict with current source and depth. | Production says HSK 3.0 and labels HSK3/4 and TOCFL Band B available despite two lessons; local source offers legacy HSK 2.0 and marks priority levels LIMITED. | **Confirmed release blocker.** Reconcile source/deployment and publish only approved scope. |
| CB-07 | P2 | Unauthenticated dashboard route renders generic student dashboard. | Direct production `/dashboard` rendered without session; no personal data was observed. | **Confirmed route-gating gap.** Decide and verify guest behavior in staging. |
| CB-08 | P2 | Speaking recorder did not start in tested production browser. | Clicking record left timer at 00:00 without a recording/permission state. | **Failed in tested environment.** Test microphone permissions and device support after a real recording pipeline exists. |
| CB-09 | P2 | Writing is not evaluated/saved; Chinese prompt is outside HSK1–2 priority. | UI says submissions are not sent/mock-graded; rubric action is disabled; Chinese prompt is HSK3. | **Confirmed limitation.** Do not advertise evaluated writing; author level-appropriate reviewed tasks. |
| CB-10 | P2 | Production DB records and cross-user RLS isolation remain unverified. | No production DB access; staging schema/policies were checked previously but data tables were empty. | **Blocked.** Use staged accounts and DB assertions; do not infer production tables are empty. |
| CB-11 | P2 | Empty exam-history state can be mistaken for a verified empty database. | No authenticated learner/result query was available; exam start is disabled. | **Confirmed ambiguity.** Show storage/auth unavailability until a real user query is performed. |
| CB-12 | P1 | Analytics showed fabricated scores and mistakes. | Old local UI hardcoded 85/90/78/80 and sample grammar errors regardless of learner results. | **Fixed locally; 3 unit tests and browser empty-state check passed.** Production not updated; DB-backed metrics remain unavailable. |

## Staging and production safety

A ChMany Supabase staging project and encrypted Vercel Preview public-key variables exist. Vercel Preview deployment is **Blocked** because the CLI token is invalid and dashboard is logged out. No production code/database/payment/account changes were performed. Local fixes are not staging verification.

## Minimum release gates

1. Deploy the candidate to Preview and verify language routes, APIs and correct deployed source.
2. Configure staging email; complete registration, verification, login, session recovery, logout and protected routes.
3. Connect content and learner repositories to Supabase; verify progress, SRS, exams and GameZone after refresh/restart.
4. Test RLS with two users and teacher/editor/admin roles.
5. Complete and independently review priority curricula; keep unapproved content LIMITED.
6. Keep Pro/payment unavailable until sandbox payment, entitlement, refund and webhook tests pass.
7. Verify speaking/writing, responsive UI, legal disclosures and release rollback plan.
