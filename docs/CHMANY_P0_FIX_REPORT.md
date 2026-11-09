# ChMany P0 fix report

| Finding | Implementation | Verification | Status |
|---|---|---|---|
| German/Chinese route context | Chinese framework comes from URL; language switch on `/learn/chinese` and `/learn/german` navigates to matching path; incompatible filters clear | Unit routing tests, local browser, and post-deploy production TOCFL direct route | **Passed locally; TOCFL production smoke passed** |
| Exam filters | Exact language/framework/level; invalid/empty supplied filters do not silently select unrelated exams | Unit tests and local HSK1 browser route | **Passed locally** |
| Course detail terminal states | Loading resolves to success/not-found/error; correct HSK1 seed ID shows four lessons | Local browser correct and incorrect IDs | **Passed locally** |
| Subjective exam scoring | Short responses/writing/audio await review and get no length/blob-based score; `isPassed` nullable | Unit/integration tests in current suite | **Passed locally** |
| Authentication/data persistence | No completed implementation to Supabase runtime repository | Auth readiness false, empty staging data, in-memory repository | **Blocked** |
| Production verification | Candidate deployed to existing production alias after Preview smoke check | `chmany.vercel.app` maps to Ready deployment `dpl_bv64RRXvZcnVo1Uav2vdyUbthcna`; TOCFL, HSK 1 exam/course, homepage, and pricing smoke checks passed | **Selected routes passed; full workflows blocked** |

No production database row, account, or payment was changed. Authentication remains unavailable because Production has no environment variables. See [latest production test](LATEST_PRODUCTION_TEST.md).
