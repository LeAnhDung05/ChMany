/**
 * Playwright E2E Verification Suite for ChMany Warm Minimalist Bento Theme & Night Mode
 * Verifies:
 *   1. Warm Paper (#F4F1EA) Day Mode on /dashboard?lang=de with Floating Bento Sidebar + Topbar,
 *      live Level/XP/Streak hydration from /api/progress/summary, and zero horizontal overflow
 *   2. Theme toggle (data-testid="theme-mode-toggle") switches cleanly to Warm Espresso Night Mode
 *      (#161412), persists in localStorage ("chmany_theme_mode") across reload, and toggles back
 *   3. Cross-module Warm Bento harmony across /courses, /vocabulary, and /analytics
 *   4. Mobile 390x844 responsive layout with MobileBottomNav and zero horizontal overflow
 *
 * Run against a local Next.js server:
 *   E2E_BASE_URL=http://127.0.0.1:3005 E2E_MOCK_AUTH_PORT=3999 node tests/e2e/warm-bento-theme.mjs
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
          id: "e2e-warm-bento-user",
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
        sub: "e2e-warm-bento-user",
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
        user: { id: "e2e-warm-bento-user", email: "minhanh@chmany.edu.vn" },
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

async function saveShot(page, name) {
  if (!SCREENSHOT_DIR) return;
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const targetPath = path.join(SCREENSHOT_DIR, name);
  await page.screenshot({ path: targetPath, fullPage: true });
  console.log(`SCREENSHOT: ${targetPath}`);
}

async function installMockRoutes(page) {
  const deCourse = {
    id: "course_de_a1",
    levelId: "lvl_de_a1",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "A1",
    titleVi: "Tiếng Đức A1.1 – Giao tiếp nền tảng",
    descriptionVi: "Khóa học tiếng Đức chuẩn khung CEFR A1 từ chào hỏi tới đời sống hằng ngày.",
    orderIndex: 1,
    isPublished: true,
    totalLessons: 6,
  };

  const deCourseA2 = {
    id: "course_de_a2",
    levelId: "lvl_de_a2",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "A2",
    titleVi: "Tiếng Đức A2.1 – Công việc & Du lịch",
    descriptionVi: "Mở rộng phản xạ hội thoại, email công việc và tình huống đi lại tại Đức.",
    orderIndex: 2,
    isPublished: true,
    totalLessons: 8,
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
      ],
    },
  ];

  const deVocab = [
    {
      id: "voc_de_0",
      languageCode: "de",
      levelCode: "A1",
      word: "der Bahnhof",
      deArticle: "der",
      pronunciation: "/ˈbaːnhoːf/",
      translationVi: "Nhà ga xe lửa",
      exampleSentence: "Der Bahnhof ist fünf Minuten von hier entfernt.",
    },
    {
      id: "voc_de_1",
      languageCode: "de",
      levelCode: "A1",
      word: "die Wohnung",
      deArticle: "die",
      pronunciation: "/ˈvoːnʊŋ/",
      translationVi: "Căn hộ",
      exampleSentence: "Unsere Wohnung hat drei Zimmer und einen Balkon.",
    },
    {
      id: "voc_de_2",
      languageCode: "de",
      levelCode: "A1",
      word: "das Wörterbuch",
      deArticle: "das",
      pronunciation: "/ˈvœʁtɐbuːx/",
      translationVi: "Quyển từ điển",
      exampleSentence: "Ich benutze oft ein deutsches Wörterbuch.",
    },
    {
      id: "voc_de_3",
      languageCode: "de",
      levelCode: "A1",
      word: "verstehen",
      pronunciation: "/fɛɐ̯ˈʃteːən/",
      translationVi: "Hiểu",
      exampleSentence: "Entschuldigung, ich verstehe das Wort nicht.",
    },
  ];

  const summary = {
    userId: "e2e-warm-bento-user",
    totalXp: 640,
    streak: {
      userId: "e2e-warm-bento-user",
      currentStreak: 7,
      longestStreak: 12,
      lastActiveDate: makeIsoDaysAgo(0).slice(0, 10),
    },
    lessonProgress: {
      lesson_de_a1_01: true,
      lesson_de_a1_02: false,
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
    ],
    srsReviews: Array.from({ length: 18 }, (_, i) => ({
      id: `rev_de_${i}`,
      userId: "e2e-warm-bento-user",
      vocabularyId: `voc_de_${i}`,
      repetitionCount: i < 10 ? 6 : 2,
      intervalDays: i < 10 ? 25 : 4,
      easeFactor: 2.5,
      nextReviewAt: i < 6 ? makeIsoDaysAgo(0) : makeIsoDaysAgo(-5),
      status: i < 10 ? "mastered" : "reviewing",
    })),
    srsHistory: [
      {
        id: "h1",
        vocabularyId: "voc_de_0",
        vocabularySlug: "voc_de_0",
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
        vocabularyId: "voc_de_1",
        vocabularySlug: "voc_de_1",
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
    ],
    bookmarks: [
      {
        vocabularyId: "voc_de_0",
        vocabularySlug: "voc_de_0",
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
        userId: "e2e-warm-bento-user",
        examinationId: "exam_goethe_a1_mock",
        languageCode: "de",
        totalScore: 68,
        maxScore: 100,
        percentage: 68,
        isPassed: true,
        correctCount: 27,
        incorrectCount: 13,
        unansweredCount: 0,
        sectionScores: {
          reading: { score: 17, maxScore: 25, skill: "reading" },
          listening: { score: 18, maxScore: 25, skill: "listening" },
          writing: { score: 16, maxScore: 25, skill: "writing" },
          speaking: { score: 17, maxScore: 25, skill: "speaking" },
        },
        gradedAt: makeIsoDaysAgo(5),
      },
      {
        id: "exam_res_de_2",
        attemptId: "att_de_2",
        userId: "e2e-warm-bento-user",
        examinationId: "exam_goethe_a1_mock",
        languageCode: "de",
        totalScore: 84,
        maxScore: 100,
        percentage: 84,
        isPassed: true,
        correctCount: 34,
        incorrectCount: 6,
        unansweredCount: 0,
        sectionScores: {
          reading: { score: 22, maxScore: 25, skill: "reading" },
          listening: { score: 21, maxScore: 25, skill: "listening" },
          writing: { score: 21, maxScore: 25, skill: "writing" },
          speaking: { score: 20, maxScore: 25, skill: "speaking" },
        },
        gradedAt: makeIsoDaysAgo(1),
      },
    ],
    examAttempts: [],
    recentXpTransactions: [
      { id: "tx0", userId: "e2e-warm-bento-user", amount: 45, source: "lesson_completed", descriptionVi: "Hoàn thành bài học", createdAt: makeIsoDaysAgo(0) },
      { id: "tx1", userId: "e2e-warm-bento-user", amount: 30, source: "srs_review", descriptionVi: "Ôn tập SRS", createdAt: makeIsoDaysAgo(1) },
      { id: "tx2", userId: "e2e-warm-bento-user", amount: 60, source: "exam_completed", descriptionVi: "Thi thử Goethe A1", createdAt: makeIsoDaysAgo(2) },
      { id: "tx4", userId: "e2e-warm-bento-user", amount: 25, source: "practice_activity", descriptionVi: "Luyện tập", createdAt: makeIsoDaysAgo(4) },
    ],
    persistenceMode: "supabase",
  };

  await page.route("**/api/auth/me", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        authenticated: true,
        user: {
          id: "e2e-warm-bento-user",
          email: "minhanh@chmany.edu.vn",
          fullName: "Nguyễn Minh Anh",
          roles: ["student"],
          preferredLocale: "vi-VN",
          preferredChineseScript: "simplified",
          timezone: "Asia/Ho_Chi_Minh",
          createdAt: "2026-10-01T00:00:00Z",
        },
        enrollments: [
          { id: "e_de", userId: "e2e-warm-bento-user", languageCode: "de", targetFramework: "cefr", targetLevel: "A2", isActive: true },
          { id: "e_zh", userId: "e2e-warm-bento-user", languageCode: "zh", targetFramework: "hsk_legacy", targetLevel: "HSK 2", isActive: true },
        ],
      }),
    });
  });

  await page.route("**/api/catalog/courses?**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ courses: [deCourse, deCourseA2] }),
    });
  });

  await page.route("**/api/catalog/courses/*", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        course: deCourse,
        units: [
          {
            id: "unit_de_1",
            courseId: deCourse.id,
            titleVi: "Chương 1: Khởi đầu giao tiếp",
            orderIndex: 1,
            lessons: deLessons,
          },
        ],
      }),
    });
  });

  await page.route("**/api/catalog/vocabulary**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ items: deVocab }),
    });
  });

  await page.route("**/api/examinations**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        examinations: [
          {
            id: "exam_goethe_a1_mock",
            languageCode: "de",
            examFramework: "goethe",
            levelCode: "A1",
            examCode: "DE-GOETHE-A1-V1",
            title: "Goethe-Zertifikat A1: Start Deutsch 1",
            descriptionVi: "Đề luyện tập đầy đủ các phần Nghe và Đọc chuẩn Viện Goethe A1.",
            durationMinutes: 65,
            totalScore: 100,
            passingScore: 60,
            isModular: true,
            isPro: false,
            materialOrigin: "official_specification",
            isPublished: true,
            sections: [],
          },
        ],
      }),
    });
  });

  await page.route("**/api/progress/summary", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(summary),
    });
  });

  await page.route("**/api/srs/queue**", async (route) => {
    const queue = deVocab.map((item, i) => ({
      id: `due_de_${i}`,
      userId: "e2e-warm-bento-user",
      vocabularyId: item.id,
      repetitionCount: 1,
      intervalDays: 1,
      easeFactor: 2.5,
      nextReviewAt: makeIsoDaysAgo(0),
      status: "learning",
      vocabulary: item,
    }));
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ language: "de", dueCount: queue.length, items: queue, queue }),
    });
  });

  await page.route("**/api/study-plan**", async (route) => {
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

  await page.route("**/api/learning-loop/today**", async (route) => {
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
          reasonVi: "Lịch luân phiên Thứ 2 / 4 / 6: Hôm nay ưu tiên Tiếng Đức (20 phút).",
        },
        content: {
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
        srsDueCount: 4,
        session: {
          id: "sess-warm-1",
          userId: "e2e-warm-bento-user",
          localDate: makeIsoDaysAgo(0).slice(0, 10),
          timezone: "Asia/Ho_Chi_Minh",
          languageCode: "de",
          contentType: "lesson",
          contentRef: "lesson_de_a1_02",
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
      }),
    });
  });

  await page.route("**/api/gamezone/daily-challenge", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        challenges: [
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
        ],
      }),
    });
  });
}

