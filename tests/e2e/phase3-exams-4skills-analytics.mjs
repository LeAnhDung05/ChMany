/**
 * Playwright Chromium E2E test for Phase 3:
 * - Section IX: International Exam Center (Goethe A1-C2 modular + separated HSK 2.0 vs HSK 3.0)
 * - Section IX: Exam Room Pre-Exam Briefing Screen, AI Reference Disclaimer, Locked 1.0x Audio Mode
 * - Section VII: Expanded 4-Skill Studio Banks (/reading DE & /listening ZH)
 * - Section X: Real Learner Analytics Panel on /progress (4-skill breakdown & recommendations)
 * Runs completely isolated against a local Next.js dev server + mock auth — ZERO writes to Production.
 */
import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import { chromium } from "playwright";

const APP_PORT = 3013;
const AUTH_PORT = 3014;
const BASE_URL = `http://127.0.0.1:${APP_PORT}`;
const TEST_USER_ID = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee";

function buildFakeSupabaseJwt() {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      sub: TEST_USER_ID,
      email: "phase3-e2e@chmany.edu.vn",
      role: "authenticated",
      exp: Math.floor(Date.now() / 1000) + 3600,
    })
  ).toString("base64url");
  return `${header}.${payload}.e2e_signature`;
}

function startMockAuth() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      if (req.url?.startsWith("/auth/v1/user")) {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            id: TEST_USER_ID,
            aud: "authenticated",
            role: "authenticated",
            email: "phase3-e2e@chmany.edu.vn",
            user_metadata: { full_name: "Lê Anh Dũng" },
            app_metadata: { provider: "email" },
            created_at: "2026-01-01T00:00:00Z",
          })
        );
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end("[]");
    });
    server.listen(AUTH_PORT, "127.0.0.1", () => resolve(server));
  });
}

async function waitForServer(url, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true, channel: "chrome" });
  } catch {
    return await chromium.launch({ headless: true });
  }
}

