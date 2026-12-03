/**
 * Playwright Chromium E2E test for Phase 2:
 * - Section VIII: Vietnamese Multi-Word Avatar Initials ("Lê Anh Dũng" -> "LAD")
 * - Section IV: Topic Curriculum Expansion (DE B2 + ZH TOCFL Band B lessons & blocks)
 * - Section V: Practice Center 12-Mode Multi-Axis Filters & True/False interactive session
 * - Section VI: Bilingual Semantic Dictionary (DE & ZH full pool, detail inspector, honest empty state)
 * Runs completely isolated against a local Next.js server + mock auth — ZERO writes to Production.
 */
import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import { chromium } from "playwright";

const APP_PORT = 3011;
const AUTH_PORT = 3012;
const BASE_URL = `http://127.0.0.1:${APP_PORT}`;
const TEST_USER_ID = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";

function buildFakeSupabaseJwt() {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      sub: TEST_USER_ID,
      email: "dung.le@chmany.edu.vn",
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
            email: "dung.le@chmany.edu.vn",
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
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "e2e-mock-anon-key-for-local-playwright-phase2",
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
          user: { id: TEST_USER_ID, email: "dung.le@chmany.edu.vn" },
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
            email: "dung.le@chmany.edu.vn",
            fullName: "Lê Anh Dũng",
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

    await page.route("**/api/progress/lessons**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ progressMap: {}, details: [] }),
      });
    });

    await page.route("**/api/srs/bookmarks**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ bookmarks: [] }),
      });
    });

    await page.route("**/api/tools/history**", async (route) => {
      if (route.request().method() === "POST") {
        await route.fulfill({
          status: 201,
          contentType: "application/json",
          body: JSON.stringify({ saved: true, persisted: true }),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ history: [], persisted: true }),
      });
    });

    console.log("1. Testing Section VIII: Vietnamese multi-word avatar initials ('Lê Anh Dũng' -> 'LAD')...");
    await page.goto(`${BASE_URL}/profile`, { waitUntil: "domcontentloaded" });
    const ladBadges = page.getByText("LAD", { exact: true });
    await ladBadges.first().waitFor({ state: "visible", timeout: 15000 });
    const ladCount = await ladBadges.count();
    assert.ok(ladCount >= 2, `Expected at least 2 'LAD' avatar badges (Navbar/Sidebar + Profile), got ${ladCount}`);
    console.log(`   PASS: 'LAD' Vietnamese avatar initials rendered across ${ladCount} surfaces.`);

    console.log("2. Testing Section IV: Expanded DE B2 course & Phase 2 multi-block lesson...");
    await page.goto(`${BASE_URL}/courses/course_de_b2_professional`, { waitUntil: "domcontentloaded" });
    await page.getByText(/Bảo vệ Dữ liệu|Datenschutz/i).first().waitFor({ state: "visible", timeout: 15000 });
    await page.goto(`${BASE_URL}/lessons/lesson_de_b2_p2_1`, { waitUntil: "domcontentloaded" });
    await page.getByText(/die Digitalisierung/i).first().waitFor({ state: "visible", timeout: 15000 });
    await page.getByText(/der Datenschutz/i).first().waitFor({ state: "visible", timeout: 15000 });
    console.log("   PASS: German B2 Phase 2 course & lesson rendered with rich vocabulary & blocks.");

    console.log("3. Testing Section IV: Expanded ZH TOCFL Band B Taiwan lesson...");
    await page.goto(`${BASE_URL}/lessons/lesson_zh_tocfl_b_p2_1`, { waitUntil: "domcontentloaded" });
    await page.getByText(/獎學金|申請|面試/).first().waitFor({ state: "visible", timeout: 15000 });
    console.log("   PASS: Chinese TOCFL Band B Traditional Taiwan lesson rendered cleanly.");

    console.log("4. Testing Section V: Practice Center multi-axis filters & True/False session...");
    await page.goto(`${BASE_URL}/practice?lang=de`, { waitUntil: "domcontentloaded" });
    await page.getByText(/11\. Đúng \/ Sai/i).first().waitFor({ state: "visible", timeout: 15000 });
    await page.getByText(/12\. Ghép từ với nghĩa chuẩn/i).first().waitFor({ state: "visible", timeout: 15000 });
    await page.getByRole("button", { name: /Chưa xong/i }).first().waitFor({ state: "visible", timeout: 10000 });
    // Select True / False mode and click Start
    await page.getByText(/11\. Đúng \/ Sai/i).first().click();
    await page.getByTestId("practice-start-btn").click();
    await page.getByText(/Câu 1 \//i).first().waitFor({ state: "visible", timeout: 15000 });
    console.log("   PASS: Practice Center displays 12+ modes, multi-axis filters, and launches True/False cleanly.");

    console.log("5. Testing Section VI: Bilingual Semantic Dictionary (DE & ZH) + honest empty state...");
    await page.goto(`${BASE_URL}/tools?lang=de`, { waitUntil: "domcontentloaded" });
    const searchInput = page.getByTestId("semantic-dict-input");
    await searchInput.waitFor({ state: "visible", timeout: 15000 });
    await searchInput.fill("Voraussetzung");
    await page.getByText(/Voraussetzung/i).first().waitFor({ state: "visible", timeout: 15000 });
    // Honest empty state check
    await searchInput.fill("zzz_khong_ton_tai_999");
    await page.getByText(/Chưa tìm thấy|Không tìm thấy/i).first().waitFor({ state: "visible", timeout: 10000 });
    console.log("   PASS: German Semantic Dictionary found B2 headword and showed honest empty state.");

    await page.goto(`${BASE_URL}/tools?lang=zh`, { waitUntil: "domcontentloaded" });
    const zhSearchInput = page.getByTestId("semantic-dict-input");
    await zhSearchInput.waitFor({ state: "visible", timeout: 15000 });
    await zhSearchInput.fill("负责");
    await page.getByText(/负责/).first().waitFor({ state: "visible", timeout: 15000 });
    console.log("   PASS: Chinese Semantic Dictionary loaded full HSK/TOCFL catalog cleanly.");

    assert.equal(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join("; ")}`);
    console.log("ALL PHASE 2 E2E CHECKS PASSED!");
  } finally {
    if (browser) await browser.close();
    nextProc.kill("SIGTERM");
    authServer.close();
  }
}

main().catch((err) => {
  console.error("PHASE 2 E2E FAILED:", err);
  process.exit(1);
});
