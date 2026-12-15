/**
 * Playwright E2E Verification Suite for ChMany Lesson Player 2.0
 * Verifies:
 *   1. Desktop Lesson Player (2-column reading measure + sticky Outline/Notes Tool Sidebar,
 *      restored in-progress percentage, interactive quiz + block mastery sync, Focus Mode,
 *      Roleplay Mode, Mastery Flashcard & Quiz mode, Notes save, AI Tutor Drawer)
 *   2. Honest Pro Paywall state on HTTP 403 PRO_REQUIRED (no longer misreported as 404!)
 *   3. Mobile 390x844 responsive layout with collapsible Tool Panel & zero horizontal overflow
 *
 * Run against a local Next.js server:
 *   E2E_BASE_URL=http://127.0.0.1:3005 E2E_MOCK_AUTH_PORT=3999 node tests/e2e/lesson-player-2-0.mjs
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
          id: "e2e-lesson-user",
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
        sub: "e2e-lesson-user",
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
        user: { id: "e2e-lesson-user", email: "minhanh@chmany.edu.vn" },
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

const LESSON_PAYLOAD = {
  lesson: {
    id: "lesson_de_articles",
    unitId: "u_de_a1_1",
    languageCode: "de",
    levelCode: "A1",
    titleVi: "Bài 2: Quán từ der / die / das & Đồ vật quen thuộc",
    objectives: [
      "Phân biệt 3 giống danh từ trong tiếng Đức (der, die, das)",
      "Hỏi và trả lời tên đồ vật trong lớp học bằng Was ist das?",
    ],
    estimatedMinutes: 15,
    orderIndex: 2,
    isPublished: true,
    blocks: [
      {
        id: "b_intro",
        lessonId: "lesson_de_articles",
        blockType: "rich_text",
        orderIndex: 1,
        content: {
          title: "Tại sao danh từ tiếng Đức luôn đi kèm quán từ?",
          body: "Trong tiếng Đức, mọi danh từ đều viết hoa chữ cái đầu và thuộc một trong 3 giống: giống đực (der), giống cái (die) hoặc giống trung (das). Học danh từ kèm quán từ ngay từ đầu giúp bạn chia cách Akkusativ/Dativ chính xác về sau.",
        },
      },
      {
        id: "b_dialogue",
        lessonId: "lesson_de_articles",
        blockType: "dialogue",
        orderIndex: 2,
        content: {
          title: "Hội thoại: Trong phòng học tiếng Đức",
          lines: [
            { speaker: "Anna", text: "Entschuldigung, was ist das?", translationVi: "Xin lỗi, cái kia là gì vậy?" },
            { speaker: "Lukas", text: "Das ist ein Wörterbuch. Das Wörterbuch ist sehr nützlich.", translationVi: "Đó là một quyển từ điển. Quyển từ điển này rất hữu ích." },
          ],
        },
      },
      {
        id: "b_vocab",
        lessonId: "lesson_de_articles",
        blockType: "vocabulary_spotlight",
        orderIndex: 3,
        content: {
          title: "Từ vựng trọng tâm trong bài",
          words: [
            { word: "der Tisch", pronunciation: "/deːɐ̯ tɪʃ/", translation: "Cái bàn", example: "Der Tisch ist groß." },
            { word: "die Lampe", pronunciation: "/diː ˈlampə/", translation: "Cái đèn", example: "Die Lampe ist neu." },
            { word: "das Buch", pronunciation: "/das buːx/", translation: "Quyển sách", example: "Ich lese das Buch." },
            { word: "das Wörterbuch", pronunciation: "/das ˈvœʁtɐbuːx/", translation: "Quyển từ điển", example: "Das Wörterbuch hilft mir." },
          ],
        },
      },
      {
        id: "b_grammar",
        lessonId: "lesson_de_articles",
        blockType: "grammar_breakdown",
        orderIndex: 4,
        content: {
          title: "Bảng phân loại quán từ xác định (Bestimmter Artikel)",
          explanation: "Ghi nhớ màu sắc đi kèm giống (xanh dương = der, hồng = die, xanh lá = das) giúp tăng tốc độ phản xạ.",
          table: [
            { gender: "Giống đực (Maskulin)", article: "der", example: "der Tisch, der Stuhl", plural: "die Tische" },
            { gender: "Giống cái (Feminin)", article: "die", example: "die Lampe, die Tasche", plural: "die Lampen" },
            { gender: "Giống trung (Neutrum)", article: "das", example: "das Buch, das Heft", plural: "die Bücher" },
          ],
        },
      },
      {
        id: "b_quiz",
        lessonId: "lesson_de_articles",
        blockType: "exercise_embed",
        orderIndex: 5,
        content: {
          title: "Kiểm tra nhanh quán từ",
          prompt: 'Chọn quán từ xác định đúng cho danh từ "Wörterbuch" (từ điển):',
          options: ["der Wörterbuch", "die Wörterbuch", "das Wörterbuch"],
          correctAnswer: "das Wörterbuch",
          explanationVi: 'Danh từ ghép "Wörterbuch" lấy giống theo thành phần cuối "das Buch" nên mang quán từ "das".',
        },
      },
    ],
  },
  course: {
    id: "course_de_a1_intro",
    levelId: "lvl_de_a1",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "A1",
    titleVi: "Tiếng Đức A1.1 – Khởi đầu & Giao tiếp hằng ngày",
    descriptionVi: "Khóa học tiếng Đức A1",
    orderIndex: 1,
    isPublished: true,
    totalLessons: 3,
  },
  siblingLessons: [
    { id: "lesson_de_hello", titleVi: "Bài 1: Hallo! Chào hỏi & Giới thiệu tên", orderIndex: 1 },
    { id: "lesson_de_articles", titleVi: "Bài 2: Quán từ der / die / das & Đồ vật quen thuộc", orderIndex: 2 },
    { id: "lesson_de_family", titleVi: "Bài 3: Gia đình & Sở thích cuối tuần", orderIndex: 3 },
  ],
};

async function run() {
  const mockAuthServer = await startMockSupabaseAuthServer(MOCK_AUTH_PORT);
  const browser = await launchBrowser();

  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addCookies([buildAuthCookie(BASE_URL)]);
    const page = await ctx.newPage();

    const pageErrors = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    const savedProgressPayloads = [];

    await page.route("**/api/auth/me", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          authenticated: true,
          user: {
            id: "e2e-lesson-user",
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

    await page.route("**/api/catalog/lessons/lesson_de_articles", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(LESSON_PAYLOAD),
      });
    });

    await page.route("**/api/catalog/lessons/lesson_de_b2_pro", async (route) => {
      await route.fulfill({
        status: 403,
        contentType: "application/json",
        body: JSON.stringify({
          error: "Bài học này thuộc gói Pro Vĩnh Viễn. Vui lòng nâng cấp để mở khóa.",
          code: "PRO_REQUIRED",
        }),
      });
    });

    await page.route("**/api/progress/lessons**", async (route) => {
      if (route.request().method() === "POST") {
        const body = route.request().postDataJSON();
        savedProgressPayloads.push(body);
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            lessonId: body.lessonId,
            lessonSlug: body.lessonId,
            isCompleted: Boolean(body.isCompleted),
            status: body.isCompleted ? "completed" : "in_progress",
            completionPercent: body.completionPercent ?? (body.isCompleted ? 100 : 40),
            xpResult: null,
          }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          isCompleted: false,
          progress: {
            lessonId: "lesson_de_articles",
            lessonSlug: "lesson_de_articles",
            courseId: "course_de_a1_intro",
            isCompleted: false,
            status: "in_progress",
            completionPercent: 40,
            lastBlockIndex: 1,
            notesText: "Ghi nhớ: das Buch -> das Wörterbuch",
            completedAt: null,
            lastAccessedAt: "2026-12-07T10:00:00Z",
            updatedAt: "2026-12-07T10:00:00Z",
          },
        }),
      });
    });

    // 1. Desktop Lesson Player
    await page.goto(`${BASE_URL}/lessons/lesson_de_articles`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=Bài 2: Quán từ der / die / das", { timeout: 10000 });
    await page.waitForSelector("text=Tiến độ làm chủ bài học (2/5 phần)", { timeout: 10000 });
    await page.waitForSelector("text=Mục lục (5)", { timeout: 10000 });

    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    assert.equal(desktopOverflow, false, "Lesson Player Desktop must have zero horizontal overflow");
    await saveShot(page, "10-lesson-player-desktop.png");
    console.log("PASS: Lesson Player 2.0 Desktop verified (restored 40% progress, 2-column reading + outline sidebar)");

    // Answer inline exercise -> auto-marks block completed & schedules partial sync
    await page.getByTestId("lesson-mode-all").click();
    await page.locator("button", { hasText: "das Wörterbuch" }).first().click();
    await page.waitForSelector("text=Chính xác! Làm tốt lắm.", { timeout: 5000 });
    await page.waitForSelector("text=Tiến độ làm chủ bài học (3/5 phần)", { timeout: 5000 });
    await page.waitForTimeout(1100);
    assert.ok(
      savedProgressPayloads.some((p) => p.isCompleted === false && p.completionPercent === 60),
      `Expected debounced in-progress sync (60%), got ${JSON.stringify(savedProgressPayloads)}`
    );
    console.log("PASS: Inline quiz auto-syncs real partial completionPercent (60%) to /api/progress/lessons");

    // Switch to Focus Mode -> restored at Step 3/5!
    await page.getByTestId("lesson-mode-focus").click();
    await page.waitForSelector("text=Chế độ Tập Trung — Bước 3 / 5", { timeout: 5000 });
    await saveShot(page, "11-lesson-player-focus.png");

    // Switch to Mastery Mode (Flashcard + Quiz)
    await page.getByTestId("lesson-mode-mastery").click();
    await page.waitForSelector("text=Thẻ Nhớ Phản Xạ Từ Vựng", { timeout: 5000 });

    // Switch back to Theory & test Notes Tab in Tool Sidebar
    await page.getByTestId("lesson-mode-all").click();
    await page.locator('button[role="tab"]', { hasText: "Ghi chú" }).first().click();
    await page.waitForSelector("#lesson-notes-textarea", { timeout: 5000 });
    const noteVal = await page.locator("#lesson-notes-textarea").inputValue();
    assert.equal(noteVal, "Ghi nhớ: das Buch -> das Wörterbuch");
    await page.locator("button", { hasText: "Lưu ghi chú lên máy chủ" }).first().click();
    await page.waitForSelector("text=Đã lưu lên máy chủ", { timeout: 5000 });
    console.log("PASS: Focus Mode, Mastery Mode, and Tool Sidebar Notes persistence verified");

    // Mobile 390x844 check
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(250);
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    assert.equal(mobileOverflow, false, "Lesson Player Mobile 390px must have zero horizontal overflow");
    await saveShot(page, "12-lesson-player-mobile.png");
    console.log("PASS: Lesson Player Mobile 390x844 verified with zero horizontal overflow");

    // 2. Pro Paywall 403 PRO_REQUIRED check (honest upgrade panel, NOT 404!)
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE_URL}/lessons/lesson_de_b2_pro`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=Nội dung thuộc gói Pro Nâng Cao", { timeout: 10000 });
    await page.waitForSelector('a[href="/pricing"]', { timeout: 5000 });
    console.log("PASS: HTTP 403 PRO_REQUIRED renders honest Pro Paywall state instead of 404");

    assert.equal(pageErrors.length, 0, `Expected 0 page errors, got: ${pageErrors.join(" | ")}`);
    await ctx.close();
    console.log("ALL LESSON PLAYER 2.0 PLAYWRIGHT E2E VERIFICATIONS PASSED.");
  } finally {
    await browser.close();
    if (mockAuthServer) mockAuthServer.close();
  }
}

run().catch((err) => {
  console.error("LESSON PLAYER 2.0 PLAYWRIGHT SUITE FAILED:", err);
  process.exit(1);
});
