/**
 * Browser E2E Suite for 5-Step Guided Learning Loop (Playwright + Chromium)
 * Tests:
 *   1. P1-01: Daily language rotation on first load (no Zustand override) + manual switch before start
 *   2. P1-02: Language lock once today's 20-minute Guided Session has started
 *   3. Pause / Resume timer (elapsed clock freezes while paused, resumes monotonically)
 *   4. Session persistence & full page reload resume (Step 1 completed -> reload resumes at Step 2)
 *
 * Run against a local Next.js server:
 *   E2E_BASE_URL=http://127.0.0.1:3005 npm run test:e2e:learning-loop
 */
import assert from "node:assert/strict";
import http from "node:http";
import { chromium } from "playwright";

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3005";
const MOCK_AUTH_PORT = Number(process.env.E2E_MOCK_AUTH_PORT || 0);

function startMockSupabaseAuthServer(port) {
  if (!port) return null;
  const server = http.createServer((req, res) => {
    if (req.url?.startsWith("/auth/v1/user")) {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          id: "e2e-user-01",
          aud: "authenticated",
          role: "authenticated",
          email: "e2e@chmany.edu.vn",
          user_metadata: { full_name: "E2E Learner" },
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

async function run() {
  const mockAuthServer = await startMockSupabaseAuthServer(MOCK_AUTH_PORT);
  const browser = await launchBrowser();
  const context = await browser.newContext();

  // Provide Supabase-shaped auth cookie (3-segment JWT format) for the local E2E mock auth server
  const baseHost = new URL(BASE_URL).hostname;
  const dummyJwt =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." +
    Buffer.from(
      JSON.stringify({
        sub: "e2e-user-01",
        aud: "authenticated",
        role: "authenticated",
        email: "e2e@chmany.edu.vn",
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
        user: { id: "e2e-user-01", email: "e2e@chmany.edu.vn" },
      })
    ).toString("base64url");
  await context.addCookies([
    {
      name: "sb-127-auth-token",
      value: cookieValue,
      domain: baseHost,
      path: "/",
    },
  ]);

  const page = await context.newPage();

  // Stateful mock backend scoped strictly to this Playwright session (zero Production DB impact)
  const todayApiRequests = [];
  let activeSession = null;

  const makeTodayPayload = (requestedLang) => {
    const languageLockedForToday = Boolean(activeSession);
    const recommendedLanguage = "zh"; // Tuesday rotation recommends Chinese even when Zustand has DE!
    const selectedLanguage = activeSession
      ? activeSession.languageCode
      : (requestedLang || recommendedLanguage);

    return {
      localDate: "2026-12-01",
      timezone: "Asia/Ho_Chi_Minh",
      targetMinutes: 20,
      selectedLanguage,
      enrolledLanguages: ["de", "zh"],
      languageLockedForToday,
      lockedLanguageReasonVi: activeSession
        ? `Phiên 20 phút hôm nay đã cố định với ${
            activeSession.languageCode === "de" ? "Tiếng Đức" : "Tiếng Trung"
          } (mỗi ngày 1 phiên Guided chung 20 phút).`
        : null,
      rotation: {
        recommendedLanguage,
        localDate: "2026-12-01",
        timezone: "Asia/Ho_Chi_Minh",
        weekday: 2,
        isSundayChoice: false,
        reasonVi: "Lịch luân phiên Thứ 3 / 5 / 7: Hôm nay ưu tiên Tiếng Trung (20 phút).",
      },
      content:
        selectedLanguage === "zh"
          ? {
              contentType: "beginner_step",
              contentRef: "zh_b01_tones",
              titleVi: "Bước 1/12: 4 thanh điệu tiếng Trung & Thanh nhẹ",
              subtitleVi: "Làm chủ 4 thanh điệu cơ bản và thanh nhẹ",
              estimatedMinutes: 10,
              levelLabel: "Nhập môn Trung (Số 0)",
              courseTitle: "Lộ trình 12 bước Tiếng Trung từ Số 0",
              freeLearningHref: "/beginner?lang=zh",
              isResumed: false,
            }
          : {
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
      session: activeSession,
    };
  };

  await page.route("**/api/auth/me", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        authenticated: true,
        user: {
          id: "e2e-user-01",
          email: "e2e@chmany.edu.vn",
          fullName: "E2E Learner",
          roles: ["student"],
          preferredLocale: "vi-VN",
          preferredChineseScript: "simplified",
          timezone: "Asia/Ho_Chi_Minh",
          createdAt: "2026-12-01T00:00:00Z",
        },
        enrollments: [
          {
            id: "enr_de",
            userId: "e2e-user-01",
            languageCode: "de",
            targetFramework: "cefr",
            targetLevel: "A1",
            isActive: true,
          },
          {
            id: "enr_zh",
            userId: "e2e-user-01",
            languageCode: "zh",
            targetFramework: "hsk_legacy",
            targetLevel: "HSK 1",
            isActive: true,
          },
        ],
      }),
    });
  });

  await page.route("**/api/progress/summary", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        totalXp: 0,
        streak: { currentStreak: 0, longestStreak: 0, lastActiveDate: null },
        lessonProgress: {},
        lessonProgressDetails: [],
        bookmarks: [],
        examResults: [],
      }),
    });
  });

  await page.route("**/api/srs/queue**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ queue: [] }),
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
          updatedAt: "2026-12-02T00:00:00Z",
        },
        settings: { dailyGoalMinutes: 20, showOnLeaderboard: true },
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

  await page.route("**/api/learning-loop/today**", async (route) => {
    const url = new URL(route.request().url());
    const lang = url.searchParams.get("language");
    todayApiRequests.push(url.search);
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(makeTodayPayload(lang)),
    });
  });

  await page.route("**/api/learning-loop/sessions", async (route) => {
    const body = route.request().postDataJSON();
    if (!activeSession) {
      const nowIso = new Date().toISOString();
      activeSession = {
        id: "55555555-5555-4555-8555-555555555555",
        userId: "e2e-user-01",
        localDate: "2026-12-01",
        timezone: "Asia/Ho_Chi_Minh",
        languageCode: body.languageCode || "zh",
        contentType: body.contentType || "beginner_step",
        contentRef: body.contentRef || (body.languageCode === "de" ? "de_b01_alphabet" : "zh_b01_tones"),
        status: "in_progress",
        targetMinutes: body.targetMinutes || 20,
        elapsedSeconds: 0,
        steps: {
          learn: { status: "pending", completedAt: null, durationSeconds: 0 },
          listen: { status: "pending", completedAt: null, durationSeconds: 0 },
          understand: { status: "pending", completedAt: null, durationSeconds: 0 },
          practice: { status: "pending", completedAt: null, durationSeconds: 0 },
          recall: { status: "pending", completedAt: null, durationSeconds: 0 },
        },
        idempotencyKey: "guided:2026-12-01",
        xpAwarded: 0,
        xpRewardStatus: "pending",
        startedAt: nowIso,
        lastActiveAt: nowIso,
        completedAt: null,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({ success: true, created: true, languageLocked: true, session: activeSession }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ success: true, created: false, languageLocked: true, session: activeSession }),
    });
  });

  await page.route("**/api/learning-loop/sessions/*", async (route) => {
    if (route.request().method() === "PATCH" && activeSession) {
      const body = route.request().postDataJSON();
      const nowIso = new Date().toISOString();
      if (body.stepKey && body.stepStatus) {
        activeSession.steps[body.stepKey] = {
          status: body.stepStatus,
          completedAt: body.stepStatus === "completed" ? nowIso : null,
          durationSeconds: body.stepDurationSeconds ?? 10,
        };
      }
      if (typeof body.elapsedSeconds === "number") {
        activeSession.elapsedSeconds = Math.max(activeSession.elapsedSeconds, body.elapsedSeconds);
      }
      activeSession.lastActiveAt = nowIso;
      activeSession.updatedAt = nowIso;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, session: activeSession }),
      });
      return;
    }
    await route.continue();
  });

  // Pre-seed Zustand auth-store in localStorage with persisted activeLanguage = "de"
  // so we prove P1-01: Dashboard does NOT let stale Zustand "de" overwrite server rotation "zh"!
  await page.addInitScript(() => {
    localStorage.setItem(
      "chmany-auth-session",
      JSON.stringify({
        state: {
          activeLanguage: "de",
        },
        version: 0,
      })
    );
  });

  const parseClockSeconds = (text) => {
    const m = text.match(/(\d{2}):(\d{2})/);
    if (!m) return -1;
    return Number(m[1]) * 60 + Number(m[2]);
  };

  try {
    // 1. P1-01: Dashboard first load honors server rotation ("zh"), NOT stale Zustand ("de")
    await page.goto(`${BASE_URL}/dashboard`, { waitUntil: "networkidle" });
    await page.waitForSelector("text=Hôm nay học 20 phút", { timeout: 10000 });
    assert.ok(todayApiRequests.length >= 1, "Expected /api/learning-loop/today to be called");
    assert.equal(
      todayApiRequests[0],
      "",
      `First /api/learning-loop/today call must NOT include ?language= override, got "${todayApiRequests[0]}"`
    );

    const zhBtnOnDash = page.locator('button[aria-pressed="true"]', { hasText: "Tiếng Trung" }).first();
    assert.equal(await zhBtnOnDash.count(), 1, "Expected server-recommended Tiếng Trung to be active on first load");
    console.log("PASS: P1-01 Dashboard first load honors server rotation (zh) without Zustand (de) overwrite");

    // Explicit manual switch inside TodayLearningPanel's DailyLanguagePicker -> sends ?language=de
    const deBtnOnDash = page.locator('button[aria-pressed="false"]', { hasText: "Tiếng Đức" }).first();
    await deBtnOnDash.click();
    await page.waitForSelector("text=Bảng chữ cái tiếng Đức", { timeout: 10000 });
    assert.ok(
      todayApiRequests.includes("?language=de"),
      `Expected explicit ?language=de after manual click, got ${JSON.stringify(todayApiRequests)}`
    );
    console.log("PASS: P1-01 Manual language override sends ?language=de only on explicit user click");

    // 2. P1-02: Start Guided Session -> language locks for today
    await page.locator('a[href^="/learning-loop"]', { hasText: "Bắt đầu phiên học 20 phút" }).first().click();
    await page.waitForURL("**/learning-loop**", { timeout: 10000 });
    await page.waitForSelector("text=Bước 1/5: Học", { timeout: 10000 });
    await page.waitForSelector("text=Ngôn ngữ phiên hôm nay (đã cố định)", { timeout: 10000 });
    const lockedZhBtn = page.locator("button:disabled", { hasText: "Tiếng Trung" }).first();
    assert.equal(await lockedZhBtn.count(), 1, "Expected other language toggle to be disabled once session started");
    console.log("PASS: P1-02 Guided session starts and locks today's language");

    // 3. Pause / Resume timer verification
    const clockLocator = page.locator('[title*="Thời gian là gợi ý mềm"]').first();
    const t0 = parseClockSeconds(await clockLocator.innerText());
    await page.waitForTimeout(2200);
    const t1 = parseClockSeconds(await clockLocator.innerText());
    assert.ok(t1 > t0, `Expected timer to advance while running (${t0} -> ${t1})`);

    await page.locator("button", { hasText: "Tạm dừng" }).first().click();
    await page.waitForSelector("text=Phiên học đang tạm dừng", { timeout: 5000 });
    const pausedTime = parseClockSeconds(await clockLocator.innerText());
    await page.waitForTimeout(2200);
    const afterWaitPausedTime = parseClockSeconds(await clockLocator.innerText());
    assert.equal(
      afterWaitPausedTime,
      pausedTime,
      `Expected timer to stay frozen while paused (${pausedTime} vs ${afterWaitPausedTime})`
    );

    await page.locator("button", { hasText: "Tiếp tục phiên học ngay" }).first().click();
    await page.waitForTimeout(2200);
    const resumedTime = parseClockSeconds(await clockLocator.innerText());
    assert.ok(
      resumedTime > afterWaitPausedTime,
      `Expected timer to resume monotonically (${afterWaitPausedTime} -> ${resumedTime})`
    );
    console.log(
      `PASS: Pause/Resume timer verified (t0=${t0}s -> running=${t1}s -> paused=${pausedTime}s/${afterWaitPausedTime}s -> resumed=${resumedTime}s)`
    );

    // 4. Complete Step 1 -> full browser reload -> resumes directly at Step 2 with Step 1 completed
    await page.locator("button", { hasText: "Tôi đã xem, sang bước Nghe" }).first().click();
    await page.waitForSelector("text=Bước 2/5: Nghe", { timeout: 10000 });
    assert.equal(activeSession.steps.learn.status, "completed");

    await page.reload({ waitUntil: "networkidle" });
    await page.waitForSelector("text=Bước 2/5: Nghe", { timeout: 10000 });
    const step2Current = page.locator('button[aria-current="step"]', { hasText: "Nghe" });
    assert.equal(await step2Current.count(), 1, "Expected reload to resume directly on Step 2 (Nghe)");
    console.log("PASS: Session persistence & reload resumes cleanly at Step 2 with Step 1 completed");

    console.log("ALL 4 GUIDED LEARNING LOOP BROWSER E2E TESTS PASSED.");
  } finally {
    await browser.close();
    if (mockAuthServer) {
      mockAuthServer.close();
    }
  }
}

run().catch((err) => {
  console.error("GUIDED LEARNING LOOP E2E FAILED:", err);
  process.exit(1);
});
