# Latest Production Test

**Target:** [https://chmany.vercel.app](https://chmany.vercel.app)  
**Run:** 2026-11-09 (Asia/Ho_Chi_Minh)  
**Method:** Live browser interaction plus read-only GET requests to public production APIs. No ChMany learner account was authenticated. No production records were created or changed. No payment was submitted.

**Current production deployment:** `dpl_bv64RRXvZcnVo1Uav2vdyUbthcna`, target `production`, reported **READY** on 2026-11-09. Vercel confirms `chmany.vercel.app` aliases to this deployment. The previous deployment was `dpl_JCVH5PLM1TfgHRKqbpLPCFxdxkqW`.

The full audit table below records the state observed on the previous production deployment before the update. The earlier version identified the Chinese pathway as HSK 3.0 and had a TOCFL direct-link hydration mismatch. Post-deploy checks follow the table.

## Results

| Test | Result | Evidence |
|---|---|---|
| Homepage | **Passed** | Homepage rendered hero, German CEFR and Chinese HSK/TOCFL summaries, course links, and visible limitations for persistence, exam results, and paid plans. |
| German learning path | **Passed** | `/learn/german` rendered A1–C2 pathway. A1.1/A1.2/A2.1/A2.2 each list 4 lessons; higher levels have fewer or no courses. |
| Chinese learning path | **Passed** | `/learn/chinese` rendered HSK 1–6. The interactive TOCFL switch rendered Band A–C; Band A course lists 4 lessons. |
| TOCFL direct link | **Failed** | On a fresh live browser load, the page briefly exposed TOCFL Band A, then after client hydration reverted to HSK 3.0 while the URL remained `?track=tocfl`. Clicking “Khung TOCFL” then restored Band A–C. This reproduces a URL/client-state hydration mismatch. |
| Vocabulary, German and Chinese | **Passed** | `/vocabulary?lang=de` rendered 20 dictionary words and 8 SRS cards; `?lang=zh` rendered 22 words and 8 cards. Chinese view showed `你好` and Pinyin; German view showed `der Tisch`. |
| Vocabulary review persistence | **Blocked** | Page says review state is not saved durably. `GET /api/srs/queue?language=zh` returned 401 “Yêu cầu đăng nhập.” No authenticated review could be made. |
| Grammar, German and Chinese | **Passed** | `/grammar?lang=de` showed German examples and 10 visible topics; `?lang=zh` showed Chinese examples and 11 visible topics. |
| Listening, German and Chinese | **Passed** | Both routes rendered 3 activities with language-specific prompts. German answer selection produced an answer key and explanation. |
| Reading, German and Chinese | **Passed** | German rendered 4 activities and Chinese 6, with language-specific text and questions. Submitting the Chinese HSK 1 answer returned the expected answer explanation ([browser evidence](production-reading-feedback.jpg)). Bookmark control was disabled with an explicit persistence message. |
| Writing | **Blocked** | German and Chinese prompts rendered. Both pages state AI grading is unavailable; “Chấm điểm theo Rubric” is disabled and the page says submissions are not sent or mock-graded. |
| Speaking | **Blocked** | German A2 and Chinese HSK 2 prompts rendered. Recording was requested from the UI, but the timer stayed at 00:00 and no recording state or permission prompt appeared. Scoring and saving are stated unavailable. |
| Mock examinations | **Blocked** | German and Chinese exam catalogues rendered. Every visible exam reported its session/result as not saved; start buttons were disabled. |
| Exam history/results | **Blocked** | `/exam-history` rendered “Chưa có kết quả bài thi nào.” This is only the unauthenticated UI empty state; it does not establish that production database tables are empty. No attempt could be started and no Supabase records were read. |
| Course details | **Passed** | German A1.1, Chinese HSK 1, and TOCFL Band A details rendered lesson lists. Initial loading text was transient; content appeared after client rendering. Course progress is explicitly unavailable. |
| Lesson opening and exercise feedback | **Passed** | HSK 1 Pinyin lesson rendered objectives, lesson material, dialogue, and a question. Selecting an answer returned the correct answer and explanation. |
| Lesson progress saving | **Blocked** | “Hoàn thành” is disabled and the page says lesson progress and XP are unavailable without durable storage. |
| GameZone listing | **Passed** | Three listings appeared: Word Master, Sentence Builder, and Listening Detective. |
| Game completion and result persistence | **Blocked** | Word Master, Sentence Builder, and Listening Detective setup pages each showed a server-derived question count but disabled the start control because durable storage is unavailable. No session was created. |
| Daily challenges, XP, achievements, leaderboard, history | **Blocked** | These surfaces explicitly report unavailable progress/reward storage. Their corresponding APIs returned 503 for daily challenges, achievements, and leaderboard. |
| Registration and login | **Failed** | `/register` and `/login` loaded, but both forms were disabled ([registration browser evidence](production-registration-disabled.jpg)). `/api/auth/status` returned `available:false` and says authentication is not configured. |
| Email verification, logout, session recovery | **Blocked** | No authenticated account/session could be created. `GET /api/auth/me` returned `authenticated:false`, `user:null`, and no enrollments. |
| Protected route behavior | **Failed** | Direct unauthenticated access to `/dashboard` rendered a generic dashboard. It showed no personal progress and stated that progress/metrics are unavailable, but the route did not redirect to login. |
| Supabase records and live RLS policies | **Blocked** | No production database connection or admin credentials were available. Public auth and persistence responses report unavailable state; they do not prove whether underlying tables contain records or what the deployed RLS policies are. |
| Pricing consistency | **Failed: conflicting claims** | Pricing says paid plans are unavailable but also lists exams as available while every exam start control is disabled. Pro unlock actions remain visible outside pricing; see [Commercial Readiness](COMMERCIAL_READINESS.md). |
| Payment integration | **Not tested** | No payment or order was submitted. The page says payment is unavailable; the provider workflow remains unverified. |

## Production API evidence

Read-only requests made without a session:

| Endpoint | Result | Meaning |
|---|---|---|
| `GET /api/auth/status` | 200, `available:false` | Authentication is not configured for this deployment. |
| `GET /api/auth/me` | 200, `authenticated:false`, `user:null`, `enrollments:[]` | No session was present. |
| `GET /api/gamezone/games?lang=de` and `?lang=zh` | 200, 3 active game definitions each | The catalogue is served; this does not establish persistence or gameplay completion. |
| `GET /api/gamezone/games/word-master/availability?language=de&level=A1` | 200, 10 available questions | Question inventory is exposed. |
| `GET /api/gamezone/games/word-master/availability?language=zh&level=HSK%201` | 200, 8 available questions | Question inventory is exposed. |
| `GET /api/gamezone/games/sentence-builder/availability?language=zh&level=HSK%201` | 200, 5 available questions | Question inventory is exposed. |
| `GET /api/gamezone/games/listening-detective/availability?language=zh&level=HSK%201` | 200, 3 available questions | Question inventory is exposed. |
| `GET /api/gamezone/daily-challenge?language=zh` | 503, `DAILY_CHALLENGES_UNAVAILABLE` | No durable challenge state. |
| `GET /api/gamezone/achievements` | 503, `ACHIEVEMENTS_UNAVAILABLE` | No durable achievement state. |
| `GET /api/gamezone/leaderboard` | 503, `LEADERBOARD_UNAVAILABLE` | No durable XP/session data for ranking. |
| `GET /api/srs/queue?language=zh` | 401 | SRS queue API requires an authenticated learner. |

## Scope limits

- A separate Supabase project `chmany-staging` (`irdetobgivbrjjxpbejn`) now exists. Migrations 001–008 were applied in the prior staging audit; the curriculum and learner tables had no rows. Vercel Preview has encrypted `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` entries.
- A Vercel Preview deployment was created after re-authenticating the CLI: [Preview](https://chmany-3391abig7-wearefarmers.vercel.app), deployment `dpl_2i9VGhredavNF42uvYcjUBCtjXs8`, target `preview`, status **Ready**.
- Preview browser smoke checks: homepage rendered; `/learn/chinese?track=tocfl` stayed on TOCFL Band A after load; `/exams?lang=zh&track=hsk_legacy&level=HSK%201` showed the HSK 1 title and correctly disabled starting because durable exam storage is unavailable; `/courses/course_zh_hsk1_basics` showed the Chinese course and four lessons; `/pricing` clearly marked paid plans and payments unavailable; `/login` rendered a sign-in form.
- Preview `GET /api/auth/status` returned `{"available":true,"message":"Thông số Supabase đã có; cần xác minh dự án, migration và gửi email trước khi mở đăng ký."}`. This confirms the app sees Supabase configuration, but not which project it reaches, whether migrations are usable at runtime, email verification delivery, or database persistence. No registration or write workflow was performed.
- Vercel's logged-out browser prompt protected the Preview URL; the Preview smoke check was performed in the already authenticated Chrome Vercel session. Do not treat this as authentication to ChMany or proof of student-session workflows.
- No registration, verification email, ChMany login/logout, progress write, game session, exam submission, or payment was completed on Preview.
- The report distinguishes visible seeded/catalog content from database persistence. A rendered word count is not proof of a live Supabase record.
- The production code deployment changed the public alias, but no database rows, learner records, or payment data were changed. There is no configured Git remote. The current worktree also contains uncommitted research/curriculum changes; they were not included in this deployment and are outside this production smoke test.

## Post-deployment smoke test

| Test | Result | Evidence |
|---|---|---|
| Public homepage | **Passed** | `https://chmany.vercel.app/` rendered the new learning summaries and visibly disclosed unavailable persistence and paid services. |
| TOCFL direct route | **Passed** | `/learn/chinese?track=tocfl` preserved the TOCFL selection after hydration, showed Chinese language state, and rendered Band A with four lessons. |
| HSK 1 exam route | **Passed with limitation** | `/exams?lang=zh&track=hsk_legacy&level=HSK%201` showed “Đề Thi Thử Tiếng Trung HSK 1”; the start button was disabled because durable exam storage is not configured. |
| HSK 1 course | **Passed** | `/courses/course_zh_hsk1_basics` loaded the Chinese course title and four lessons. Progress saving is explicitly unavailable. |
| Pricing | **Passed** | `/pricing` states paid plans and all online payments are unavailable; feature availability is split into available, in development, and unavailable. |
| Authentication readiness | **Failed / blocked** | `GET /api/auth/status` returned `{"available":false,"message":"Đăng nhập và đăng ký hiện chưa khả dụng vì dịch vụ xác thực chưa được cấu hình."}`. Vercel reports no Production environment variables. |

The previous deployment remains available in Vercel for rollback. No authenticated learner workflow was tested after deployment because production authentication is not configured.

## Local candidate verification (not production)

After the production run, the current local candidate was checked in a real browser at `127.0.0.1:3000`:

| Test | Result | Evidence |
|---|---|---|
| Direct TOCFL deep link | **Passed locally** | `/learn/chinese?track=tocfl` selected TOCFL, rendered Band A–C, showed the Chinese active-language state, and generated TOCFL-only exam links. |
| Language switch from Chinese path to German | **Passed locally** | Clicking the German language control navigated to `/learn/german?lang=de`; CEFR content rendered and the TOCFL filter was removed. |
| Exact HSK exam filter | **Passed locally** | `/exams?lang=zh&track=hsk_legacy&level=HSK%201` rendered the HSK 1 heading and only the matching short HSK 1 practice card. Attempt start remained unavailable because persistence is not connected. |
| HSK 1 course detail | **Passed locally** | `/courses/course_zh_hsk1_basics` rendered the matching Chinese title and four lesson links. An unrelated/nonexistent ID showed a terminal not-found page rather than loading indefinitely. |
| Fake analytics | **Fixed locally; unit tested** | Skill percentages and weak areas now derive from graded exam section scores; pending-review results are excluded. No real account data was available for a persistence check. |
| Automated checks | **Passed locally** | `npm test -- --run`: 25 files, 186 passed, 7 skipped; `npm run typecheck`: passed; `npm run lint`: exit 0 with existing warnings; `npm run build`: passed. |

These local results do not clear the production failures above and do not constitute a staging release.

