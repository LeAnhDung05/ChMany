/**
 * Playwright Chromium E2E test for Phase 1 (Smart Flashcard 3-tier grading,
 * Expanded German B2 + Chinese HSK 3-4/TOCFL Band B vocabulary,
 * 60s Reflex Quiz filters, and Expanded Grammar).
 * Runs completely isolated against a local Next.js dev server + mock auth — ZERO writes to Production.
 */
import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import { chromium } from "playwright";

const APP_PORT = 3009;
const AUTH_PORT = 3010;
const BASE_URL = `http://127.0.0.1:${APP_PORT}`;
const TEST_USER_ID = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";

function buildFakeSupabaseJwt() {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      sub: TEST_USER_ID,
      email: "e2e-phase1@chmany.edu.vn",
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
            email: "e2e-phase1@chmany.edu.vn",
            user_metadata: { full_name: "E2E Phase 1 Learner" },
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
    await new Promise((r) => setTimeout(r, 500));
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
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "e2e-mock-anon-key-for-local-playwright-phase1",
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
          user: { id: TEST_USER_ID, email: "e2e-phase1@chmany.edu.vn" },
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
            email: "e2e-phase1@chmany.edu.vn",
            fullName: "E2E Phase 1 Learner",
            preferredLocale: "vi-VN",
            preferredChineseScript: "simplified",
            timezone: "Asia/Ho_Chi_Minh",
            dailyGoalMinutes: 20,
            roles: ["student"],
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

    await page.route("**/api/vocabulary/reviews**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ reviews: [], dueCount: 0 }),
      });
    });

    await page.route("**/api/vocabulary/bookmarks**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ bookmarkIds: [] }),
      });
    });

    console.log("1. Testing /vocabulary Smart Flashcard 3-tier grading + German B2 expansion...");
    await page.goto(`${BASE_URL}/vocabulary?lang=de&level=B2`, { waitUntil: "networkidle" });

    // Verify Smart Flashcard renders German B2 cards & 3-tier meaning recall
    const input = page.getByTestId("smart-flashcard-meaning-input");
    await input.waitFor({ state: "visible", timeout: 20000 });

    // Submit a clearly wrong meaning -> must show "Chưa đúng" and increment "Cần ôn lại: 1"
    await input.fill("một đáp án hoàn toàn sai xyz");
    await page.getByTestId("smart-flashcard-check-btn").click();
    const feedback = page.getByTestId("smart-flashcard-feedback");
    await feedback.waitFor({ state: "visible", timeout: 10000 });
    const fbText = (await feedback.textContent()) || "";
    assert.ok(fbText.includes("Chưa đúng"), `Expected wrong feedback, got: ${fbText}`);
    await page.getByText(/Cần ôn lại:\s*1/).waitFor({ state: "visible", timeout: 10000 });
    console.log("   PASS: Wrong meaning shows 3-tier feedback and queues into missed-review list.");

    // Switch to Dictionary tab and confirm >= 100 German B2 words loaded with Inventory Stats
    await page.getByRole("tab", { name: /Kho từ vựng/i }).click();
    const deStatsEl = page.getByText(/Thống kê bộ lọc \(\d+\/\d+ từ\):/);
    await deStatsEl.waitFor({ state: "visible", timeout: 10000 });
    const deStatsText = (await deStatsEl.textContent()) || "";
    const deMatch = deStatsText.match(/\((\d+)\/(\d+) từ\)/);
    const deCount = deMatch ? parseInt(deMatch[1], 10) : 0;
    assert.ok(deCount >= 100 && deCount <= 120, `Expected filtered German B2 subset (100..120), got: ${deStatsText}`);
    console.log(`   PASS: Dictionary tab loaded German B2 words + live inventory stats (${deStatsText.trim()}).`);

    console.log("2. Testing /vocabulary Chinese HSK 3.0 Level 3 expansion...");
    await page.goto(`${BASE_URL}/vocabulary?lang=zh&track=hsk_3_0&level=3`, { waitUntil: "networkidle" });
    await page.getByRole("tab", { name: /Kho từ vựng/i }).click();
    const zhStatsEl = page.getByText(/Thống kê bộ lọc \(\d+\/\d+ từ\):/);
    await zhStatsEl.waitFor({ state: "visible", timeout: 10000 });
    const zhStatsText = (await zhStatsEl.textContent()) || "";
    const zhMatch = zhStatsText.match(/\((\d+)\/(\d+) từ\)/);
    assert.ok(zhMatch && parseInt(zhMatch[1], 10) >= 50, `Expected >= 50 ZH HSK 3 words, got: ${zhStatsText}`);
    console.log(`   PASS: Chinese HSK 3.0 Level 3 loaded cleanly (${zhStatsText.trim()}).`);

    console.log("3. Testing /speed-quiz expanded pool & Phase 1 filters...");
    await page.goto(`${BASE_URL}/speed-quiz?lang=de`, { waitUntil: "networkidle" });
    const poolCountEl = page.getByTestId("speed-quiz-pool-count");
    await poolCountEl.waitFor({ state: "visible", timeout: 15000 });
    const poolCountText = (await poolCountEl.textContent()) || "";
    const countNum = parseInt(poolCountText, 10);
    assert.ok(countNum >= 890, `Expected >= 890 DE words in Speed Quiz, got ${poolCountText}`);
    console.log(`   PASS: Speed Quiz loaded expanded German pool (${poolCountText}).`);

    console.log("4. Testing /grammar expanded German B2 & Chinese HSK 3-4 topics...");
    await page.goto(`${BASE_URL}/grammar?lang=de&level=B2`, { waitUntil: "networkidle" });
    await page.getByText(/Danh từ hóa trong văn phong học thuật B2/i).waitFor({ state: "visible", timeout: 15000 });
    await page.goto(`${BASE_URL}/grammar?lang=zh&track=hsk_3_0&level=3`, { waitUntil: "networkidle" });
    await page.getByText(/Bổ ngữ kết quả trong tiếng Trung/i).waitFor({ state: "visible", timeout: 15000 });
    console.log("   PASS: Expanded German B2 & Chinese HSK 3 grammar topics rendered cleanly.");

    assert.equal(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join("; ")}`);
    console.log("ALL PHASE 1 E2E CHECKS PASSED!");
  } finally {
    if (browser) await browser.close();
    nextProc.kill("SIGTERM");
    authServer.close();
  }
}

main().catch((err) => {
  console.error("PHASE 1 E2E FAILED:", err);
  process.exit(1);
});
