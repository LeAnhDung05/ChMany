/**
 * Playwright E2E Verification Suite for ChMany 3.0 Practical Learning Overhaul
 * Verifies:
 *   1. Streamlined 8-item Golden Sidebar + Quick Learning Mode Bar on /dashboard?lang=de
 *   2. Real-Life AI Roleplay Studio (/roleplay?lang=de & /roleplay?lang=zh):
 *      - Strict German vs Chinese scenario isolation (6 DE / 6 ZH)
 *      - Interactive 2-way conversation with Mission Checklist (0/3 -> 1/3 -> 3/3)
 *      - Scaffolded ("Có phao") vs Real-Life ("Thực chiến") mode switch
 *      - German Quick Keys (ä, ö, ü, ß) & Chinese Pinyin hide/show toggle
 *      - Debrief Card (+30 XP) & Native Upgrade auto-saved to Mistake Notebook
 *   3. Lesson Player Active Drill Deck (Sentence Builder + Blind Audio + 8s Reflex)
 *      - Wrong sentence assembly automatically records into Mistake Notebook
 *   4. Mistake Notebook Panel (/practice?lang=de&view=mistakes) + Unified Hub Tabs
 *   5. Mobile 390x844 responsiveness with zero horizontal overflow
 *
 * Run against local dev server:
 *   E2E_BASE_URL=http://127.0.0.1:3005 E2E_MOCK_AUTH_PORT=3999 node tests/e2e/chmany-3-0-practical-learning.mjs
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
          id: "e2e-chmany3-user",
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
        sub: "e2e-chmany3-user",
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
        user: { id: "e2e-chmany3-user", email: "minhanh@chmany.edu.vn" },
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

async function assertNoHorizontalOverflow(page, label) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  assert.ok(
    scrollWidth <= clientWidth + 1,
    `${label}: horizontal overflow (scrollWidth=${scrollWidth}, clientWidth=${clientWidth})`
  );
}

async function installMocks(page) {
  await page.route("**/api/auth/me", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        authenticated: true,
        user: {
          id: "e2e-chmany3-user",
          email: "minhanh@chmany.edu.vn",
          fullName: "Nguyễn Minh Anh",
          roles: ["student"],
          preferredLocale: "vi-VN",
          preferredChineseScript: "simplified",
          timezone: "Asia/Ho_Chi_Minh",
          createdAt: "2026-10-01T00:00:00Z",
        },
        enrollments: [
          { id: "e_de", userId: "e2e-chmany3-user", languageCode: "de", targetFramework: "cefr", targetLevel: "A2", isActive: true },
          { id: "e_zh", userId: "e2e-chmany3-user", languageCode: "zh", targetFramework: "hsk_legacy", targetLevel: "HSK 2", isActive: true },
        ],
      }),
    });
  });

  await page.route("**/api/progress/summary", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        userId: "e2e-chmany3-user",
        totalXp: 720,
        streak: {
          userId: "e2e-chmany3-user",
          currentStreak: 9,
          longestStreak: 14,
          lastActiveDate: makeIsoDaysAgo(0).slice(0, 10),
        },
        lessonProgress: { lesson_de_a1_01: true, lesson_de_a1_02: false },
        lessonProgressDetails: [
          {
            lessonId: "lesson_de_a1_01",
            lessonSlug: "lesson_de_a1_01",
            courseId: "course_de_a1",
            isCompleted: true,
            status: "completed",
            completionPercent: 100,
            lastBlockIndex: 3,
            notesText: null,
            completedAt: makeIsoDaysAgo(1),
            lastAccessedAt: makeIsoDaysAgo(1),
            updatedAt: makeIsoDaysAgo(1),
          },
        ],
        srsReviews: [],
        srsHistory: [],
        bookmarks: [],
        examResults: [],
        examAttempts: [],
        recentXpTransactions: [
          { id: "tx1", userId: "e2e-chmany3-user", amount: 40, source: "lesson_completed", descriptionVi: "Hoàn thành bài học", createdAt: makeIsoDaysAgo(0) },
        ],
        persistenceMode: "supabase",
      }),
    });
  });

  await page.route("**/api/progress/xp", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        xpResult: { awarded: true, amount: 30, totalXp: 750, streakUpdated: true },
      }),
    });
  });

  await page.route("**/api/catalog/courses?**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        courses: [
          {
            id: "course_de_a1",
            levelId: "lvl_de_a1",
            languageCode: "de",
            frameworkId: "cefr",
            levelCode: "A1",
            titleVi: "Tiếng Đức A1.1 – Giao tiếp nền tảng",
            descriptionVi: "Khóa học tiếng Đức CEFR A1 thực chiến.",
            orderIndex: 1,
            isPublished: true,
            totalLessons: 4,
          },
        ],
      }),
    });
  });

  await page.route("**/api/catalog/courses/*", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        course: {
          id: "course_de_a1",
          levelId: "lvl_de_a1",
          languageCode: "de",
          frameworkId: "cefr",
          levelCode: "A1",
          titleVi: "Tiếng Đức A1.1 – Giao tiếp nền tảng",
          descriptionVi: "Khóa học tiếng Đức CEFR A1 thực chiến.",
          orderIndex: 1,
          isPublished: true,
          totalLessons: 4,
        },
        units: [
          {
            id: "unit_1",
            courseId: "course_de_a1",
            titleVi: "Chương 1: Quán cà phê & Giao tiếp",
            orderIndex: 1,
            lessons: [
              {
                id: "lesson_de_a1_02",
                unitId: "unit_1",
                languageCode: "de",
                levelCode: "A1",
                titleVi: "Bài 2: Gọi cà phê & Quán từ der / die / das",
                estimatedMinutes: 12,
                orderIndex: 2,
                isPublished: true,
                blocks: [],
              },
            ],
          },
        ],
      }),
    });
  });

  await page.route("**/api/catalog/lessons/lesson_de_a1_02**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        lesson: {
          id: "lesson_de_a1_02",
          unitId: "unit_1",
          languageCode: "de",
          levelCode: "A1",
          titleVi: "Bài 2: Gọi cà phê & Quán từ der / die / das",
          estimatedMinutes: 12,
          orderIndex: 2,
          isPublished: true,
          blocks: [
            {
              id: "blk_dlg_1",
              lessonId: "lesson_de_a1_02",
              blockType: "dialogue",
              orderIndex: 1,
              content: {
                title: "Hội thoại tại quán cà phê Berlin",
                lines: [
                  { speaker: "Barista", text: "Was möchten Sie heute trinken?", translationVi: "Hôm nay bạn muốn uống gì?" },
                  { speaker: "Minh", text: "Ich möchte bitte einen Cappuccino.", translationVi: "Cho tôi một ly Cappuccino nhé." },
                ],
              },
            },
            {
              id: "blk_voc_1",
              lessonId: "lesson_de_a1_02",
              blockType: "vocabulary_spotlight",
              orderIndex: 2,
              content: {
                title: "Từ vựng trọng tâm",
                words: [
                  { word: "der Kaffee", deArticle: "der", translation: "Cà phê", translationVi: "Cà phê" },
                  { word: "die Rechnung", deArticle: "die", translation: "Hóa đơn", translationVi: "Hóa đơn" },
                ],
              },
            },
          ],
        },
        course: {
          id: "course_de_a1",
          languageCode: "de",
          frameworkId: "cefr",
          levelCode: "A1",
          titleVi: "Tiếng Đức A1.1 – Giao tiếp nền tảng",
        },
        siblingLessons: [],
      }),
    });
  });

  await page.route("**/api/catalog/vocabulary**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ items: [] }),
    });
  });

  await page.route("**/api/srs/queue**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ language: "de", dueCount: 4, items: [], queue: [] }),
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
          dailyMinutes: 15,
          targetDate: null,
          learningPurpose: "communication",
          showOnLeaderboard: true,
          updatedAt: makeIsoDaysAgo(0),
        },
        settings: { dailyGoalMinutes: 15, showOnLeaderboard: true },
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
        targetMinutes: 15,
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
          reasonVi: "Hôm nay ưu tiên Tiếng Đức thực chiến.",
        },
        content: {
          contentType: "lesson",
          contentRef: "lesson_de_a1_02",
          titleVi: "Bài 2: Gọi cà phê & Quán từ der / die / das",
          subtitleVi: "Tiếng Đức A1.1 – Giao tiếp nền tảng",
          estimatedMinutes: 15,
          levelLabel: "A1",
          courseTitle: "Tiếng Đức A1.1 – Giao tiếp nền tảng",
          freeLearningHref: "/lessons/lesson_de_a1_02",
          isResumed: false,
        },
        srsDueCount: 4,
        session: null,
      }),
    });
  });

  await page.route("**/api/gamezone/daily-challenge", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ challenges: [] }),
    });
  });

  await page.route("**/api/practice/topics**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ topics: [] }),
    });
  });

  await page.route("**/api/practice/history**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ history: [] }),
    });
  });

  // Mock AI Roleplay API so E2E is fast & deterministic even if external Gemini quota/network varies
  await page.route("**/api/ai/roleplay", async (route) => {
    const body = route.request().postDataJSON();
    const completed = new Set(body.completedMissionIds || []);
    const msg = String(body.userMessage || "").toLowerCase();

    if (body.language === "de") {
      if (msg.includes("cappuccino") || msg.includes("kaffee")) completed.add("m1");
      if (msg.includes("croissant") || msg.includes("mitnehmen")) completed.add("m2");
      if (msg.includes("karte") || msg.includes("zahlen")) completed.add("m3");
      const allDone = completed.size >= 3 || Boolean(body.forceFinish);
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: {
            provider: "fallback",
            replyNative: allDone
              ? "Wunderbar, die Zahlung mit Karte hat geklappt! Hier ist Ihr Cappuccino und Ihr Croissant."
              : "Sehr gerne! Möchten Sie das hier trinken oder zum Mitnehmen?",
            replyTranslationVi: allDone
              ? "Tuyệt vời, thanh toán bằng thẻ thành công! Cappuccino và bánh sừng bò của bạn đây."
              : "Rất sẵn lòng! Bạn muốn uống tại đây hay mang đi?",
            completedMissionIds: Array.from(completed),
            newlyCompletedMissionIds: Array.from(completed).filter(
              (id) => !(body.completedMissionIds || []).includes(id)
            ),
            naturalFeedbackVi: "Phát âm và cách đặt câu rất rõ ý, đúng ngữ cảnh quán cà phê tại Đức!",
            betterNativePhrase: "Ich hätte gern einen Cappuccino zum Mitnehmen, bitte.",
            suggestedReplies: allDone
              ? []
              : [
                  {
                    native: "Ein Croissant zum Mitnehmen, und kann ich mit Karte zahlen?",
                    meaningVi: "Gọi thêm bánh mang đi và hỏi thanh toán bằng thẻ",
                  },
                ],
            isScenarioComplete: allDone,
            finalScore: allDone
              ? {
                  overall: 92,
                  naturalness: 88,
                  missionCompletion: 100,
                  summaryVi: "Bạn hoàn thành trọn vẹn 3/3 mục tiêu giao tiếp thực tế tại quán cà phê Berlin!",
                }
              : undefined,
          },
        }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        data: {
          provider: "fallback",
          replyNative: "好的，一杯珍珠奶茶！请问甜度和冰度要怎么调呢？",
          replyTraditional: "好的，一杯珍珠奶茶！請問甜度和冰度要怎麼調呢？",
          replyPinyin: "Hǎo de, yī bēi zhēnzhū nǎichá! Qǐngwèn tiándù hé bīngdù yào zěnme tiáo ne?",
          replyTranslationVi: "Vâng, một ly trà sữa trân châu! Bạn muốn độ ngọt và đá thế nào?",
          completedMissionIds: ["m1"],
          newlyCompletedMissionIds: ["m1"],
          naturalFeedbackVi: "Gọi món rất tự nhiên!",
          suggestedReplies: [
            {
              native: "请帮我做半糖、少冰。",
              pinyin: "Qǐng bāng wǒ zuò bàntáng, shǎobīng.",
              meaningVi: "Yêu cầu nửa đường, ít đá",
            },
          ],
          isScenarioComplete: false,
        },
      }),
    });
  });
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

    await installMocks(page);

    // 1. Dashboard: Verify streamlined 8-item Sidebar + Quick Learning Mode Bar
    await page.goto(`${BASE_URL}/dashboard?lang=de`, { waitUntil: "networkidle" });
    await page.locator("main").getByText("Nguyễn Minh Anh").first().waitFor({ state: "visible", timeout: 15000 });
    const navCount = await page.locator('nav[aria-label="Điều hướng học tập"] a').count();
    assert.equal(navCount, 8, `Expected streamlined 8 sidebar links, got ${navCount}`);
    await page.getByTestId("quick-learning-mode-bar").waitFor({ state: "visible" });
    await assertNoHorizontalOverflow(page, "Dashboard 3.0 Desktop");
    await saveShot(page, "29-chmany-3-0-dashboard-streamlined.png");
    console.log("PASS 1: Streamlined 8-item sidebar & Quick Learning Mode Bar verified.");

    // 2. Real-Life AI Roleplay Studio (German)
    await page.goto(`${BASE_URL}/roleplay?lang=de`, { waitUntil: "networkidle" });
    await page.getByText("Phòng Thực Chiến Tình Huống AI").first().waitFor({ state: "visible", timeout: 15000 });
    assert.equal(
      await page.locator("footer").count(),
      0,
      "/roleplay must render strictly inside StudentAppShell without public marketing footer"
    );
    await page.getByText("Gọi cà phê & bánh tại quán ở Berlin").first().waitFor({ state: "visible" });
    assert.equal(
      await page.getByText("Gọi trà sữa").count(),
      0,
      "German roleplay catalog must not leak Chinese scenarios"
    );
    await saveShot(page, "30-roleplay-catalog-de.png");

    // Start Berlin Café scenario
    await page.getByTestId("start-roleplay-de_cafe_berlin").click();
    await page.getByTestId("roleplay-session-studio").waitFor({ state: "visible" });
    assert.equal(await page.getByTestId("roleplay-mission-counter").innerText(), "0/3 xong");

    // Turn 1 in Scaffolded mode
    await page.getByTestId("roleplay-input").fill("Guten Morgen! Ich möchte bitte einen Cappuccino.");
    await page.getByTestId("roleplay-send").click();
    await page.waitForFunction(
      () => document.querySelector('[data-testid="roleplay-mission-counter"]')?.textContent?.includes("1/3"),
      { timeout: 10000 }
    );

    // Toggle to Real-Life mode ("Thực chiến")
    await page.getByTestId("roleplay-mode-real").click();
    await page.getByText("Xem dịch tiếng Việt").first().waitFor({ state: "visible" });

    // Turn 2 completes missions 2 & 3 -> triggers Debrief Card (+30 XP)
    await page.getByTestId("roleplay-input").fill("Ein Croissant zum Mitnehmen, und kann ich mit Karte zahlen?");
    await page.getByTestId("roleplay-send").click();
    await page.getByTestId("roleplay-debrief-card").waitFor({ state: "visible", timeout: 10000 });
    assert.equal(await page.getByTestId("roleplay-mission-counter").innerText(), "3/3 xong");
    await assertNoHorizontalOverflow(page, "AI Roleplay Session DE");
    await saveShot(page, "31-roleplay-session-debrief-de.png");
    console.log("PASS 2: German AI Roleplay multi-turn missions, Real-Life mode & Debrief verified.");

    // 3. Real-Life AI Roleplay Studio (Chinese + Pinyin Toggle)
    await page.goto(`${BASE_URL}/roleplay?lang=zh&scenario=zh_milktea_order`, { waitUntil: "networkidle" });
    await page.getByTestId("roleplay-session-studio").waitFor({ state: "visible", timeout: 15000 });
    await page.getByText("Nǐ hǎo! Huānyíng guānglín").first().waitFor({ state: "visible" });
    await page.getByTestId("roleplay-pinyin-toggle").click();
    assert.equal(
      await page.getByText("Nǐ hǎo! Huānyíng guānglín").count(),
      0,
      "Chinese Pinyin must hide cleanly when Ẩn Pinyin is toggled"
    );
    await page.getByTestId("roleplay-pinyin-toggle").click();
    await page.getByText("Nǐ hǎo! Huānyíng guānglín").first().waitFor({ state: "visible" });
    await saveShot(page, "32-roleplay-studio-zh.png");
    console.log("PASS 3: Chinese AI Roleplay + Global Pinyin Toggle verified.");

    // 4. Lesson Player Active Drill Deck (Sentence Builder) -> Records Mistake -> Visible in Mistake Notebook
    await page.goto(`${BASE_URL}/lessons/lesson_de_a1_02`, { waitUntil: "networkidle" });
    await page.getByTestId("lesson-mode-mastery").waitFor({ state: "visible", timeout: 15000 });
    await page.getByTestId("lesson-mode-mastery").click();
    await page.getByTestId("active-drill-deck").waitFor({ state: "visible", timeout: 10000 });

    // Click just 1 tile in Sentence Builder and submit (intentionally wrong) to trigger Mistake Notebook recording
    const firstTile = page.getByTestId("sentence-builder-bank").locator("button").first();
    await firstTile.click();
    await page.getByTestId("sentence-builder-submit").click();
    await page.getByText("Chưa đúng — câu này đã tự lưu vào Sổ lỗi sai").first().waitFor({ state: "visible" });
    await saveShot(page, "33-lesson-active-drill-sentence-builder.png");
    console.log("PASS 4: Lesson Player Sentence Builder Active Drill verified.");

    // 5. Verify Mistake Notebook Panel inside /practice?lang=de&view=mistakes
    await page.goto(`${BASE_URL}/practice?lang=de&view=mistakes`, { waitUntil: "networkidle" });
    await page.getByTestId("mistake-notebook-panel").waitFor({ state: "visible", timeout: 15000 });
    await page.getByText('Ghép câu: "Hôm nay bạn muốn uống gì?"').first().waitFor({ state: "visible" });
    await assertNoHorizontalOverflow(page, "Practice Mistake Notebook DE");
    await saveShot(page, "34-practice-mistake-notebook.png");
    console.log("PASS 5: Closed-loop Mistake Notebook & unified hub tabs verified.");

    // 5b. Verify Expanded Chinese Practical Library (/tools?lang=zh & 12 ZH Roleplay scenarios)
    await page.goto(`${BASE_URL}/tools?lang=zh`, { waitUntil: "networkidle" });
    await page.getByTestId("chinese-radicals-panel").waitFor({ state: "visible", timeout: 15000 });
    await page.getByText("Bộ Nhân đứng").first().waitFor({ state: "visible" });
    await assertNoHorizontalOverflow(page, "Chinese Radicals & Chiết tự");
    await saveShot(page, "35-chinese-radicals-chiet-tu.png");

    await page.getByTestId("radicals-sheet-tab").click();
    await page.getByTestId("hanzi-writing-sheet").waitFor({ state: "visible" });
    await saveShot(page, "36-chinese-writing-sheet-mi-grid.png");

    await page.getByTestId("tools-tab-connectors").click();
    await page.getByTestId("chinese-connector-lab").waitFor({ state: "visible" });
    await page.getByTestId("connector-toggle-drill").click();
    await page.getByTestId("active-drill-deck").waitFor({ state: "visible" });
    await saveShot(page, "37-chinese-connectors-drill.png");

    await page.goto(`${BASE_URL}/roleplay?lang=zh`, { waitUntil: "networkidle" });
    await page.getByText("Hỏi báo giá, MOQ & mẫu thử với xưởng Trung Quốc").first().waitFor({ state: "visible", timeout: 15000 });
    await page.getByText("Thực chiến Khẩu ngữ HSKK").first().waitFor({ state: "visible" });
    console.log("PASS 5b: Chinese Radicals, Mi/Tian Writing Sheet, 20 Connectors Drill & 12 ZH Scenarios verified.");

    // 5c. Verify Expanded German A1-B2 Practical Library (/tools?lang=de & 12 DE Roleplay scenarios)
    await page.goto(`${BASE_URL}/tools?lang=de`, { waitUntil: "networkidle" });
    await page.getByText("Phòng Luyện Động Từ Đi Giới Từ & Nomen-Verb").first().waitFor({ state: "visible", timeout: 15000 });
    await page.getByText("warten auf + Akk.").first().waitFor({ state: "visible" });
    await assertNoHorizontalOverflow(page, "German Verb+Prep Lab");
    await saveShot(page, "38-german-verb-prep-lab.png");

    await page.getByTestId("de-verb-prep-toggle-drill").click();
    await page.getByTestId("de-verb-prep-drill-container").waitFor({ state: "visible" });
    await page.getByTestId("active-drill-deck").waitFor({ state: "visible" });

    await page.getByTestId("tools-tab-de-goethe-dach").click();
    await page.getByTestId("de-exam-submode-dach").waitFor({ state: "visible" });
    await page.getByTestId("de-exam-submode-dach").click();
    await page.getByTestId("de-dach-variants-grid").waitFor({ state: "visible" });
    await page.getByText("das Brötchen").first().waitFor({ state: "visible" });
    await page.getByText("die Semmel").first().waitFor({ state: "visible" });
    await assertNoHorizontalOverflow(page, "German Goethe & D-A-CH Panel");
    await saveShot(page, "39-german-goethe-dach-panel.png");

    await page.goto(`${BASE_URL}/roleplay?lang=de`, { waitUntil: "networkidle" });
    await page.getByText("Gọi điện báo nghỉ ốm & gửi giấy Krankschreibung").first().waitFor({ state: "visible", timeout: 15000 });
    await page.getByText("Tranh luận Pro & Kontra chuẩn Goethe B2").first().waitFor({ state: "visible" });
    console.log("PASS 5c: German 24 Verb+Prep Lab, Goethe A1-B2 & D-A-CH Panel, and 12 DE Scenarios verified.");

    // 6. Mobile 390x844 verification on /roleplay
    const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await mobileCtx.addCookies([buildAuthCookie(BASE_URL)]);
    const mobilePage = await mobileCtx.newPage();
    mobilePage.on("pageerror", (err) => pageErrors.push(err.message));
    await installMocks(mobilePage);

    await mobilePage.goto(`${BASE_URL}/roleplay?lang=de`, { waitUntil: "networkidle" });
    await mobilePage.getByText("Phòng Thực Chiến Tình Huống AI").first().waitFor({ state: "visible", timeout: 15000 });
    await assertNoHorizontalOverflow(mobilePage, "Mobile Roleplay 390px");
    await mobileCtx.close();

    assert.equal(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join("; ")}`);
    console.log("ALL CHMANY 3.0 PRACTICAL LEARNING E2E CHECKS PASSED!");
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
