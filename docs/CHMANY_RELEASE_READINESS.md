# ChMany release readiness

## Decision: production code updated; platform release remains blocked

The candidate was deployed to `chmany.vercel.app` on 2026-11-09 after the Preview passed a focused browser smoke check. Production route smoke checks passed. Authentication and durable learner data remain unavailable, so this is not a fully ready learning-platform release.

## Blocking gates

1. Select and configure a dedicated production Supabase project, production credentials, redirect URLs, and SMTP. Production currently has no environment variables; do not copy staging credentials into production.
2. Complete registration, email verification, login, onboarding, logout and session recovery against that production project.
3. Connect actual content and learner repositories and prove progress, SRS, exam and GameZone writes/read-after-refresh under RLS.
4. Finish German A1/A2, HSK1/2 and TOCFL Level 1 content review; keep LIMITED until approved.
5. Complete full browser/device, integration, security, payment sandbox and release/rollback tests.
6. Obtain Vietnamese legal review; do not claim compliance based on this audit.

## Preview evidence

- Deployment: [Preview](https://chmany-3391abig7-wearefarmers.vercel.app), ID `dpl_2i9VGhredavNF42uvYcjUBCtjXs8`; Vercel status **Ready** on 2026-11-09.
- Vercel build completed successfully (Next.js 14.2.18); existing ESLint warnings remain.
- Browser smoke checks passed for homepage, `/learn/chinese?track=tocfl`, `/exams?lang=zh&track=hsk_legacy&level=HSK%201`, `/courses/course_zh_hsk1_basics`, `/pricing`, and `/login`.
- The auth status endpoint returned `available:true` and explicitly says project, migrations, and email delivery still need verification. No account was created and no student workflow was written to the database.

## Production deployment evidence

- Deployment `dpl_bv64RRXvZcnVo1Uav2vdyUbthcna` is **Ready** and Vercel maps `chmany.vercel.app` to it. The previous production deployment remains available for rollback.
- Production browser smoke checks passed for the homepage, the direct TOCFL route, the HSK 1 exam route, the HSK 1 course detail, and pricing disclosures.
- `GET /api/auth/status` returns `available:false`: production authentication is not configured. Vercel reports no Production environment variables for this project.
- No user records, learning records, database rows, or payments were changed.

## What is ready

- A checkpoint exists; the local candidate and Vercel Preview build successfully.
- Language/framework route fixes, exam filter fixes, course terminal states and subjective-review scoring have local tests/browser evidence.
- Production payment activation was not attempted. No database mutation was performed.

Release status: **Blocked for full learning-platform readiness**. The code is live at the public URL, while auth, durable progress, and full student workflows remain blocked. See [critical release blockers](CHMANY_RELEASE_BLOCKERS.md) and [production gap analysis](PRODUCTION_GAP_ANALYSIS.md).
