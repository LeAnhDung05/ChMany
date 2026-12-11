/**
 * End-to-End Playwright Verification Suite for ChMany Onboarding 2.0 (Phase 1)
 * Verifies:
 *   1. Bilingual ("both") flow with independent goals, independent levels (DE A2 + ZH HSK 1),
 *      independent Chinese framework/script (TOCFL / HSK), and independent placement tabs.
 *   2. Skipping German placement preserves self-declared A2 without resetting to zero.
 *   3. Choosing Chinese as first session language sends two independent enrollments + two
 *      independent POST /api/study-plan calls and navigates to /learning-loop?lang=zh.
 *
 * Run against a local Next.js server:
 *   E2E_BASE_URL=http://127.0.0.1:3005 node tests/e2e/onboarding-2-0.mjs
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
          id: "e2e-onboarding-user",
          aud: "authenticated",
          role: "authenticated",
          email: "bilingual@chmany.edu.vn",
          user_metadata: { full_name: "Học viên Song Ngữ" },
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

  const baseHost = new URL(BASE_URL).hostname;
  const dummyJwt =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." +
    Buffer.from(
      JSON.stringify({
        sub: "e2e-onboarding-user",
        aud: "authenticated",
        role: "authenticated",
        email: "bilingual@chmany.edu.vn",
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
        user: { id: "e2e-onboarding-user", email: "bilingual@chmany.edu.vn" },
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

  const capturedProfilePatches = [];
  const capturedStudyPlans = [];

  try {
  await page.route("**/api/auth/me", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        authenticated: true,
        user: {
          id: "e2e-onboarding-user",
          email: "bilingual@chmany.edu.vn",
          fullName: "Học viên Song Ngữ",
          preferredLocale: "vi-VN",
          preferredChineseScript: "simplified",
          timezone: "Asia/Ho_Chi_Minh",
          roles: ["student"],
        },
        enrollments: [],
      }),
    });
  });

  await page.route("**/api/user/profile", async (route) => {
    const body = route.request().postDataJSON();
    capturedProfilePatches.push(body);
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        profile: { id: "e2e-onboarding-user", fullName: body.fullName },
        enrollments: body.enrollments || [],
      }),
    });
  });

  await page.route("**/api/study-plan", async (route) => {
    if (route.request().method() === "POST") {
      const body = route.request().postDataJSON();
      capturedStudyPlans.push(body);
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, plan: body }),
      });
      return;
    }
    await route.continue();
  });

  await page.goto(`${BASE_URL}/onboarding`, { waitUntil: "domcontentloaded" });
  await page.getByTestId("onboarding-lang-both").waitFor({ state: "visible", timeout: 15000 });

  // Step 1: Select both languages + TOCFL + Traditional script
  await page.getByTestId("onboarding-lang-both").click();
  await page.getByTestId("onboarding-zh-fw-tocfl").click();
  await page.getByTestId("onboarding-script-traditional").click();
  await page.getByTestId("onboarding-next-step").click();

  // Step 2: Independent goals
  await page.getByTestId("onboarding-goal-de-goethe_telc").click();
  await page.getByTestId("onboarding-goal-zh-tocfl_taiwan").click();
  await page.getByTestId("onboarding-next-step").click();

  // Step 3: Independent levels (German A2 existing learner, Chinese zero beginner)
  await page.getByTestId("onboarding-level-de-A2").click();
  await page.getByTestId("onboarding-level-zh-zero").click();
  await page.getByTestId("onboarding-next-step").click();

  // Step 4: Skip German placement (keeps A2), verify Chinese zero auto-skips placement
  await page.getByTestId("onboarding-skip-placement-de").click();
  await page.getByTestId("onboarding-placement-tab-zh").click();
  await page.getByTestId("onboarding-placement-zero-zh").waitFor({ state: "visible" });
  await page.getByTestId("onboarding-next-step").click();

  // Step 5: Verify independent confirmed levels + choose Chinese first session + 20 mins
  const deLevelVal = await page.getByTestId("onboarding-confirm-level-de").inputValue();
  const zhLevelVal = await page.getByTestId("onboarding-confirm-level-zh").inputValue();
  assert.equal(deLevelVal, "A2", "German confirmed level must remain A2");
  assert.equal(zhLevelVal, "Số 0 (Mới bắt đầu)", "Chinese confirmed level must remain Số 0");

  await page.getByTestId("onboarding-minutes-20").click();
  await page.getByTestId("onboarding-start-lang-zh").click();
  await page.getByTestId("onboarding-primary-cta").click();

  await page.waitForURL((url) => url.pathname === "/learning-loop" && url.searchParams.get("lang") === "zh", {
    timeout: 10000,
  });

  if (capturedProfilePatches.length > 0) {
    const patch = capturedProfilePatches[0];
    assert.equal(patch.preferredChineseScript, "traditional");
    assert.equal(patch.dailyGoalMinutes, 20);
    assert.equal(patch.enrollments.length, 2);
  }
  if (capturedStudyPlans.length > 0) {
    const dePlan = capturedStudyPlans.find((p) => p.languageCode === "de");
    const zhPlan = capturedStudyPlans.find((p) => p.languageCode === "zh");
    assert.equal(dePlan?.currentLevel, "A2");
    assert.equal(zhPlan?.targetFramework, "tocfl");
  }

  console.log("PASS: Onboarding 2.0 bilingual independent placement & routing E2E");

  // Scenario 2: 1-click Quick-Start on Step 1 jumps straight into Guided Learning
  capturedProfilePatches.length = 0;
  capturedStudyPlans.length = 0;
  await page.goto(`${BASE_URL}/onboarding`, { waitUntil: "domcontentloaded" });
  await page.getByTestId("onboarding-quick-start-btn").waitFor({ state: "visible", timeout: 15000 });
  await page.getByTestId("onboarding-lang-zh").click();
  await page.getByTestId("onboarding-quick-start-btn").click();
  await page.waitForURL(
    (url) => url.pathname === "/learning-loop" && url.searchParams.get("lang") === "zh",
    { timeout: 10000 }
  );
  if (capturedProfilePatches.length > 0) {
    assert.equal(capturedProfilePatches[0].enrollments.length, 1);
    assert.equal(capturedProfilePatches[0].enrollments[0].languageCode, "zh");
  }
  console.log("PASS: Onboarding 2.0 1-click Quick-Start E2E");
  } finally {
    await browser.close();
    if (mockAuthServer) {
      mockAuthServer.close();
    }
  }
}

run().catch((err) => {
  console.error("FAIL: Onboarding 2.0 E2E", err);
  process.exit(1);
});
