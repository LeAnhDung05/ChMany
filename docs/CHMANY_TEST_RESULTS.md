# ChMany test results

## Current local candidate checks

| Check | Result | Evidence |
|---|---|---|
| TypeScript | **Passed** | `npm run typecheck` after current implementation edits. |
| Lint | **Passed with warnings** | `npm run lint` exits 0; existing warnings remain across repo. |
| Unit/integration | **Passed** | `npm test -- --run`: 25 files, 186 passed, 7 skipped. Includes route health and analytics summary tests. |
| Build | **Passed** | `npm run build` passed after route, analytics, and commercial copy changes. |
| Browser | **Passed for selected local routes** | Real browser: TOCFL deep link, German switch, HSK1 filtered exams, HSK1 detail, pricing, analytics empty state. |
| Production browser | **Partial: smoke passed; critical workflows blocked** | Post-deploy homepage, TOCFL direct route, HSK 1 exam/course, and pricing passed. Auth status is unavailable; durable progress and student workflows were not tested. |
| Staging E2E/RLS | **Blocked** | Preview is Ready and detects Supabase configuration, but project identity, SMTP, test account, database writes, and RLS isolation were not verified. |

The unit route-health tests are not a substitute for account-backed E2E. Do not report the staging/release suite as passed.
