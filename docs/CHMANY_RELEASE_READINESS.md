# ChMany release readiness

## Decision: do not release

Production remains unchanged. No staging Preview deployment exists, so candidate fixes have only local evidence.

## Blocking gates

1. Re-authenticate Vercel and deploy the candidate to Preview using staging variables.
2. Configure staging SMTP and complete registration, email verification, login, onboarding, logout and recovery.
3. Connect actual content and learner repositories to Supabase; import only reviewed content.
4. Prove student progress, SRS, exam and GameZone create/read-after-refresh records under RLS.
5. Finish German A1/A2, HSK1/2 and TOCFL Level 1 content review; keep LIMITED until approved.
6. Complete full browser/device, integration, security, payment sandbox and release/rollback tests.
7. Obtain Vietnamese legal review; do not claim compliance based on this audit.

## What is ready

- A checkpoint exists and local candidate builds successfully at the last recorded build.
- Language/framework route fixes, exam filter fixes, course terminal states and subjective-review scoring have local tests/browser evidence.
- Production payment activation was not attempted. No production or database mutation was performed.

Release status: **Blocked**. See [critical release blockers](CHMANY_RELEASE_BLOCKERS.md) and [production gap analysis](PRODUCTION_GAP_ANALYSIS.md).
