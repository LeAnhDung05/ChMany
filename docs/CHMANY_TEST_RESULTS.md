# ChMany test results

## Current local candidate checks

| Check | Result | Evidence |
|---|---|---|
| TypeScript | **Passed** | `npm run typecheck` after current implementation edits. |
| Lint | **Passed with warnings** | `npm run lint` exits 0; existing warnings remain across repo. |
| Unit/integration | **Passed** | `npm test -- --run`: 25 files, 193 passed. Includes route health and analytics summary tests. |
| Build | **Passed** | `npm run build` passed after route, analytics, and commercial copy changes. |
| Browser | **Passed for selected local routes** | Real browser: TOCFL deep link, German switch, HSK1 filtered exams, HSK1 detail, pricing, analytics empty state. |
| Production browser | **Failed/Blocked findings** | Live production still has previous route/content/auth/persistence failures; production was not changed. |
| Staging E2E/RLS | **Blocked** | Vercel token invalid; no Preview build, SMTP or test account. |

The unit route-health tests are not a substitute for account-backed E2E. Do not report the staging/release suite as passed.
