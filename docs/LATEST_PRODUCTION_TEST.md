# Latest Production Test

**Target:** [https://chmany.vercel.app](https://chmany.vercel.app)  
**Run:** 2026-11-09 (Asia/Ho_Chi_Minh)  
**Method:** Live browser interaction plus read-only GET requests to public production APIs. No account was authenticated. No production records were created or changed. No payment was submitted.

## Results

| Test | Result | Evidence |
|---|---|---|
| Homepage | **Passed** | Homepage rendered hero, German CEFR and Chinese HSK/TOCFL summaries, course links, and visible limitations for persistence, exam results, and paid plans. |
| German learning path | **Passed** | `/learn/german` rendered A1–C2 pathway. A1.1/A1.2/A2.1/A2.2 each list 4 lessons; higher levels have fewer or no courses. |
| Chinese learning path | **Passed** | `/learn/chinese` rendered HSK 1–6. The interactive TOCFL switch rendered Band A–C; Band A course lists 4 lessons. |
| TOCFL direct link | **Failed** | Opening `/learn/chinese?track=tocfl` initially selected/rendered HSK. Clicking “Khung TOCFL” changed the content to Band A–C while retaining the URL. |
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

- There was no test account, staging URL, configured Git remote, Vercel CLI, or Supabase/Vercel project access in the available environment.
- No registration, verification email, login, logout, progress write, game session, exam submission, or payment could be completed.
- The report distinguishes visible seeded/catalog content from database persistence. A rendered word count is not proof of a live Supabase record.
- No production code or data was modified. The requested deliverables are local documentation only.

