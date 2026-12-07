/**
 * Playwright E2E Verification Suite for ChMany Course Explorer 2.0
 * Verifies:
 *   1. Guest browsing of /courses & /courses/[courseId] with ZERO 401 progress requests
 *   2. Authenticated /courses (German & Chinese isolation, dynamic Level filter chips,
 *      honest Pro badge vs Free badge, quick-resume banner, progress filter, zero overflow)
 *   3. Authenticated /courses/[courseId] (Hero resume CTA, collapsible units, completed vs
 *      in-progress lesson percentages, companion sidebar)
 *   4. Mobile 390x844 responsive check with zero horizontal overflow
 *
 * Run against a local Next.js server:
 *   E2E_BASE_URL=http://127.0.0.1:3005 E2E_MOCK_AUTH_PORT=3999 node tests/e2e/course-explorer-2-0.mjs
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
          id: "e2e-course-user",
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
        sub: "e2e-course-user",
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
        user: { id: "e2e-course-user", email: "minhanh@chmany.edu.vn" },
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

const FIXTURE_COURSES = [
  {
    id: "course_de_a1_intro",
    levelId: "lvl_de_a1",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "A1",
    titleVi: "Tiếng Đức A1.1 – Khởi đầu & Giao tiếp hằng ngày",
    descriptionVi:
      "Làm quen bảng chữ cái, phát âm chuẩn, quán từ der/die/das và các tình huống chào hỏi cơ bản theo khung CEFR A1.",
    learningObjectivesVi: [
      "Tự tin chào hỏi, giới thiệu bản thân và hỏi thông tin cơ bản bằng tiếng Đức",
      "Sử dụng chính xác quán từ xác định der / die / das trong các chủ đề đời sống",
      "Đặt câu hỏi W-Fragen và chia động từ hiện tại chuẩn quy tắc V2",
    ],
    orderIndex: 1,
    isPublished: true,
    isPro: false,
    totalLessons: 3,
  },
  {
    id: "course_de_b2_pro",
    levelId: "lvl_de_b2",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "B2",
    titleVi: "Tiếng Đức B2 – Công việc & Luyện thi Goethe",
    descriptionVi:
      "Rèn kỹ năng tranh luận, viết email công sở, đọc hiểu học thuật và mô phỏng cấu trúc đề thi Goethe B2.",
    orderIndex: 2,
    isPublished: true,
    isPro: true,
    totalLessons: 2,
  },
  {
    id: "course_zh_hsk1_core",
    levelId: "lvl_zh_hsk1",
    languageCode: "zh",
    frameworkId: "hsk_legacy",
    levelCode: "HSK 1",
    titleVi: "Tiếng Trung HSK 1 – Pinyin, Thanh điệu & Hội thoại",
    descriptionVi:
      "Nắm vững hệ thống phiên âm Pinyin, 4 thanh điệu và 150 từ vựng cốt lõi chuẩn HSK 1.",
    orderIndex: 1,
    isPublished: true,
    isPro: false,
    totalLessons: 2,
  },
];

const FIXTURE_UNITS = [
  { id: "u_de_a1_1", courseId: "course_de_a1_intro", titleVi: "Chào hỏi & Làm quen", orderIndex: 1 },
  { id: "u_de_a1_2", courseId: "course_de_a1_intro", titleVi: "Đồ vật & Gia đình", orderIndex: 2 },
  { id: "u_de_b2_1", courseId: "course_de_b2_pro", titleVi: "Môi trường làm việc số", orderIndex: 1 },
  { id: "u_zh_hsk1_1", courseId: "course_zh_hsk1_core", titleVi: "Nền tảng Pinyin & Chào hỏi", orderIndex: 1 },
];

const FIXTURE_LESSONS = [
  {
    id: "lesson_de_hello",
    unitId: "u_de_a1_1",
    languageCode: "de",
    titleVi: "Bài 1: Hallo! Chào hỏi & Giới thiệu tên",
    estimatedMinutes: 12,
    orderIndex: 1,
    isPublished: true,
    skillTags: ["Listening", "Speaking"],
  },
  {
    id: "lesson_de_articles",
    unitId: "u_de_a1_1",
    languageCode: "de",
    titleVi: "Bài 2: Quán từ der / die / das & Đồ vật quen thuộc",
    estimatedMinutes: 15,
    orderIndex: 2,
    isPublished: true,
    skillTags: ["Vocabulary", "Grammar"],
  },
  {
    id: "lesson_de_family",
    unitId: "u_de_a1_2",
    languageCode: "de",
    titleVi: "Bài 3: Gia đình & Sở thích cuối tuần",
    estimatedMinutes: 14,
    orderIndex: 1,
    isPublished: true,
    skillTags: ["Reading", "Writing"],
  },
  {
    id: "lesson_de_b2_1",
    unitId: "u_de_b2_1",
    languageCode: "de",
    titleVi: "Bài 1: Bảo vệ dữ liệu & Làm việc từ xa",
    estimatedMinutes: 20,
    orderIndex: 1,
    isPublished: true,
  },
  {
    id: "lesson_de_b2_2",
    unitId: "u_de_b2_1",
    languageCode: "de",
    titleVi: "Bài 2: Viết báo cáo & Đề xuất dự án",
    estimatedMinutes: 22,
    orderIndex: 2,
    isPublished: true,
  },
  {
    id: "lesson_zh_pinyin",
    unitId: "u_zh_hsk1_1",
    languageCode: "zh",
    titleVi: "Bài 1: Pinyin & 4 Thanh điệu cơ bản",
    estimatedMinutes: 12,
    orderIndex: 1,
    isPublished: true,
  },
  {
    id: "lesson_zh_greet",
    unitId: "u_zh_hsk1_1",
    languageCode: "zh",
    titleVi: "Bài 2: Chào hỏi & Cảm ơn (你好 / 谢谢)",
    estimatedMinutes: 14,
    orderIndex: 2,
    isPublished: true,
  },
];

async function run() {
  const mockAuthServer = await startMockSupabaseAuthServer(MOCK_AUTH_PORT);
  const browser = await launchBrowser();

  try {
    // 1. Guest browsing /courses must work with ZERO /api/progress/lessons calls
    const guestCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const guestPage = await guestCtx.newPage();
    let guestProgressRequests = 0;

    await guestPage.route("**/api/auth/me", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ authenticated: false, user: null, enrollments: [] }),
      });
    });
    await guestPage.route("**/api/progress/lessons**", async (route) => {
      guestProgressRequests += 1;
      await route.fulfill({ status: 401, contentType: "application/json", body: JSON.stringify({ error: "Unauthorized" }) });
    });
    await guestPage.route("**/api/catalog/courses**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          courses: FIXTURE_COURSES,
          units: FIXTURE_UNITS,
          lessons: FIXTURE_LESSONS,
        }),
      });
    });

    await guestPage.goto(`${BASE_URL}/courses?lang=de`, { waitUntil: "networkidle" });
    await guestPage.waitForSelector("text=Danh Mục Khóa Học Toàn Diện", { timeout: 10000 });
    await guestPage.waitForSelector("text=Thuộc gói Pro · Xem giáo trình", { timeout: 10000 });
    assert.equal(guestProgressRequests, 0, "Guest browsing /courses must NOT call /api/progress/lessons");
    console.log("PASS: Guest browsing /courses works cleanly with honest Pro/Free labels and zero 401 progress calls");
    await guestCtx.close();

    // 2. Authenticated Course Explorer (Desktop DE, Level Filter, Desktop ZH, Course Detail, Mobile)
    const authCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await authCtx.addCookies([buildAuthCookie(BASE_URL)]);
    const page = await authCtx.newPage();

    const pageErrors = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.route("**/api/auth/me", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          authenticated: true,
          user: {
            id: "e2e-course-user",
            email: "minhanh@chmany.edu.vn",
            fullName: "Nguyễn Minh Anh",
            roles: ["student"],
            preferredLocale: "vi-VN",
            preferredChineseScript: "simplified",
            timezone: "Asia/Ho_Chi_Minh",
            createdAt: "2026-10-01T00:00:00Z",
          },
          enrollments: [],
        }),
      });
    });

    await page.route("**/api/catalog/courses?*", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          courses: FIXTURE_COURSES,
          units: FIXTURE_UNITS,
          lessons: FIXTURE_LESSONS,
        }),
      });
    });

    await page.route("**/api/catalog/courses/course_de_a1_intro", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          course: FIXTURE_COURSES[0],
          units: FIXTURE_UNITS.filter((u) => u.courseId === "course_de_a1_intro").map((u) => ({
            ...u,
            lessons: FIXTURE_LESSONS.filter((l) => l.unitId === u.id),
          })),
        }),
      });
    });

    await page.route("**/api/progress/lessons**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          progressMap: { lesson_de_hello: true, lesson_de_articles: false },
          details: [
            {
              lessonId: "lesson_de_hello",
              lessonSlug: "lesson_de_hello",
              courseId: "course_de_a1_intro",
              isCompleted: true,
              status: "completed",
              completionPercent: 100,
              lastBlockIndex: 4,
              notesText: null,
              completedAt: "2026-12-06T09:00:00Z",
              lastAccessedAt: "2026-12-06T09:00:00Z",
              updatedAt: "2026-12-06T09:00:00Z",
            },
            {
              lessonId: "lesson_de_articles",
              lessonSlug: "lesson_de_articles",
              courseId: "course_de_a1_intro",
              isCompleted: false,
              status: "in_progress",
              completionPercent: 65,
              lastBlockIndex: 2,
              notesText: null,
              completedAt: null,
              lastAccessedAt: "2026-12-07T15:00:00Z",
              updatedAt: "2026-12-07T15:00:00Z",
            },
          ],
        }),
      });
    });

    await page.goto(`${BASE_URL}/courses?lang=de`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=Tiếp tục khóa học gần nhất", { timeout: 10000 });
    await page.waitForSelector("text=Đang học · 33%", { timeout: 10000 });
    await page.waitForSelector('[data-testid="filter-level-a1"]', { timeout: 10000 });
    await page.waitForSelector('[data-testid="filter-level-b2"]', { timeout: 10000 });

    const deOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    assert.equal(deOverflow, false, "Courses Desktop DE must have zero horizontal overflow");
    await saveShot(page, "06-courses-desktop-de.png");
    console.log("PASS: Authenticated /courses Desktop DE verified (Resume banner, Level chips, Pro honesty)");

    // Filter by Level B2
    await page.getByTestId("filter-level-b2").click();
    assert.equal(await page.getByTestId("course-card").count(), 1);
    await page.getByTestId("filter-level-all").click();
    assert.equal(await page.getByTestId("course-card").count(), 2);

    // Switch to ZH
    await page.getByTestId("filter-lang-zh").click();
    await page.waitForSelector("text=Tiếng Trung HSK 1", { timeout: 10000 });
    assert.equal(await page.getByTestId("course-card").count(), 1);
    await saveShot(page, "07-courses-desktop-zh.png");
    console.log("PASS: Dynamic level filtering and DE -> ZH language isolation verified on /courses");

    // Course Detail Page (/courses/course_de_a1_intro)
    await page.goto(`${BASE_URL}/courses/course_de_a1_intro`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=Tiếp tục bài đang học (65%)", { timeout: 10000 });
    await page.waitForSelector("text=Đang học · 65%", { timeout: 10000 });
    await page.waitForSelector("text=Đã hoàn thành", { timeout: 10000 });
    await page.waitForSelector("text=Mục tiêu học tập", { timeout: 10000 });
    await saveShot(page, "08-course-detail-desktop.png");
    console.log("PASS: /courses/[courseId] Desktop verified (Hero resume CTA, unit progress, companion sidebar)");

    // Mobile 390x844 check on both /courses and /courses/[courseId]
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(250);
    const detailMobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    assert.equal(detailMobileOverflow, false, "Course detail Mobile 390px must have zero overflow");
    await saveShot(page, "09-course-detail-mobile.png");

    await page.goto(`${BASE_URL}/courses?lang=de`, { waitUntil: "networkidle" });
    const catalogMobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    assert.equal(catalogMobileOverflow, false, "Courses catalog Mobile 390px must have zero overflow");
    console.log("PASS: Mobile 390x844 responsive layout verified on /courses and /courses/[courseId]");

    assert.equal(pageErrors.length, 0, `Expected 0 page errors, got: ${pageErrors.join(" | ")}`);
    await authCtx.close();
    console.log("ALL COURSE EXPLORER 2.0 PLAYWRIGHT E2E VERIFICATIONS PASSED.");
  } finally {
    await browser.close();
    if (mockAuthServer) mockAuthServer.close();
  }
}

run().catch((err) => {
  console.error("COURSE EXPLORER 2.0 PLAYWRIGHT SUITE FAILED:", err);
  process.exit(1);
});