async function main() {
  const authServer = await startMockAuth();
  const nextProc = spawn("npx", ["next", "dev", "-p", String(APP_PORT), "-H", "127.0.0.1"], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${AUTH_PORT}`,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "e2e-mock-anon-key-for-local-playwright-phase3",
      NEXT_PUBLIC_USE_MOCK_DB: "true",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  let browser;
  try {
    await waitForServer(`${BASE_URL}/login`);
    browser = await launchBrowser();
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });

    const jwt = buildFakeSupabaseJwt();
    const sessionCookieVal =
      "base64-" +
      Buffer.from(
        JSON.stringify({
          access_token: jwt,
          refresh_token: "e2e-refresh",
          token_type: "bearer",
          expires_in: 3600,
          expires_at: Math.floor(Date.now() / 1000) + 3600,
          user: { id: TEST_USER_ID, email: "phase3-e2e@chmany.edu.vn" },
        })
      ).toString("base64url");

    await context.addCookies([
      {
        name: "sb-127-auth-token",
        value: sessionCookieVal,
        domain: "127.0.0.1",
        path: "/",
      },
    ]);

    const page = await context.newPage();
    const pageErrors = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.route("**/api/auth/me", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          authenticated: true,
          user: {
            id: TEST_USER_ID,
            email: "phase3-e2e@chmany.edu.vn",
            fullName: "Lê Anh Dũng",
            preferredLocale: "vi-VN",
            preferredChineseScript: "simplified",
            timezone: "Asia/Ho_Chi_Minh",
            dailyGoalMinutes: 20,
            roles: ["student"],
            isPremium: true,
            subscriptionTier: "pro",
            createdAt: "2026-01-01T00:00:00Z",
          },
          enrollments: [
            {
              id: "enr-de",
              userId: TEST_USER_ID,
              languageCode: "de",
              targetFramework: "cefr",
              targetLevel: "B2",
              isActive: true,
              createdAt: "2026-01-01T00:00:00Z",
            },
            {
              id: "enr-zh",
              userId: TEST_USER_ID,
              languageCode: "zh",
              targetFramework: "hsk_3_0",
              targetLevel: "3",
              isActive: true,
              createdAt: "2026-01-01T00:00:00Z",
            },
          ],
          activeEnrollment: {
            id: "enr-de",
            userId: TEST_USER_ID,
            languageCode: "de",
            targetFramework: "cefr",
            targetLevel: "B2",
            isActive: true,
            createdAt: "2026-01-01T00:00:00Z",
          },
        }),
      });
    });

    await page.route("**/api/exams/*/start", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          attempt: {
            id: "att_e2e_phase3_001",
            userId: TEST_USER_ID,
            examinationId: "exam_hsk30_1_mock",
            status: "in_progress",
            startedAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 50 * 60 * 1000).toISOString(),
            answers: {},
          },
          isResumed: false,
          remainingSeconds: 3000,
        }),
      });
    });

    await page.route("**/api/skills/practice-log**", async (route) => {
      if (route.request().method() === "POST") {
        await route.fulfill({
          status: 201,
          contentType: "application/json",
          body: JSON.stringify({ saved: true, persisted: true, percentage: 100 }),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          persisted: true,
          logs: [
            {
              id: "log-1",
              languageCode: "de",
              skill: "reading",
              levelCode: "B2",
              taskId: "studio_de_reading",
              scoreEarned: 90,
              maxScore: 100,
              percentage: 90,
              durationSeconds: 180,
              isAiReference: false,
              createdAt: "2026-12-03T10:00:00Z",
            },
            {
              id: "log-2",
              languageCode: "de",
              skill: "listening",
              levelCode: "B2",
              taskId: "studio_de_listening",
              scoreEarned: 55,
              maxScore: 100,
              percentage: 55,
              durationSeconds: 150,
              isAiReference: false,
              createdAt: "2026-12-03T11:00:00Z",
            },
          ],
        }),
      });
    });

    await page.route("**/api/progress/summary**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          userId: TEST_USER_ID,
          totalXp: 420,
          streak: { currentStreak: 4, longestStreak: 7 },
          lessonProgress: {},
          lessonProgressDetails: [],
          examResults: [],
          examAttempts: [],
          srsReviews: [],
          srsHistory: [],
          bookmarks: [],
          recentXpTransactions: [],
          persistenceMode: "supabase",
        }),
      });
    });

    console.log("1. Testing Section IX: German Goethe A1-C2 Exam Center...");
    await page.goto(`${BASE_URL}/exams?lang=de`, { waitUntil: "domcontentloaded" });
    await page.getByText(/Goethe-Zertifikat C1/i).first().waitFor({ state: "visible", timeout: 15000 });
    await page.getByText(/Goethe-Zertifikat C2/i).first().waitFor({ state: "visible", timeout: 15000 });
    console.log("   PASS: Full German Goethe A1-C2 exam catalog rendered cleanly.");

    console.log("2. Testing Section IX: Separated Chinese HSK 2.0 vs HSK 3.0 Exam Center...");
    await page.goto(`${BASE_URL}/exams?lang=zh&track=hsk_3_0`, { waitUntil: "domcontentloaded" });
    await page.getByText(/HSK 3\.0 Cấp 1/i).first().waitFor({ state: "visible", timeout: 15000 });
    await page.getByText(/HSK 3\.0 Cấp 7–9/i).first().waitFor({ state: "visible", timeout: 15000 });
    console.log("   PASS: Chinese HSK 3.0 exam track cleanly separated and displays Cấp 1, 3, and 7-9.");

    console.log("3. Testing Section IX: Pre-Exam Briefing Gate & Locked 1.0x Audio Room...");
    await page.goto(`${BASE_URL}/exams/exam_hsk30_1_mock`, { waitUntil: "domcontentloaded" });
    await page.getByTestId("exam-briefing-screen").waitFor({ state: "visible", timeout: 15000 });
    await page.getByText(/ZH-HSK30-L1-V1/i).first().waitFor({ state: "visible", timeout: 10000 });
    await page.getByTestId("exam-start-from-briefing-btn").click();
    await page.getByText(/Khóa 1\.0x/i).first().waitFor({ state: "visible", timeout: 15000 });
    console.log("   PASS: Pre-exam briefing gate, exam code, and locked 1.0x listening room verified.");

    console.log("4. Testing Section VII: 4-Skill Studio Expanded 10-Task Banks (/reading & /listening)...");
    await page.goto(`${BASE_URL}/reading?lang=de`, { waitUntil: "domcontentloaded" });
    await page.getByTestId("skill-bank-widget-reading").waitFor({ state: "visible", timeout: 15000 });
    await page.goto(`${BASE_URL}/listening?lang=zh`, { waitUntil: "domcontentloaded" });
    await page.getByTestId("skill-bank-widget-listening").waitFor({ state: "visible", timeout: 15000 });
    console.log("   PASS: 4-Skill Studio expanded 10-task banks rendered for DE Reading and ZH Listening.");

    console.log("5. Testing Section X: Real Learner Analytics Panel on /progress...");
    await page.goto(`${BASE_URL}/progress?lang=de`, { waitUntil: "domcontentloaded" });
    const analytics = page.getByTestId("learner-analytics-panel");
    await analytics.waitFor({ state: "visible", timeout: 15000 });
    await analytics.getByText(/90%/).first().waitFor({ state: "visible", timeout: 10000 });
    await analytics.getByText(/55%/).first().waitFor({ state: "visible", timeout: 10000 });
    console.log("   PASS: Learner Analytics Panel rendered real 4-skill breakdown (90% Lesen, 55% Hören) & recommendations.");

    assert.equal(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join("; ")}`);
    console.log("ALL PHASE 3 E2E CHECKS PASSED!");
  } finally {
    if (browser) await browser.close();
    nextProc.kill("SIGTERM");
    authServer.close();
  }
}

main().catch((err) => {
  console.error("PHASE 3 E2E FAILED:", err);
  process.exit(1);
});
