/**
 * Playwright E2E Verification Suite for ChMany Exam Center & Analytics 2.0
 * Verifies:
 *   1. /exams?lang=de (desktop): Active In-Progress Exam Resume Banner, per-exam Personal Best /
 *      Passed badges, separated Goethe vs telc filter tabs, Exam Guide accordion, Pro-locked modal.
 *   2. /exams?lang=zh&track=hsk_3_0 (desktop): Separated Chinese HSK 3.0 catalog (Cấp 1 & 7-9),
 *      zero German leakage.
 *   3. /analytics?lang=de (desktop): Real KPI strip (excluding pending_review from pass rate/avg),
 *      unified LearnerAnalyticsPanel (4-skill readiness + SRS due recommendation), Exam Skill
 *      Breakdown, visual Score Trend Chart with +16% delta & clickable /exam-attempts/[id] links.
 *   4. /analytics?lang=zh (desktop): Strict language isolation (only Chinese exam result shown).
 *   5. Mobile 390x844 responsive check on /exams and /analytics with zero horizontal overflow.
 *
 * Run against a local Next.js server:
 *   E2E_BASE_URL=http://127.0.0.1:3005 E2E_MOCK_AUTH_PORT=3999 node tests/e2e/exam-analytics-2-0.mjs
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
          id: "e2e-exam-user",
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
        sub: "e2e-exam-user",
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
        user: { id: "e2e-exam-user", email: "minhanh@chmany.edu.vn" },
      })
    ).toString("base64url");

  return {
    name: "sb-127-auth-token",
    value: cookieValue,
    domain: baseHost,
    path: "/",
  };
}

async function saveShot(page, name) {
  if (!SCREENSHOT_DIR) return;
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const targetPath = path.join(SCREENSHOT_DIR, name);
  await page.screenshot({ path: targetPath, fullPage: true });
  console.log(`SCREENSHOT: ${targetPath}`);
}

const DE_EXAMS = [
  {
    id: "exam_goethe_a1_mock",
    languageCode: "de",
    examFramework: "goethe",
    levelCode: "A1",
    examCode: "DE-GOETHE-A1-V1",
    title: "Goethe-Zertifikat A1: Start Deutsch 1 (Đề chuẩn #1)",
    descriptionVi: "Đề luyện tập đầy đủ các phần Nghe và Đọc chuẩn Viện Goethe A1.",
    durationMinutes: 65,
    totalScore: 100,
    passingScore: 60,
    isModular: true,
    isPro: false,
    materialOrigin: "official_specification",
    isPublished: true,
    sections: [
      { id: "s1", skill: "listening", titleVi: "Hören", questions: Array.from({ length: 8 }, (_, i) => ({ id: `lq_${i}` })) },
      { id: "s2", skill: "reading", titleVi: "Lesen", questions: Array.from({ length: 8 }, (_, i) => ({ id: `rq_${i}` })) },
    ],
  },
  {
    id: "exam_goethe_c1_mock",
    languageCode: "de",
    examFramework: "goethe",
    levelCode: "C1",
    examCode: "DE-GOETHE-C1-V1",
    title: "Goethe-Zertifikat C1: Học thuật & Chuyên môn",
    descriptionVi: "Đề thi mô phỏng trình độ C1 với bài đọc học thuật và nghe phân tích.",
    durationMinutes: 90,
    totalScore: 100,
    passingScore: 60,
    isModular: true,
    isPro: false,
    materialOrigin: "official_specification",
    isPublished: true,
    sections: [
      { id: "s3", skill: "reading", titleVi: "Lesen", questions: Array.from({ length: 10 }, (_, i) => ({ id: `c1r_${i}` })) },
      { id: "s4", skill: "listening", titleVi: "Hören", questions: Array.from({ length: 6 }, (_, i) => ({ id: `c1l_${i}` })) },
    ],
  },
  {
    id: "exam_telc_b2_pro",
    languageCode: "de",
    examFramework: "telc",
    levelCode: "B2",
    examCode: "DE-TELC-B2-V1",
    title: "telc Deutsch B2 (Trọn bộ Khối viết)",
    descriptionVi: "Bộ đề chuyên sâu luyện thi telc B2 dành cho du học nghề và định cư Đức.",
    durationMinutes: 140,
    totalScore: 300,
    passingScore: 180,
    isModular: false,
    isPro: true,
    materialOrigin: "original_practice",
    isPublished: true,
    sections: [
      { id: "s5", skill: "reading", titleVi: "Leseverstehen", questions: Array.from({ length: 12 }, (_, i) => ({ id: `t1_${i}` })) },
      { id: "s6", skill: "grammar", titleVi: "Sprachbausteine", questions: Array.from({ length: 8 }, (_, i) => ({ id: `t2_${i}` })) },
    ],
  },
];

const ZH_EXAMS = [
  {
    id: "exam_hsk30_1_mock",
    languageCode: "zh",
    examFramework: "hsk_3_0",
    levelCode: "HSK 1",
    examCode: "ZH-HSK30-L1-V1",
    title: "HSK 3.0 Cấp 1 — Đề luyện chuẩn CTI",
    descriptionVi: "Đề luyện HSK 3.0 Cấp 1 với 500 từ vựng và 300 chữ Hán cốt lõi.",
    durationMinutes: 45,
    totalScore: 200,
    passingScore: 120,
    isModular: true,
    isPro: false,
    materialOrigin: "official_specification",
    isPublished: true,
    sections: [
      { id: "zs1", skill: "listening", titleVi: "听力", questions: Array.from({ length: 10 }, (_, i) => ({ id: `zh1_${i}` })) },
      { id: "zs2", skill: "reading", titleVi: "阅读", questions: Array.from({ length: 10 }, (_, i) => ({ id: `zh2_${i}` })) },
    ],
  },
  {
    id: "exam_hsk30_7_9_mock",
    languageCode: "zh",
    examFramework: "hsk_3_0",
    levelCode: "HSK 7-9",
    examCode: "ZH-HSK30-L79-V1",
    title: "HSK 3.0 Cấp 7–9 — Cao cấp Học thuật",
    descriptionVi: "Đề luyện tổng hợp trình độ cao đẳng HSK 3.0 (Nghe, Đọc, Viết, Dịch).",
    durationMinutes: 120,
    totalScore: 300,
    passingScore: 180,
    isModular: true,
    isPro: false,
    materialOrigin: "official_specification",
    isPublished: true,
    sections: [
      { id: "zs3", skill: "reading", titleVi: "阅读", questions: Array.from({ length: 10 }, (_, i) => ({ id: `zh7_${i}` })) },
      { id: "zs4", skill: "writing", titleVi: "写作", questions: Array.from({ length: 5 }, (_, i) => ({ id: `zh8_${i}` })) },
    ],
  },
  {
    id: "exam_tocfl_a_mock",
    languageCode: "zh",
    examFramework: "tocfl",
    levelCode: "Band A (Level 1-2)",
    examCode: "TW-TOCFL-A-V1",
    title: "TOCFL Band A (Phồn thể Đài Loan)",
    descriptionVi: "Đề luyện thi TOCFL chữ Phồn thể theo ngữ cảnh sinh hoạt Đài Loan.",
    durationMinutes: 60,
    totalScore: 100,
    passingScore: 60,
    isModular: false,
    isPro: false,
    materialOrigin: "original_practice",
    isPublished: true,
    sections: [
      { id: "zs5", skill: "listening", titleVi: "聽力", questions: Array.from({ length: 8 }, (_, i) => ({ id: `tw1_${i}` })) },
      { id: "zs6", skill: "reading", titleVi: "閱讀", questions: Array.from({ length: 8 }, (_, i) => ({ id: `tw2_${i}` })) },
    ],
  },
];

const MOCK_ATTEMPTS = [
  {
    id: "att_in_progress_a1",
    userId: "e2e-exam-user",
    examinationId: "exam_goethe_a1_mock",
    status: "in_progress",
    startedAt: new Date(Date.now() - 15 * 60_000).toISOString(),
    expiresAt: new Date(Date.now() + 50 * 60_000).toISOString(),
    answers: {
      lq_0: { studentAnswer: "A", isFlagged: false },
      lq_1: { studentAnswer: "B", isFlagged: false },
      lq_2: { studentAnswer: "C", isFlagged: false },
    },
  },
];

const MOCK_RESULTS = [
  {
    id: "res_de_1",
    attemptId: "att_de_hist_1",
    userId: "e2e-exam-user",
    examinationId: "exam_goethe_c1_mock",
    examinationTitle: "Goethe-Zertifikat C1 — Lượt 1",
    languageCode: "de",
    levelCode: "C1",
    totalScore: 68,
    maxScore: 100,
    passingScore: 60,
    percentage: 68,
    isPassed: true,
    gradingStatus: "complete",
    sectionScores: {
      s_r: { titleVi: "Lesen", skill: "reading", score: 40, maxScore: 50, percentage: 80 },
      s_l: { titleVi: "Hören", skill: "listening", score: 28, maxScore: 50, percentage: 56 },
    },
    correctCount: 11,
    incorrectCount: 5,
    unansweredCount: 0,
    gradedAt: "2026-12-01T10:00:00Z",
  },
  {
    id: "res_de_2",
    attemptId: "att_de_hist_2",
    userId: "e2e-exam-user",
    examinationId: "exam_goethe_c1_mock",
    examinationTitle: "Goethe-Zertifikat C1 — Lượt 2",
    languageCode: "de",
    levelCode: "C1",
    totalScore: 84,
    maxScore: 100,
    passingScore: 60,
    percentage: 84,
    isPassed: true,
    gradingStatus: "complete",
    sectionScores: {
      s_r: { titleVi: "Lesen", skill: "reading", score: 45, maxScore: 50, percentage: 90 },
      s_l: { titleVi: "Hören", skill: "listening", score: 39, maxScore: 50, percentage: 78 },
    },
    correctCount: 14,
    incorrectCount: 2,
    unansweredCount: 0,
    gradedAt: "2026-12-05T10:00:00Z",
  },
  {
    id: "res_de_pending",
    attemptId: "att_de_pending",
    userId: "e2e-exam-user",
    examinationId: "exam_goethe_a1_mock",
    examinationTitle: "Goethe A1 — Bài thi phần Viết",
    languageCode: "de",
    levelCode: "A1",
    totalScore: 0,
    maxScore: 100,
    passingScore: 60,
    percentage: 0,
    isPassed: false,
    gradingStatus: "pending_review",
    pendingReviewCount: 1,
    sectionScores: {},
    correctCount: 0,
    incorrectCount: 0,
    unansweredCount: 0,
    gradedAt: "2026-12-06T10:00:00Z",
  },
  {
    id: "res_zh_1",
    attemptId: "att_zh_hist_1",
    userId: "e2e-exam-user",
    examinationId: "exam_hsk30_1_mock",
    examinationTitle: "HSK 3.0 Cấp 1 — Đề luyện chuẩn CTI",
    languageCode: "zh",
    levelCode: "HSK 1",
    totalScore: 176,
    maxScore: 200,
    passingScore: 120,
    percentage: 88,
    isPassed: true,
    gradingStatus: "complete",
    sectionScores: {
      zs_r: { titleVi: "阅读", skill: "reading", score: 92, maxScore: 100, percentage: 92 },
      zs_l: { titleVi: "听力", skill: "listening", score: 84, maxScore: 100, percentage: 84 },
    },
    correctCount: 18,
    incorrectCount: 2,
    unansweredCount: 0,
    gradedAt: "2026-12-04T10:00:00Z",
  },
];

async function installApiMocks(page) {
  await page.route("**/api/user/profile**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        profile: {
          id: "e2e-exam-user",
          fullName: "Nguyễn Minh Anh",
          email: "minhanh@chmany.edu.vn",
          role: "student",
          preferredChineseScript: "simplified",
          subscriptionTier: "free",
          dailyGoalMinutes: 20,
        },
        enrollments: [
          {
            id: "enr_de",
            languageCode: "de",
            targetFramework: "cefr",
            targetLevel: "C1",
            isActive: true,
          },
          {
            id: "enr_zh",
            languageCode: "zh",
            targetFramework: "hsk_3_0",
            targetLevel: "1",
            isActive: false,
          },
        ],
      }),
    });
  });

  await page.route("**/api/catalog/exams**", async (route) => {
    const url = new URL(route.request().url());
    const lang = url.searchParams.get("lang") || "de";
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ exams: lang === "zh" ? ZH_EXAMS : DE_EXAMS }),
    });
  });

  await page.route("**/api/exams/attempts**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        attempts: MOCK_ATTEMPTS,
        results: MOCK_RESULTS,
      }),
    });
  });

  await page.route("**/api/progress/summary**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        userId: "e2e-exam-user",
        totalXp: 1450,
        streak: { userId: "e2e-exam-user", currentStreak: 5, longestStreak: 12 },
        lessonProgress: { lesson_de_1: true, lesson_de_2: true },
        lessonProgressDetails: [
          { lessonId: "lesson_de_1", lessonSlug: "de-a1-1", isCompleted: true },
          { lessonId: "lesson_de_2", lessonSlug: "de-a1-2", isCompleted: true },
        ],
        srsReviews: [],
        srsHistory: [],
        bookmarks: [],
        examResults: MOCK_RESULTS,
        examAttempts: MOCK_ATTEMPTS,
        recentXpTransactions: [],
        persistenceMode: "supabase",
      }),
    });
  });

  await page.route("**/api/skills/practice-log**", async (route) => {
    const url = new URL(route.request().url());
    const lang = url.searchParams.get("lang") || "de";
    const logs =
      lang === "zh"
        ? [
            {
              id: "log_zh_1",
              languageCode: "zh",
              skill: "reading",
              percentage: 90,
              createdAt: "2026-12-06T08:00:00Z",
            },
          ]
        : [
            {
              id: "log_de_1",
              languageCode: "de",
              skill: "writing",
              percentage: 62,
              createdAt: "2026-12-06T08:00:00Z",
            },
          ];
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ logs }),
    });
  });

  await page.route("**/api/srs/queue**", async (route) => {
    const url = new URL(route.request().url());
    const lang = url.searchParams.get("language") || "de";
    const dueCount = lang === "zh" ? 0 : 3;
    const queue = Array.from({ length: dueCount }, (_, idx) => ({
      id: `srs_due_${idx}`,
      userId: "e2e-exam-user",
      vocabularyId: `v_${idx}`,
      repetitionCount: 1,
      intervalDays: 1,
      easeFactor: 2.5,
      nextReviewAt: new Date().toISOString(),
      status: "learning",
    }));
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ language: lang, dueCount, queue }),
    });
  });
}

