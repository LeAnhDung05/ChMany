# ChMany release readiness

## Decision: do not release

Production remains unchanged. A Vercel Preview deployment is Ready and has passed a focused browser smoke check; the full staging workflows and persistence gates remain open.

## Blocking gates

1. Configure staging SMTP and complete registration, email verification, login, onboarding, logout and recovery.
2. Verify that Preview Supabase credentials point to the intended staging project; connect actual content and learner repositories and import only reviewed content.
3. Prove student progress, SRS, exam and GameZone create/read-after-refresh records under RLS.
4. Finish German A1/A2, HSK1/2 and TOCFL Level 1 content review; keep LIMITED until approved.
5. Complete full browser/device, integration, security, payment sandbox and release/rollback tests.
6. Obtain Vietnamese legal review; do not claim compliance based on this audit.

## Preview evidence

- Deployment: [Preview](https://chmany-3391abig7-wearefarmers.vercel.app), ID `dpl_2i9VGhredavNF42uvYcjUBCtjXs8`; Vercel status **Ready** on 2026-11-09.
- Vercel build completed successfully (Next.js 14.2.18); existing ESLint warnings remain.
- Browser smoke checks passed for homepage, `/learn/chinese?track=tocfl`, `/exams?lang=zh&track=hsk_legacy&level=HSK%201`, `/courses/course_zh_hsk1_basics`, `/pricing`, and `/login`.
- The auth status endpoint returned `available:true` and explicitly says project, migrations, and email delivery still need verification. No account was created and no student workflow was written to the database.
- Preview does not change the production alias `chmany.vercel.app`.

## What is ready

- A checkpoint exists; the local candidate and Vercel Preview build successfully.
- Language/framework route fixes, exam filter fixes, course terminal states and subjective-review scoring have local tests/browser evidence.
- Production payment activation was not attempted. No production or database mutation was performed.

Release status: **Blocked**. The Preview is suitable for continued staging verification, not a production release. See [critical release blockers](CHMANY_RELEASE_BLOCKERS.md) and [production gap analysis](PRODUCTION_GAP_ANALYSIS.md).
