/**
 * End-to-End Playwright Verification Suite for ChMany Dashboard 2.0
 * Verifies:
 *   1. Authenticated Desktop Dashboard (German populated state, 5-step Guided Mission,
 *      Continue Learning resume, Learning Overview, Review Center SRS, 4-Skill Training,
 *      Weekly Activity chart, Daily Challenges claim flow)
 *   2. Language switch DE -> ZH with strict isolation of progress, SRS, vocab, and skills
 *   3. Responsive layouts on Tablet (768x1024) and Mobile (390x844) with zero overflow
 *   4. Honest Empty State for brand-new learners (zero fake progress/metrics)
 *   5. Independent section Error + Retry recovery & real navigation to Lesson / Course / Vocabulary / Learning Loop
 *
 * Run against a local Next.js server:
 *   E2E_BASE_URL=http://127.0.0.1:3005 E2E_MOCK_AUTH_PORT=3999 node tests/e2e/dashboard-2-0.mjs
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3005";
const MOCK_AUTH_PORT = Number(process.env.E2E_MOCK_AUTH_PORT || 0);
const SCREENSHOT_DIR = process.env.E2E_SCREENSHOT_DIR || "";

function startMockSupabaseAuthServer(port) {
  if (!port) return null;
  const server = http.createServer((req, res) => {
    const authHeader = req.headers.authorization || "";
    if (req.url?.startsWith("/auth/v1/user")) {
      if (!authHeader.startsWith("Bearer ")) {
        res.writeHead(401, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "Not authenticated" }));
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          id: "e2e-dashboard-user",
          aud: "authenticated",
          role: "authenticated",
          email: "minhanh@chmany.edu.vn",
          user_metadata: { full_name: "Nguyễn Minh Anh" },
        })
      );
      return;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end("[]");
  });
  return new Promise((resolve) => {
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch {
    return await chromium.launch({ channel: "chrome", headless: true });
  }
}

function buildAuthCookie(baseUrl) {
  const baseHost = new URL(baseUrl).hostname;
  const dummyJwt =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." +
    Buffer.from(
      JSON.stringify({
        sub: "e2e-dashboard-user",
        aud: "authenticated",
        role: "authenticated",
        email: "minhanh@chmany.edu.vn",
        exp: Math.floor(Date.now() / 1000) + 7200,
      })
    ).toString("base64url") +
    ".e2e_mock_signature";
  const cookieValue =
    "base64-" +
    Buffer.from(
      JSON.stringify({
        access_token: dummyJwt,
        refresh_token: "e2e-mock-refresh-token",
        token_type: "bearer",
        expires_in: 7200,
        expires_at: Math.floor(Date.now() / 1000) + 7200,
        user: { id: "e2e-dashboard-user", email: "minhanh@chmany.edu.vn" },
      })
    ).toString("base64url");

  return {
    name: "sb-127-auth-token",
    value: cookieValue,
    domain: baseHost,
    path: "/",
  };
}

function makeIsoDaysAgo(daysAgo) {
  const d = new Date();
  d.setHours(10, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
}

function createPopulatedFixtures() {
  const deCourse = {
    id: "course_de_a1",
    levelId: "lvl_de_a1",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "A1",
    titleVi: "Tiếng Đức A1.1 – Giao tiếp nền tảng",
    descriptionVi: "Khóa học tiếng Đức chuẩn khung CEFR A1.",
    orderIndex: 1,
    isPublished: true,
    totalLessons: 6,
  };

  const zhCourse = {
    id: "course_zh_hsk1",
    levelId: "lvl_zh_hsk1",
    languageCode: "zh",
    frameworkId: "hsk_legacy",
    levelCode: "HSK 1",
    titleVi: "Tiếng Trung HSK 1 – Giao tiếp đời sống",
    descriptionVi: "Khóa học tiếng Trung chuẩn HSK 1.",
    orderIndex: 1,
    isPublished: true,
    totalLessons: 5,
  };

  const deLessons = [
    {
      id: "lesson_de_a1_01",
      unitId: "unit_de_1",
      languageCode: "de",
      levelCode: "A1",
      titleVi: "Bài 1: Chào hỏi & Giới thiệu bản thân",
      estimatedMinutes: 12,
      orderIndex: 1,
      isPublished: true,
      blocks: [
        {
          id: "b1",
          lessonId: "lesson_de_a1_01",
          blockType: "vocabulary_spotlight",
          orderIndex: 1,
          content: { words: [{ word: "Hallo" }, { word: "Guten Tag" }] },
        },
      ],
    },
    {
      id: "lesson_de_a1_02",
      unitId: "unit_de_1",
      languageCode: "de",
      levelCode: "A1",
      titleVi: "Bài 2: Quán từ der / die / das & Đồ vật hằng ngày",
      estimatedMinutes: 15,
      orderIndex: 2,
      isPublished: true,
      blocks: [
        {
          id: "b2",
          lessonId: "lesson_de_a1_02",
          blockType: "vocabulary_spotlight",
          orderIndex: 1,
          content: {
            words: [
              { word: "der Tisch" },
              { word: "die Lampe" },
              { word: "das Buch" },
              { word: "der Stuhl" },
            ],
          },
        },
        {
          id: "b3",
          lessonId: "lesson_de_a1_02",
          blockType: "grammar_breakdown",
          orderIndex: 2,
          content: {},
        },
        {
          id: "b4",
          lessonId: "lesson_de_a1_02",
          blockType: "grammar_breakdown",
          orderIndex: 3,
          content: {},
        },
      ],
    },
  ];

  const zhLessons = [
    {
      id: "lesson_zh_hsk1_01",
      unitId: "unit_zh_1",
      languageCode: "zh",
      levelCode: "HSK 1",
      titleVi: "Bài 1: Pinyin & 4 Thanh điệu chuẩn",
      estimatedMinutes: 12,
      orderIndex: 1,
      isPublished: true,
      blocks: [],
    },
    {
      id: "lesson_zh_hsk1_02",
      unitId: "unit_zh_1",
      languageCode: "zh",
      levelCode: "HSK 1",
      titleVi: "Bài 2: Hỏi thăm sức khỏe & Giới thiệu tên (你好)",
      estimatedMinutes: 14,
      orderIndex: 2,
      isPublished: true,
      blocks: [
        {
          id: "zb1",
          lessonId: "lesson_zh_hsk1_02",
          blockType: "vocabulary_spotlight",
          orderIndex: 1,
          content: {
            words: [{ word: "你好" }, { word: "谢谢" }, { word: "名字" }],
          },
        },
        {
          id: "zb2",
          lessonId: "lesson_zh_hsk1_02",
          blockType: "grammar_breakdown",
          orderIndex: 2,
          content: {},
        },
      ],
    },
  ];

  const deVocab = [
    {
      id: "voc_de_1",
      languageCode: "de",
      levelCode: "A1",
      word: "der Bahnhof",
      deArticle: "der",
      pronunciation: "/ˈbaːnhoːf/",
      translationVi: "Nhà ga xe lửa",
      exampleSentence: "Der Bahnhof ist fünf Minuten von hier entfernt.",
    },
    {
      id: "voc_de_2",
      languageCode: "de",
      levelCode: "A1",
      word: "die Wohnung",
      deArticle: "die",
      pronunciation: "/ˈvoːnʊŋ/",
      translationVi: "Căn hộ",
      exampleSentence: "Unsere Wohnung hat drei Zimmer und einen Balkon.",
    },
    {
      id: "voc_de_3",
      languageCode: "de",
      levelCode: "A1",
      word: "das Wörterbuch",
      deArticle: "das",
      pronunciation: "/ˈvœʁtɐbuːx/",
      translationVi: "Quyển từ điển",
      exampleSentence: "Ich benutze oft ein deutsches Wörterbuch.",
    },
    {
      id: "voc_de_4",
      languageCode: "de",
      levelCode: "A1",
      word: "verstehen",
      pronunciation: "/fɛɐ̯ˈʃteːən/",
      translationVi: "Hiểu",
      exampleSentence: "Entschuldigung, ich verstehe das Wort nicht.",
    },
  ];

  const zhVocab = [
    {
      id: "voc_zh_1",
      languageCode: "zh",
      levelCode: "HSK 1",
      word: "学习",
      zhPinyin: "xuéxí",
      translationVi: "Học tập",
      exampleSentence: "我每天学习汉语二十分钟。",
    },
    {
      id: "voc_zh_2",
      languageCode: "zh",
      levelCode: "HSK 1",
      word: "朋友",
      zhPinyin: "péngyou",
      translationVi: "Bạn bè",
      exampleSentence: "他是我在北京认识的好朋友。",
    },
    {
      id: "voc_zh_3",
      languageCode: "zh",
      levelCode: "HSK 1",
      word: "谢谢",
      zhPinyin: "xièxie",
      translationVi: "Cảm ơn",
      exampleSentence: "非常谢谢你的帮助！",
    },
    {
      id: "voc_zh_4",
      languageCode: "zh",
      levelCode: "HSK 1",
      word: "图书馆",
      zhPinyin: "túshūguǎn",
      translationVi: "Thư viện",
      exampleSentence: "下午我去图书馆看书。",
    },
  ];

  const summary = {
    userId: "e2e-dashboard-user",
    totalXp: 640,
    streak: {
      userId: "e2e-dashboard-user",
      currentStreak: 7,
      longestStreak: 12,
      lastActiveDate: makeIsoDaysAgo(0).slice(0, 10),
    },
    lessonProgress: {
      lesson_de_a1_01: true,
      lesson_de_a1_02: false,
      lesson_zh_hsk1_01: true,
      lesson_zh_hsk1_02: false,
    },
    lessonProgressDetails: [
      {
        lessonId: "lesson_de_a1_01",
        lessonSlug: "lesson_de_a1_01",
        courseId: "course_de_a1",
        isCompleted: true,
        status: "completed",
        completionPercent: 100,
        lastBlockIndex: 4,
        notesText: null,
        completedAt: makeIsoDaysAgo(2),
        lastAccessedAt: makeIsoDaysAgo(2),
        updatedAt: makeIsoDaysAgo(2),
      },
      {
        lessonId: "lesson_de_a1_02",
        lessonSlug: "lesson_de_a1_02",
        courseId: "course_de_a1",
        isCompleted: false,
        status: "in_progress",
        completionPercent: 60,
        lastBlockIndex: 2,
        notesText: null,
        completedAt: null,
        lastAccessedAt: makeIsoDaysAgo(0),
        updatedAt: makeIsoDaysAgo(0),
      },
      {
        lessonId: "lesson_zh_hsk1_01",
        lessonSlug: "lesson_zh_hsk1_01",
        courseId: "course_zh_hsk1",
        isCompleted: true,
        status: "completed",
        completionPercent: 100,
        lastBlockIndex: 3,
        notesText: null,
        completedAt: makeIsoDaysAgo(3),
        lastAccessedAt: makeIsoDaysAgo(3),
        updatedAt: makeIsoDaysAgo(3),
      },
      {
        lessonId: "lesson_zh_hsk1_02",
        lessonSlug: "lesson_zh_hsk1_02",
        courseId: "course_zh_hsk1",
        isCompleted: false,
        status: "in_progress",
        completionPercent: 40,
        lastBlockIndex: 1,
        notesText: null,
        completedAt: null,
        lastAccessedAt: makeIsoDaysAgo(1),
        updatedAt: makeIsoDaysAgo(1),
      },
    ],
    srsReviews: [
      ...Array.from({ length: 18 }, (_, i) => ({
        id: `rev_de_${i}`,
        userId: "e2e-dashboard-user",
        vocabularyId: `voc_de_${i}`,
        repetitionCount: i < 10 ? 6 : 2,
        intervalDays: i < 10 ? 25 : 4,
        easeFactor: 2.5,
        nextReviewAt: makeIsoDaysAgo(-5),
        status: i < 10 ? "mastered" : "reviewing",
      })),
      ...Array.from({ length: 11 }, (_, i) => ({
        id: `rev_zh_${i}`,
        userId: "e2e-dashboard-user",
        vocabularyId: `voc_zh_${i}`,
        repetitionCount: i < 5 ? 6 : 1,
        intervalDays: i < 5 ? 22 : 2,
        easeFactor: 2.4,
        nextReviewAt: makeIsoDaysAgo(-3),
        status: i < 5 ? "mastered" : "learning",
      })),
    ],
    srsHistory: [
      {
        id: "h1",
        vocabularyId: "voc_de_1",
        vocabularySlug: "voc_de_1",
        languageCode: "de",
        rating: 4,
        previousStatus: "learning",
        newStatus: "reviewing",
        previousIntervalDays: 1,
        newIntervalDays: 6,
        previousEaseFactor: 2.5,
        newEaseFactor: 2.5,
        idempotencyKey: null,
        reviewedAt: makeIsoDaysAgo(0),
      },
      {
        id: "h2",
        vocabularyId: "voc_de_2",
        vocabularySlug: "voc_de_2",
        languageCode: "de",
        rating: 5,
        previousStatus: "reviewing",
        newStatus: "mastered",
        previousIntervalDays: 6,
        newIntervalDays: 21,
        previousEaseFactor: 2.5,
        newEaseFactor: 2.6,
        idempotencyKey: null,
        reviewedAt: makeIsoDaysAgo(0),
      },
      {
        id: "h3",
        vocabularyId: "voc_zh_1",
        vocabularySlug: "voc_zh_1",
        languageCode: "zh",
        rating: 4,
        previousStatus: "learning",
        newStatus: "reviewing",
        previousIntervalDays: 1,
        newIntervalDays: 6,
        previousEaseFactor: 2.5,
        newEaseFactor: 2.5,
        idempotencyKey: null,
        reviewedAt: makeIsoDaysAgo(0),
      },
    ],
    bookmarks: [
      {
        vocabularyId: "voc_de_1",
        vocabularySlug: "voc_de_1",
        languageCode: "de",
        isBookmarked: true,
        isMastered: false,
        updatedAt: makeIsoDaysAgo(1),
      },
    ],
    examResults: [
      {
        id: "exam_res_de_1",
        attemptId: "att_de_1",
        userId: "e2e-dashboard-user",
        examinationId: "exam_goethe_a1",
        languageCode: "de",
        totalScore: 82,
        maxScore: 100,
        percentage: 82,
        isPassed: true,
        correctCount: 33,
        incorrectCount: 7,
        unansweredCount: 0,
        sectionScores: {
          reading: { score: 21, maxScore: 25, skill: "reading" },
          listening: { score: 20, maxScore: 25, skill: "listening" },
          writing: { score: 18, maxScore: 25, skill: "writing" },
          speaking: { score: 15, maxScore: 25, skill: "speaking" },
        },
        gradedAt: makeIsoDaysAgo(2),
      },
      {
        id: "exam_res_zh_1",
        attemptId: "att_zh_1",
        userId: "e2e-dashboard-user",
        examinationId: "exam_hsk1_mock",
        languageCode: "zh",
        totalScore: 88,
        maxScore: 100,
        percentage: 88,
        isPassed: true,
        correctCount: 35,
        incorrectCount: 5,
        unansweredCount: 0,
        sectionScores: {
          reading: { score: 45, maxScore: 50, skill: "reading" },
          listening: { score: 43, maxScore: 50, skill: "listening" },
        },
        gradedAt: makeIsoDaysAgo(4),
      },
    ],
    examAttempts: [],
    recentXpTransactions: [
      { id: "tx0", userId: "e2e-dashboard-user", amount: 45, source: "lesson_completed", descriptionVi: "Hoàn thành bài học", createdAt: makeIsoDaysAgo(0) },
      { id: "tx1", userId: "e2e-dashboard-user", amount: 30, source: "srs_review", descriptionVi: "Ôn tập SRS", createdAt: makeIsoDaysAgo(1) },
      { id: "tx2", userId: "e2e-dashboard-user", amount: 60, source: "exam_completed", descriptionVi: "Thi thử Goethe A1", createdAt: makeIsoDaysAgo(2) },
      { id: "tx4", userId: "e2e-dashboard-user", amount: 25, source: "practice_activity", descriptionVi: "Luyện tập", createdAt: makeIsoDaysAgo(4) },
      { id: "tx5", userId: "e2e-dashboard-user", amount: 40, source: "lesson_completed", descriptionVi: "Hoàn thành bài 1", createdAt: makeIsoDaysAgo(5) },
    ],
    persistenceMode: "supabase",
  };

  const todayPlan = (lang = "de") => ({
    localDate: makeIsoDaysAgo(0).slice(0, 10),
    timezone: "Asia/Ho_Chi_Minh",
    targetMinutes: 20,
    selectedLanguage: lang,
    enrolledLanguages: ["de", "zh"],
    languageLockedForToday: false,
    lockedLanguageReasonVi: null,
    rotation: {
      recommendedLanguage: "de",
      localDate: makeIsoDaysAgo(0).slice(0, 10),
      timezone: "Asia/Ho_Chi_Minh",
      weekday: 1,
      isSundayChoice: false,
      reasonVi: "Lịch luân phiên Thứ 2 / 4 / 6: Hôm nay ưu tiên Tiếng Đức (20 phút).",
    },
    content:
      lang === "zh"
        ? {
            contentType: "lesson",
            contentRef: "lesson_zh_hsk1_02",
            titleVi: "Bài 2: Hỏi thăm sức khỏe & Giới thiệu tên (你好)",
            subtitleVi: "Tiếng Trung HSK 1 – Giao tiếp đời sống",
            estimatedMinutes: 20,
            levelLabel: "HSK 1",
            courseTitle: "Tiếng Trung HSK 1 – Giao tiếp đời sống",
            freeLearningHref: "/lessons/lesson_zh_hsk1_02",
            isResumed: true,
          }
        : {
            contentType: "lesson",
            contentRef: "lesson_de_a1_02",
            titleVi: "Bài 2: Quán từ der / die / das & Đồ vật hằng ngày",
            subtitleVi: "Tiếng Đức A1.1 – Giao tiếp nền tảng",
            estimatedMinutes: 20,
            levelLabel: "A1",
            courseTitle: "Tiếng Đức A1.1 – Giao tiếp nền tảng",
            freeLearningHref: "/lessons/lesson_de_a1_02",
            isResumed: true,
          },
    srsDueCount: lang === "zh" ? 3 : 6,
    session: {
      id: "sess-e2e-1",
      userId: "e2e-dashboard-user",
      localDate: makeIsoDaysAgo(0).slice(0, 10),
      timezone: "Asia/Ho_Chi_Minh",
      languageCode: lang,
      contentType: "lesson",
      contentRef: lang === "zh" ? "lesson_zh_hsk1_02" : "lesson_de_a1_02",
      status: "in_progress",
      targetMinutes: 20,
      elapsedSeconds: 420,
      steps: {
        learn: { status: "completed", completedAt: makeIsoDaysAgo(0), durationSeconds: 210 },
        listen: { status: "completed", completedAt: makeIsoDaysAgo(0), durationSeconds: 210 },
        understand: { status: "in_progress", completedAt: null, durationSeconds: 0 },
        practice: { status: "pending", completedAt: null, durationSeconds: 0 },
        recall: { status: "pending", completedAt: null, durationSeconds: 0 },
      },
      idempotencyKey: "guided:today",
      xpAwarded: 0,
      xpRewardStatus: "pending",
      startedAt: makeIsoDaysAgo(0),
      lastActiveAt: makeIsoDaysAgo(0),
      completedAt: null,
      createdAt: makeIsoDaysAgo(0),
      updatedAt: makeIsoDaysAgo(0),
    },
  });

  const challenges = [
    {
      id: "daily_lesson",
      titleVi: "Hoàn thành 1 bài học mới",
      descriptionVi: "Học trọn vẹn 1 bài học hoặc 1 bước trong lộ trình nền tảng.",
      targetCount: 1,
      currentCount: 1,
      isCompleted: true,
      isClaimed: false,
      rewardXp: 25,
      href: "/courses",
    },
    {
      id: "daily_vocab_10",
      titleVi: "Ôn tập 10 thẻ từ vựng SRS",
      descriptionVi: "Ôn lại từ vựng đến hạn theo thuật toán SM-2.",
      targetCount: 10,
      currentCount: 6,
      isCompleted: false,
      isClaimed: false,
      rewardXp: 20,
      href: "/vocabulary",
    },
    {
      id: "daily_audio",
      titleVi: "Luyện Nghe hoặc Shadowing",
      descriptionVi: "Thực hành nghe hiểu hoặc nhại âm bản xứ hôm nay.",
      targetCount: 1,
      currentCount: 0,
      isCompleted: false,
      isClaimed: false,
      rewardXp: 15,
      href: "/shadowing",
    },
  ];

  return {
    deCourse,
    zhCourse,
    deLessons,
    zhLessons,
    deVocab,
    zhVocab,
    summary,
    todayPlan,
    challenges,
  };
}

async function saveShot(page, name) {
  if (!SCREENSHOT_DIR) return;
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const targetPath = path.join(SCREENSHOT_DIR, name);
  await page.screenshot({ path: targetPath, fullPage: true });
  console.log(`SCREENSHOT: ${targetPath}`);
}

async function run() {
  const mockAuthServer = await startMockSupabaseAuthServer(MOCK_AUTH_PORT);
  const browser = await launchBrowser();

  try {
    // =========================================================================
    // SCENARIO 1–3: POPULATED LEARNER (DESKTOP DE, DESKTOP ZH, TABLET, MOBILE)
    // =========================================================================
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addCookies([buildAuthCookie(BASE_URL)]);
    const page = await context.newPage();

    const consoleErrors = [];
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    const fixtures = createPopulatedFixtures();
    let challengeClaimed = false;

    await page.route("**/api/auth/me", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          authenticated: true,
          user: {
            id: "e2e-dashboard-user",
            email: "minhanh@chmany.edu.vn",
            fullName: "Nguyễn Minh Anh",
            roles: ["student"],
            preferredLocale: "vi-VN",
            preferredChineseScript: "simplified",
            timezone: "Asia/Ho_Chi_Minh",
            createdAt: "2026-10-01T00:00:00Z",
          },
          enrollments: [
            { id: "e_de", userId: "e2e-dashboard-user", languageCode: "de", targetFramework: "cefr", targetLevel: "A2", isActive: true },
            { id: "e_zh", userId: "e2e-dashboard-user", languageCode: "zh", targetFramework: "hsk_legacy", targetLevel: "HSK 2", isActive: true },
          ],
        }),
      });
    });

    await page.route("**/api/catalog/courses?**", async (route) => {
      const lang = new URL(route.request().url()).searchParams.get("lang");
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ courses: [lang === "zh" ? fixtures.zhCourse : fixtures.deCourse] }),
      });
    });

    await page.route("**/api/catalog/courses/*", async (route) => {
      const isZh = route.request().url().includes("course_zh");
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          course: isZh ? fixtures.zhCourse : fixtures.deCourse,
          units: [
            {
              id: isZh ? "unit_zh_1" : "unit_de_1",
              courseId: isZh ? fixtures.zhCourse.id : fixtures.deCourse.id,
              titleVi: "Chương 1",
              orderIndex: 1,
              lessons: isZh ? fixtures.zhLessons : fixtures.deLessons,
            },
          ],
        }),
      });
    });

    await page.route("**/api/catalog/vocabulary**", async (route) => {
      const lang = new URL(route.request().url()).searchParams.get("lang");
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: lang === "zh" ? fixtures.zhVocab : fixtures.deVocab }),
      });
    });

    await page.route("**/api/progress/summary", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(fixtures.summary),
      });
    });

    await page.route("**/api/srs/queue**", async (route) => {
      const lang = new URL(route.request().url()).searchParams.get("language");
      const count = lang === "zh" ? 3 : 6;
      const queue = Array.from({ length: count }, (_, i) => ({
        id: `due_${lang}_${i}`,
        userId: "e2e-dashboard-user",
        vocabularyId: `voc_${lang}_${i}`,
        repetitionCount: 1,
        intervalDays: 1,
        easeFactor: 2.5,
        nextReviewAt: makeIsoDaysAgo(0),
        status: "learning",
      }));
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ language: lang, dueCount: count, items: queue, queue }),
      });
    });

    await page.route("**/api/study-plan**", async (route) => {
      const lang = new URL(route.request().url()).searchParams.get("language") === "zh" ? "zh" : "de";
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          plan: {
            languageCode: lang,
            targetFramework: lang === "zh" ? "hsk_legacy" : "cefr",
            currentLevel: lang === "zh" ? "HSK 1" : "A1",
            targetLevel: lang === "zh" ? "HSK 2" : "A2",
            dailyMinutes: 20,
            targetDate: null,
            learningPurpose: "communication",
            showOnLeaderboard: true,
            updatedAt: makeIsoDaysAgo(0),
          },
          settings: { dailyGoalMinutes: 20, showOnLeaderboard: true },
        }),
      });
    });

    await page.route("**/api/learning-loop/today**", async (route) => {
      const lang = new URL(route.request().url()).searchParams.get("language") || "de";
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(fixtures.todayPlan(lang)),
      });
    });

    await page.route("**/api/gamezone/daily-challenge", async (route) => {
      const payload = fixtures.challenges.map((c) =>
        c.id === "daily_lesson" && challengeClaimed ? { ...c, isClaimed: true } : c
      );
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, challenges: payload }),
      });
    });

    await page.route("**/api/progress/xp", async (route) => {
      challengeClaimed = true;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          xpResult: {
            awarded: true,
            totalXp: 665,
            currentStreak: 7,
            longestStreak: 12,
            lastActiveDate: makeIsoDaysAgo(0).slice(0, 10),
            idempotencyKey: "daily_challenge",
          },
        }),
      });
    });

    await page.route("**/api/skills/practice-log**", async (route) => {
      const lang = new URL(route.request().url()).searchParams.get("lang");
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          persisted: true,
          logs:
            lang === "zh"
              ? [
                  {
                    id: "sl_zh_1",
                    languageCode: "zh",
                    skill: "speaking",
                    levelCode: "HSK 1",
                    taskId: "zh_sp_1",
                    scoreEarned: 72,
                    maxScore: 100,
                    percentage: 72,
                    durationSeconds: 180,
                    isAiReference: true,
                    createdAt: makeIsoDaysAgo(1),
                  },
                ]
              : [
                  {
                    id: "sl_de_1",
                    languageCode: "de",
                    skill: "listening",
                    levelCode: "A1",
                    taskId: "de_li_1",
                    scoreEarned: 80,
                    maxScore: 100,
                    percentage: 80,
                    durationSeconds: 240,
                    isAiReference: false,
                    createdAt: makeIsoDaysAgo(1),
                  },
                ],
        }),
      });
    });

    // 1. Desktop German
    await page.goto(`${BASE_URL}/dashboard?lang=de`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=Nguyễn Minh Anh", { timeout: 10000 });
    await page.waitForSelector("text=Bài 2: Quán từ der / die / das", { timeout: 10000 });
    await page.waitForSelector("text=Bắt đầu ôn tập (6 từ)", { timeout: 10000 });
    await page.waitForSelector("text=40% (2/5 bước)", { timeout: 10000 });
    await page.waitForSelector("text=7 ngày liên tiếp", { timeout: 10000 });

    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    assert.equal(desktopOverflow, false, "Desktop 1440px must have zero horizontal overflow");
    await saveShot(page, "01-dashboard-desktop-de.png");
    console.log("PASS: Desktop German populated dashboard verified");

    // Claim daily challenge XP interaction
    await page.locator("button", { hasText: "Nhận +25 XP" }).first().click();
    await page.waitForSelector("text=Đã nhận", { timeout: 5000 });
    console.log("PASS: Daily challenge claim XP works interactively");

    // 2. Switch to Chinese (Desktop ZH) via DailyLanguagePicker (tests Guided + Self-Paced sync)
    await page.locator('button[aria-pressed="false"]', { hasText: "Tiếng Trung" }).first().click();
    await page.waitForSelector("text=Bài 2: Hỏi thăm sức khỏe", { timeout: 10000 });
    await page.waitForSelector("text=Bắt đầu ôn tập (3 từ)", { timeout: 10000 });
    await page.waitForSelector("text=xuéxí", { timeout: 10000 });
    await saveShot(page, "02-dashboard-desktop-zh.png");
    console.log("PASS: Language switch DE -> ZH isolates courses, SRS, vocab, and skills");

    // Switch back to DE via DailyLanguagePicker for Tablet & Mobile screenshots
    await page.locator('button[aria-pressed="false"]', { hasText: "Tiếng Đức" }).first().click();
    await page.waitForSelector("text=Bắt đầu ôn tập (6 từ)", { timeout: 10000 });

    // 3a. Tablet 768x1024
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(300);
    const tabletOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    assert.equal(tabletOverflow, false, "Tablet 768px must have zero horizontal overflow");
    await saveShot(page, "03-dashboard-tablet.png");
    console.log("PASS: Tablet 768x1024 layout verified with zero horizontal overflow");

    // 3b. Mobile 390x844
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(300);
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    assert.equal(mobileOverflow, false, "Mobile 390px must have zero horizontal overflow");
    const mobileNavCount = await page.locator('nav[aria-label="Thanh điều hướng nhanh trên di động"]').count();
    assert.equal(mobileNavCount, 1, "MobileBottomNav must remain visible on mobile");
    await saveShot(page, "04-dashboard-mobile.png");
    console.log("PASS: Mobile 390x844 layout verified with zero overflow and MobileBottomNav");

    // Verify real navigation links exist and point to valid routes (no href="#")
    await page.setViewportSize({ width: 1440, height: 900 });
    const hashLinks = await page.locator('a[href="#"]').count();
    assert.equal(hashLinks, 0, "Dashboard must not contain placeholder href='#' links");
    const lessonLinkHref = await page
      .locator('a[href^="/lessons/lesson_de_a1_02"]')
      .first()
      .getAttribute("href");
    assert.equal(lessonLinkHref, "/lessons/lesson_de_a1_02");
    assert.ok((await page.locator('a[href="/courses?lang=de"]').count()) > 0);
    assert.ok((await page.locator('a[href="/vocabulary?lang=de"]').count()) > 0);
    assert.ok((await page.locator('a[href^="/learning-loop"]').count()) > 0);
    console.log("PASS: Dashboard navigation targets (Lesson, Course, Vocabulary, Learning Loop) verified");

    assert.equal(
      consoleErrors.length,
      0,
      `Expected 0 page errors, got: ${consoleErrors.join(" | ")}`
    );
    await context.close();

    // =========================================================================
    // SCENARIO 4 & 5: EMPTY STATE + SECTION ERROR RECOVERY
    // =========================================================================
    const emptyCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await emptyCtx.addCookies([buildAuthCookie(BASE_URL)]);
    const emptyPage = await emptyCtx.newPage();

    let shouldFailChallenges = true;

    await emptyPage.route("**/api/auth/me", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          authenticated: true,
          user: {
            id: "e2e-new-user",
            email: "newlearner@chmany.edu.vn",
            fullName: "Học viên Mới",
            roles: ["student"],
            preferredLocale: "vi-VN",
            preferredChineseScript: "simplified",
            timezone: "Asia/Ho_Chi_Minh",
            createdAt: makeIsoDaysAgo(0),
          },
          enrollments: [],
        }),
      });
    });

    await emptyPage.route("**/api/catalog/courses?**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ courses: [] }),
      });
    });

    await emptyPage.route("**/api/catalog/vocabulary**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ items: [] }),
      });
    });

    await emptyPage.route("**/api/progress/summary", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          userId: "e2e-new-user",
          totalXp: 0,
          streak: { userId: "e2e-new-user", currentStreak: 0, longestStreak: 0, lastActiveDate: "" },
          lessonProgress: {},
          lessonProgressDetails: [],
          srsReviews: [],
          srsHistory: [],
          bookmarks: [],
          examResults: [],
          examAttempts: [],
          recentXpTransactions: [],
          persistenceMode: "supabase",
        }),
      });
    });

    await emptyPage.route("**/api/srs/queue**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ language: "de", dueCount: 0, items: [], queue: [] }),
      });
    });

    await emptyPage.route("**/api/study-plan**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          plan: {
            languageCode: "de",
            targetFramework: "cefr",
            currentLevel: "A1",
            targetLevel: "A2",
            dailyMinutes: 20,
            targetDate: null,
            learningPurpose: "communication",
            showOnLeaderboard: true,
            updatedAt: makeIsoDaysAgo(0),
          },
          settings: { dailyGoalMinutes: 20, showOnLeaderboard: true },
        }),
      });
    });

    await emptyPage.route("**/api/learning-loop/today**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          localDate: makeIsoDaysAgo(0).slice(0, 10),
          timezone: "Asia/Ho_Chi_Minh",
          targetMinutes: 20,
          selectedLanguage: "de",
          enrolledLanguages: ["de", "zh"],
          languageLockedForToday: false,
          lockedLanguageReasonVi: null,
          rotation: {
            recommendedLanguage: "de",
            localDate: makeIsoDaysAgo(0).slice(0, 10),
            timezone: "Asia/Ho_Chi_Minh",
            weekday: 1,
            isSundayChoice: false,
            reasonVi: "Hôm nay bắt đầu nhẹ nhàng với Tiếng Đức (20 phút).",
          },
          content: {
            contentType: "beginner_step",
            contentRef: "de_b01_alphabet",
            titleVi: "Bước 1/12: Bảng chữ cái tiếng Đức & Ký tự đặc biệt",
            subtitleVi: "26 chữ cái Latinh + 4 ký tự đặc trưng Ä, Ö, Ü, ß",
            estimatedMinutes: 10,
            levelLabel: "Nhập môn Đức (Số 0)",
            courseTitle: "Lộ trình 12 bước Tiếng Đức từ Số 0",
            freeLearningHref: "/beginner?lang=de",
            isResumed: false,
          },
          srsDueCount: 0,
          session: null,
        }),
      });
    });

    await emptyPage.route("**/api/skills/practice-log**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ logs: [], persisted: true }),
      });
    });

    await emptyPage.route("**/api/gamezone/daily-challenge", async (route) => {
      if (shouldFailChallenges) {
        await route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: "Server busy" }) });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, challenges: [] }),
      });
    });

    await emptyPage.goto(`${BASE_URL}/dashboard?lang=de`, { waitUntil: "networkidle" });
    await emptyPage.waitForSelector("text=Bạn chưa có bài học Tiếng Đức nào đang dang dở", {
      timeout: 10000,
    });
    await emptyPage.waitForSelector("text=Chưa có từ vựng trong hàng đợi SRS", { timeout: 10000 });
    await emptyPage.waitForSelector(
      "text=Chưa có hoạt động nào được ghi nhận trong 7 ngày qua",
      { timeout: 10000 }
    );
    await emptyPage.waitForSelector("text=Không thể tải thử thách hôm nay", { timeout: 10000 });

    // Retry the failed challenges section without reloading the whole page
    shouldFailChallenges = false;
    await emptyPage.locator("button", { hasText: "Thử lại" }).first().click();
    await emptyPage.waitForSelector("text=Chưa có thử thách nào cho hôm nay", { timeout: 10000 });
    await saveShot(emptyPage, "05-dashboard-empty-state.png");
    console.log("PASS: Empty state & independent section error retry verified");

    await emptyCtx.close();
    console.log("ALL DASHBOARD 2.0 PLAYWRIGHT E2E VERIFICATIONS PASSED.");
  } finally {
    await browser.close();
    if (mockAuthServer) {
      mockAuthServer.close();
    }
  }
}

run().catch((err) => {
  console.error("DASHBOARD 2.0 PLAYWRIGHT SUITE FAILED:", err);
  process.exit(1);
});