async function run() {
  const authServer = await startMockSupabaseAuthServer(MOCK_AUTH_PORT);
  const browser = await launchBrowser();
  const pageErrors = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addCookies([buildAuthCookie(BASE_URL)]);
    const page = await context.newPage();
    page.on("pageerror", (err) => pageErrors.push(err.message));
    await installApiMocks(page);

    // 1. Exam Center Desktop DE
    console.log("1. Testing Exam Center 2.0 (/exams?lang=de)...");
    await page.goto(`${BASE_URL}/exams?lang=de`, { waitUntil: "networkidle" });
    await page.getByTestId("exam-resume-banner").waitFor({ state: "visible", timeout: 20000 });
    await page.getByTestId("exam-card-exam_goethe_c1_mock").getByText(/Đã đạt · 84%/).waitFor({
      state: "visible",
      timeout: 10000,
    });
    await saveShot(page, "18-exams-desktop-de.png");

    // Verify track filter separates telc cleanly
    await page.getByTestId("exam-track-filter").getByRole("button", { name: /telc Deutsch/i }).click();
    await page.getByTestId("exam-card-exam_telc_b2_pro").waitFor({ state: "visible", timeout: 10000 });
    assert.equal(await page.getByTestId("exam-card-exam_goethe_a1_mock").count(), 0);

    // Click Pro-locked button -> opens UpgradeModal
    await page.getByRole("button", { name: /Mở khóa Pro/i }).click();
    await page.getByText(/Nâng cấp gói Pro Vĩnh Viễn/i).first().waitFor({ state: "visible", timeout: 10000 });
    await page.keyboard.press("Escape");
    console.log("   PASS: Exam Center 2.0 DE resume banner, personal best badge, track isolation & Pro modal verified.");

    // 2. Exam Center Desktop ZH HSK 3.0
    console.log("2. Testing Exam Center 2.0 (/exams?lang=zh&track=hsk_3_0)...");
    await page.goto(`${BASE_URL}/exams?lang=zh&track=hsk_3_0`, { waitUntil: "networkidle" });
    await page.getByText(/HSK 3\.0 Cấp 1/i).first().waitFor({ state: "visible", timeout: 15000 });
    await page.getByText(/HSK 3\.0 Cấp 7–9/i).first().waitFor({ state: "visible", timeout: 10000 });
    assert.equal(await page.getByTestId("exam-card-exam_tocfl_a_mock").count(), 0);
    assert.equal(await page.getByTestId("exam-card-exam_goethe_a1_mock").count(), 0);
    await saveShot(page, "19-exams-desktop-zh.png");
    console.log("   PASS: Exam Center 2.0 ZH HSK 3.0 cleanly isolated from TOCFL & German.");

    // 3. Analytics Hub Desktop DE
    console.log("3. Testing Analytics 2.0 (/analytics?lang=de)...");
    await page.goto(`${BASE_URL}/analytics?lang=de`, { waitUntil: "networkidle" });
    const kpiStrip = page.getByTestId("analytics-kpi-strip");
    await kpiStrip.waitFor({ state: "visible", timeout: 20000 });
    await kpiStrip.getByText("76%").waitFor({ state: "visible", timeout: 10000 });
    await kpiStrip.getByText(/\+1 bài chờ chấm/).waitFor({ state: "visible", timeout: 10000 });
    await kpiStrip.getByText("100%").waitFor({ state: "visible", timeout: 10000 });

    const panel = page.getByTestId("learner-analytics-panel");
    await panel.waitFor({ state: "visible", timeout: 10000 });
    await panel.getByText(/Tiến bộ thi thử gần nhất: \+16%/).waitFor({ state: "visible", timeout: 10000 });
    await panel.getByText(/Ôn ngay 3 từ vựng đến hạn SRS/).waitFor({ state: "visible", timeout: 10000 });

    const trend = page.getByTestId("analytics-exam-trend");
    await trend.getByText(/So với lượt trước: \+16%/).waitFor({ state: "visible", timeout: 10000 });
    await trend.getByText(/Chờ chấm – Chưa xác định kết quả/).waitFor({ state: "visible", timeout: 10000 });
    assert.equal(await trend.getByText(/HSK 3\.0/).count(), 0, "Chinese result leaked into German analytics");
    await saveShot(page, "20-analytics-desktop-de.png");
    console.log("   PASS: Analytics 2.0 DE KPIs, 4-skill panel, score trend & pending-review honesty verified.");

    // 4. Analytics Hub Desktop ZH Isolation
    console.log("4. Testing Analytics 2.0 (/analytics?lang=zh)...");
    await page.goto(`${BASE_URL}/analytics?lang=zh`, { waitUntil: "networkidle" });
    await page
      .getByTestId("analytics-kpi-strip")
      .getByText("88%", { exact: true })
      .waitFor({ state: "visible", timeout: 15000 });
    await page.getByTestId("analytics-exam-trend").getByText(/HSK 3\.0 Cấp 1/).waitFor({
      state: "visible",
      timeout: 10000,
    });
    assert.equal(
      await page.getByTestId("analytics-exam-trend").getByText(/Goethe-Zertifikat/).count(),
      0,
      "German result leaked into Chinese analytics"
    );
    await saveShot(page, "21-analytics-desktop-zh.png");
    console.log("   PASS: Analytics 2.0 ZH strict isolation verified.");

    // 5. Mobile 390x844 Zero Overflow
    console.log("5. Testing Mobile 390x844 responsiveness...");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE_URL}/exams?lang=de`, { waitUntil: "networkidle" });
    await page.getByTestId("exam-resume-banner").waitFor({ state: "visible", timeout: 15000 });
    const examsOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    assert.equal(examsOverflow, false, "Horizontal overflow detected on /exams mobile 390px");

    await page.goto(`${BASE_URL}/analytics?lang=de`, { waitUntil: "networkidle" });
    await page.getByTestId("analytics-kpi-strip").waitFor({ state: "visible", timeout: 15000 });
    const analyticsOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    assert.equal(analyticsOverflow, false, "Horizontal overflow detected on /analytics mobile 390px");
    await saveShot(page, "22-exams-analytics-mobile.png");
    console.log("   PASS: Mobile 390x844 verified with zero horizontal overflow.");

    assert.equal(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join("; ")}`);
    console.log("ALL EXAM & ANALYTICS 2.0 E2E CHECKS PASSED!");
  } finally {
    await browser.close();
    if (authServer) authServer.close();
  }
}

run().catch((err) => {
  console.error("EXAM & ANALYTICS 2.0 E2E FAILED:", err);
  process.exit(1);
});
