# Learning Content Status

**Production inspected:** 2026-11-09 at [chmany.vercel.app](https://chmany.vercel.app). Counts below are what the live UI/API exposed during the run, not audited database totals.

The inventory below records the full pre-deployment content audit. The post-deployment route checks are called out separately; they did not repeat the full content inventory or verify Supabase provenance.

## Language separation and routes

| Check | Result | Evidence |
|---|---|---|
| Direct German vocabulary route | **Passed** | `/vocabulary?lang=de` displayed German heading, `der Tisch`, A1 label, and 20 dictionary entries. |
| Direct Chinese vocabulary route | **Passed** | `/vocabulary?lang=zh` displayed Chinese heading, `你好`, Pinyin `nǐ hǎo`, HSK 1 label, and 22 entries. |
| Direct German grammar route | **Passed** | `/grammar?lang=de` displayed German article rules and German examples. |
| Direct Chinese grammar route | **Passed** | `/grammar?lang=zh` displayed `是`, Pinyin, Chinese example sentences, and Chinese-specific explanations. |
| In-page language switch | **Passed** | Switching from Chinese to German on the vocabulary page changed the URL to `?lang=de`, the heading, card, level, and word count. |
| Chinese route document title | **Passed with limitation** | Browser title was the generic “ChMany - Học tiếng Đức và tiếng Trung”; the page heading and content were Chinese. It did not retain a German-only page title, but metadata is not language-specific. |
| TOCFL route selection | **Passed post-deploy smoke** | Direct `?track=tocfl` retained TOCFL after hydration and showed Chinese state with Band A and four lessons. This verifies route state/rendering only, not content completeness or database provenance. |

## Visible content inventory

| Language/level | Production UI inventory | Result | Notes |
|---|---:|---|---|
| German vocabulary | 20 dictionary entries; 8 SRS cards | **Passed: rendered** | SRS persistence is unavailable; unauthenticated SRS queue API returns 401. |
| Chinese vocabulary | 22 dictionary entries; 8 SRS cards | **Passed: rendered** | Traditional/simplified controls are visible; durable review history was not available. |
| German grammar | 10 visible topics | **Passed: rendered** | Topics span A1–B2. Only the first topic’s full explanation/examples were inspected. |
| Chinese grammar | 11 visible topics | **Passed: rendered** | Includes HSK 1–4 and TOCFL Band A/B. Only the first topic’s full explanation/examples were inspected. |
| German listening | 3 activities | **Passed: rendered and interacted** | First A1 activity returned answer feedback/explanation after selection. No durable attempt record was verified. |
| Chinese listening | 3 activities | **Passed: rendered** | HSK 1 and TOCFL labels shown. Persistent result was not tested. |
| German reading | 4 activities | **Passed: rendered** | German text and true/false question visible; save/bookmark is disabled. |
| Chinese reading | 6 activities | **Passed: rendered and interacted** | Chinese text and HSK/TOCFL level labels visible; the HSK 1 answer `谢谢` returned the answer explanation. Save/bookmark is disabled. |
| German writing | 1 visible prompt | **Blocked: submission** | Prompt is Goethe B1; rubric scoring is disabled and page says submissions are not sent or mock-scored. |
| Chinese writing | 1 visible prompt | **Blocked: submission** | Prompt is HSK 3, outside the stated HSK 1–2 priority. Rubric scoring is disabled. |
| German speaking | 1 visible prompt | **Blocked: recording** | Goethe A2 prompt rendered; clicking “Bắt đầu ghi âm” left the timer at 00:00. Scoring/saving are unavailable. |
| Chinese speaking | 1 visible prompt | **Blocked: recording** | HSK 2 prompt rendered; scoring/saving are unavailable. |
| German exams | 4 visible cards | **Blocked: attempt** | Catalogue renders; start controls report session/result storage unavailable. |
| Chinese exams | 6 visible cards | **Blocked: attempt** | HSK 1/2 and TOCFL Band A are listed alongside higher-level Pro cards; start controls are unavailable. |
| Exam history/results | Empty state shown | **Blocked: database verification** | `/exam-history` says no results. No authenticated learner or database query was available, so this is not proof that the production results table is empty. |

## Course lesson counts shown in production

| Course track | Course | Lessons shown | Result |
|---|---|---:|---|
| German A1 | A1.1: Bắt Đầu Chinh Phục Ngôn Ngữ Đức | 4 | **Passed: detail rendered** |
| German A1 | A1.2: Đời Sống Hàng Ngày & Mua Sắm | 4 | **Passed: listed on path** |
| German A2 | A2.1: Nhà Ở, Giới Từ 2 Cách & Sức Khỏe | 4 | **Passed: listed on path** |
| German A2 | A2.2: Công Việc, Thì Quá Khứ & Kỷ Niệm | 4 | **Passed: listed on path** |
| German B1/B2 | One course per level | 2 each | **Limited** |
| German C1/C2 | No course listed | 0 | **Failed if treated as available**; path copy still shows these levels as available even while saying courses are being updated. |
| Chinese HSK 1 | Nhập Môn Phát Âm, Pinyin & 150 Chữ Hán Cốt Lõi | 4 | **Passed: detail rendered** |
| Chinese HSK 2 | Giao Tiếp Đời Sống, Thời Tiết & Đi Lại | 4 | **Passed: listed on path** |
| Chinese HSK 3/4 | One course per level | 2 each | **Limited** |
| Chinese HSK 5/6 | No course listed | 0 | **Failed if treated as available**; path labels say available but course copy says the deeper content is being updated. |
| Chinese TOCFL Band A | Tiếng Hoa Đời Sống & Du Học Đài Loan | 4 | **Passed: detail rendered** |
| Chinese TOCFL Band B | One course | 2 | **Limited** |
| Chinese TOCFL Band C | No course listed | 0 | **Failed if treated as available**; path copy says the course is being updated. |

The HSK 1 course detail showed four lessons and opened `lesson_zh_pinyin`. The lesson exposed two learning objectives, lesson text, a dialogue, and an answer explanation. Its completion button was disabled because progress storage is unavailable. The TOCFL Band A detail also rendered four lessons.

## Persistence and quality boundaries

| Check | Result | Evidence |
|---|---|---|
| SRS queue API | **Blocked** | Unauthenticated `GET /api/srs/queue?language=zh` returned 401. |
| Lesson completion/progress write | **Blocked** | Completion action is disabled in the lesson UI; the page says progress and XP are not available without durable storage. |
| Enrollments and database source of rendered material | **Blocked** | No authenticated session or database connection was available. `/api/auth/me` returned no user/enrollments. Rendered content counts cannot be attributed to Supabase. |
| Full pedagogical/content quality review | **Not tested** | This run verified route rendering, sample objectives/questions, and answer feedback; it did not review every item, key, audio file, or curriculum alignment. |

## Candidate route verification after local fixes

These are local candidate observations from a real browser, not production results:

| Check | Result | Evidence / limit |
|---|---|---|
| `/learn/chinese?track=tocfl` | **Passed locally** | TOCFL is selected on first load; Band A–C are rendered; the active language reads ZH and the Band A course links to TOCFL-filtered practice. The course content remains LIMITED. |
| Switch TOCFL page to German | **Passed locally** | Language control routes to `/learn/german?lang=de`; German CEFR path renders and incompatible Chinese framework/level filters are removed. |
| `/exams?lang=zh&track=hsk_legacy&level=HSK%201` | **Passed locally** | Heading and visible practice card match HSK 1 only. Session creation is still disabled due to missing durable persistence. |
| `/courses/course_zh_hsk1_basics` | **Passed locally** | Matching HSK 1 title and four lessons render. A nonexistent ID returns a terminal not-found view. This verifies local bundled seed data only. |
| Production route behavior | **Selected fixes passed post-deploy** | `chmany.vercel.app/learn/chinese?track=tocfl` retained TOCFL; the HSK 1 exam title and HSK 1 course also rendered correctly. Other route variants and a full German/Chinese switch matrix were not re-tested on production. |

## Actual database and curriculum boundary

Staging Supabase exists, but the staging curriculum and learner tables were empty during the prior audit. The currently rendered lesson, vocabulary, grammar, listening, reading, and exam inventory comes from in-process seed data, not verified Supabase content records. German A1/A2, HSK 1/2, and TOCFL Band A remain LIMITED until full objectives, practice, answer review, and authorized editorial review are complete. Four lessons in a course do not by themselves establish a complete level curriculum. Writing/speaking evaluation, SRS persistence, examination attempts/results, and learner progress remain unavailable.