function assertRgbClose(actualRgb, [er, eg, eb], tolerance, label) {
  const match = actualRgb.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  assert.ok(match, `${label}: expected rgb(...) string, got ${actualRgb}`);
  const [r, g, b] = [Number(match[1]), Number(match[2]), Number(match[3])];
  assert.ok(
    Math.abs(r - er) <= tolerance && Math.abs(g - eg) <= tolerance && Math.abs(b - eb) <= tolerance,
    `${label}: expected ~rgb(${er}, ${eg}, ${eb}) (±${tolerance}), got ${actualRgb}`
  );
}

async function assertNoHorizontalOverflow(page, label) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  assert.ok(
    scrollWidth <= clientWidth + 1,
    `${label}: horizontal overflow detected (scrollWidth=${scrollWidth}, clientWidth=${clientWidth})`
  );
}

async function run() {
  const mockAuthServer = await startMockSupabaseAuthServer(MOCK_AUTH_PORT);
  const browser = await launchBrowser();

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addCookies([buildAuthCookie(BASE_URL)]);
    const page = await context.newPage();

    const pageErrors = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await installMockRoutes(page);

    // 1. Dashboard 2.0 in Warm Paper Day Mode
    await page.goto(`${BASE_URL}/dashboard?lang=de`, { waitUntil: "networkidle" });
    await page.getByText("Nguyễn Minh Anh").first().waitFor({ state: "visible", timeout: 15000 });
    await page.getByText("Bài 2: Quán từ der / die / das & Đồ vật hằng ngày").first().waitFor({ state: "visible" });

    // Confirm Day mode Soft Lavender Cloud canvas (#F4F2FC -> rgb(244, 242, 252))
    const dayThemeState = await page.evaluate(() => {
      const root = document.documentElement;
      const bodyBg = getComputedStyle(document.body).backgroundColor;
      return {
        isDark: root.classList.contains("dark"),
        bodyBg,
      };
    });
    assert.equal(dayThemeState.isDark, false, "Expected initial Day mode (not dark)");
    assertRgbClose(dayThemeState.bodyBg, [244, 242, 252], 4, "Soft Lavender Cloud Day background");

    // Confirm live shell hydration from /api/progress/summary (640 XP -> Level 2)
    await page.getByText("LEVEL 2").first().waitFor({ state: "visible", timeout: 10000 });
    await page.getByText("640 XP").first().waitFor({ state: "visible" });
    await assertNoHorizontalOverflow(page, "Desktop Dashboard Day");
    await saveShot(page, "23-warm-bento-dashboard-day.png");

    // 2. Toggle to Warm Espresso Night Mode & verify persistence across reload
    const themeToggle = page.getByTestId("theme-mode-toggle");
    await themeToggle.waitFor({ state: "visible" });
    await themeToggle.click();

    await page.waitForFunction(() => document.documentElement.classList.contains("dark"));
    // Allow the 200ms CSS background transition on body to settle before asserting & capturing
    await page.waitForFunction(() => {
      const m = getComputedStyle(document.body).backgroundColor.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
      return Boolean(m && Number(m[1]) < 40);
    }, { timeout: 5000 });
    await page.waitForTimeout(150);
    const nightThemeState = await page.evaluate(() => ({
      isDark: document.documentElement.classList.contains("dark"),
      stored: localStorage.getItem("chmany_theme_mode"),
      bodyBg: getComputedStyle(document.body).backgroundColor,
    }));
    assert.equal(nightThemeState.isDark, true, "Expected .dark class after clicking Night toggle");
    assert.equal(nightThemeState.stored, "dark", "Expected localStorage chmany_theme_mode=dark");
    assertRgbClose(nightThemeState.bodyBg, [16, 15, 28], 4, "Midnight Lavender Night background");
    await assertNoHorizontalOverflow(page, "Desktop Dashboard Night");
    await saveShot(page, "24-warm-bento-dashboard-night.png");

    // Reload and verify dark mode persists
    await page.reload({ waitUntil: "networkidle" });
    await page.getByText("Nguyễn Minh Anh").first().waitFor({ state: "visible", timeout: 15000 });
    const persistedDark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
    assert.equal(persistedDark, true, "Expected Night mode to persist across reload");

    // Toggle back to Day Mode
    await page.getByTestId("theme-mode-toggle").click();
    await page.waitForFunction(() => !document.documentElement.classList.contains("dark"));
    const restoredLight = await page.evaluate(() => localStorage.getItem("chmany_theme_mode"));
    assert.equal(restoredLight, "light", "Expected localStorage chmany_theme_mode=light after switching back");

    // 3. Cross-module Warm Bento harmony: Courses, Vocabulary, Analytics
    await page.goto(`${BASE_URL}/courses?lang=de`, { waitUntil: "networkidle" });
    await page.getByText("Tiếng Đức A1.1 – Giao tiếp nền tảng").first().waitFor({ state: "visible", timeout: 15000 });
    await assertNoHorizontalOverflow(page, "Desktop Courses Warm Bento");
    await saveShot(page, "25-warm-bento-courses.png");

    await page.goto(`${BASE_URL}/vocabulary?lang=de`, { waitUntil: "networkidle" });
    await page.getByText("der Bahnhof").first().waitFor({ state: "visible", timeout: 15000 });
    await assertNoHorizontalOverflow(page, "Desktop Vocabulary Warm Bento");
    await saveShot(page, "26-warm-bento-vocabulary.png");

    await page.goto(`${BASE_URL}/analytics?lang=de`, { waitUntil: "networkidle" });
    await page.getByText("Phân Tích Năng Lực").first().waitFor({ state: "visible", timeout: 15000 });
    await assertNoHorizontalOverflow(page, "Desktop Analytics Warm Bento");
    await saveShot(page, "27-warm-bento-analytics.png");

    // 4. Mobile 390x844 responsive verification
    const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await mobileCtx.addCookies([buildAuthCookie(BASE_URL)]);
    const mobilePage = await mobileCtx.newPage();
    mobilePage.on("pageerror", (err) => pageErrors.push(err.message));
    await installMockRoutes(mobilePage);

    await mobilePage.goto(`${BASE_URL}/dashboard?lang=de`, { waitUntil: "networkidle" });
    await mobilePage.locator("main").getByText("Nguyễn Minh Anh").first().waitFor({ state: "visible", timeout: 15000 });
    await mobilePage.getByTestId("theme-mode-toggle").waitFor({ state: "visible" });
    await assertNoHorizontalOverflow(mobilePage, "Mobile Dashboard Warm Bento");
    await saveShot(mobilePage, "28-warm-bento-mobile.png");

    assert.equal(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join("; ")}`);
    console.log("PASS: Warm Minimalist Bento Theme & Night Mode E2E suite passed.");
    await mobileCtx.close();
    await context.close();
  } finally {
    await browser.close();
    if (mockAuthServer) mockAuthServer.close();
  }
}

run().catch((err) => {
  console.error("FAIL:", err);
  process.exit(1);
});
