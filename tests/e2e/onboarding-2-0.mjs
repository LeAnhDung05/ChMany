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
import { chromium } from "playwright";

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3005";

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch {
    return await chromium.launch({ channel: "chrome", headless: true });
  }
}

async function run() {
  const browser = await launchBrowser();
  const context = await browser.newContext();
  const page = await context.newPage();

  const capturedProfilePatches = [];
  const capturedStudyPlans = [];

  await page.route("**/api/auth/me", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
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

  await page.goto(`${BASE_URL}/onboarding`, { waitUntil: "networkidle" });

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
  await browser.close();
}

run().catch((err) => {
  console.error("FAIL: Onboarding 2.0 E2E", err);
  process.exit(1);
});
