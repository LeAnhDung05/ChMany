import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3005";
const MOCK_AUTH_PORT = Number(process.env.E2E_MOCK_AUTH_PORT || 3999);
const SCREENSHOT_DIR = process.env.E2E_SCREENSHOT_DIR || "";

function buildAuthCookie(baseUrl) {
  const url = new URL(baseUrl);
  const dummyJwt =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." +
    Buffer.from(
      JSON.stringify({
        sub: "e2e-admin-user",
        aud: "authenticated",
        role: "authenticated",
        email: "admin@chmany.test",
        exp: Math.floor(Date.now() / 1000) + 7200,
      })
    ).toString("base64url") +
    ".e2e_mock_signature";
  const fakeSession = {
    access_token: dummyJwt,
    refresh_token: "e2e-admin-refresh-token",
    expires_in: 7200,
    expires_at: Math.floor(Date.now() / 1000) + 7200,
    token_type: "bearer",
    user: {
      id: "e2e-admin-user",
      email: "admin@chmany.test",
      user_metadata: { full_name: "Admin Biên Tập", role: "admin" },
      app_metadata: { role: "admin" },
    },
  };
  return {
    name: "sb-127-auth-token",
    value: `base64-${Buffer.from(JSON.stringify(fakeSession)).toString("base64url")}`,
    domain: url.hostname,
    path: "/",
    httpOnly: false,
    secure: false,
    sameSite: "Lax",
  };
}

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch {
    return await chromium.launch({ channel: "chrome", headless: true });
  }
}

function startMockSupabaseAuthServer(port) {
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || "/", `http://127.0.0.1:${port}`);
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }
    if (reqUrl.pathname === "/auth/v1/user") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          id: "e2e-admin-user",
          email: "admin@chmany.test",
          role: "authenticated",
          user_metadata: { full_name: "Admin Biên Tập", role: "admin" },
          app_metadata: { role: "admin" },
        })
      );
      return;
    }
    if (reqUrl.pathname.startsWith("/rest/v1/user_roles")) {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify([{ role: "admin" }]));
      return;
    }
    if (reqUrl.pathname.startsWith("/rest/v1/profiles")) {
      const accept = String(req.headers.accept || "");
      const profile = {
        id: "e2e-admin-user",
        email: "admin@chmany.test",
        full_name: "Admin Biên Tập",
        role: "admin",
        active_language: "zh",
        onboarding_completed: true,
      };
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(accept.includes("vnd.pgrst.object") ? profile : [profile]));
      return;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify([]));
  });
  return new Promise((resolve, reject) => {
    server.on("error", reject);
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

async function saveShot(page, name) {
  if (!SCREENSHOT_DIR) return;
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const target = path.join(SCREENSHOT_DIR, name);
  await page.screenshot({ path: target, fullPage: true });
  console.log(`SCREENSHOT: ${target}`);
}

async function run() {
  const mockAuth = await startMockSupabaseAuthServer(MOCK_AUTH_PORT);
  const browser = await launchBrowser();
  const pageErrors = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addCookies([buildAuthCookie(BASE_URL)]);
    const page = await context.newPage();
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.route("**/api/user/profile", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          user: {
            id: "e2e-admin-user",
            email: "admin@chmany.test",
            fullName: "Admin Biên Tập",
            role: "admin",
            roles: ["admin"],
            activeLanguage: "zh",
            onboardingCompleted: true,
          },
        }),
      });
    });

    await page.goto(`${BASE_URL}/admin/vocabulary`, { waitUntil: "networkidle" });
    await page.getByTestId("admin-vocab-tab-staging").waitFor({ state: "visible", timeout: 20000 });
    await page.getByTestId("admin-vocab-tab-staging").click();

    await page.getByTestId("open-vocabulary-staging-panel").waitFor({ state: "visible", timeout: 15000 });
    await page.getByText("HearMandarin HSK 3.0").first().waitFor({ state: "visible" });
    await page.getByText("Shiberu Frequency").first().waitFor({ state: "visible" });
    await page.getByText("CC BY 4.0").first().waitFor({ state: "visible" });

    // Capture main Open Vocabulary Staging workbench
    await saveShot(page, "40-admin-open-vocab-staging.png");

    // Search for Chinese entry '和' (which has archaic '咊' variant in HearMandarin)
    await page.getByTestId("staging-search-input").fill("和");
    await page.waitForTimeout(400);
    await page.getByText("(咊)").first().waitFor({ state: "visible", timeout: 10000 });

    // Open inline editorial review modal for '和'
    const reviewBtn = page.locator("tr", { hasText: "(咊)" }).getByRole("button", { name: /Soát & Duyệt/i }).first();
    await reviewBtn.click();
    await page.getByTestId("staging-review-modal").waitFor({ state: "visible" });

    // Verify archaic traditional fix suggestion and apply 1-click fix
    await page.getByRole("button", { name: /Đổi sang “和”/i }).click();
    assert.equal(await page.getByTestId("review-input-zh-traditional").inputValue(), "和");

    // Fill Vietnamese meaning & save as Verified
    await page.getByTestId("review-input-translation-vi").fill("và; cùng với");
    await page.getByTestId("staging-save-verified-btn").click();
    await page.getByTestId("staging-review-feedback").waitFor({ state: "visible", timeout: 10000 });
    await page.getByText(/Đã lưu kiểm duyệt/i).first().waitFor({ state: "visible" });

    await saveShot(page, "41-admin-open-vocab-review-modal.png");

    assert.equal(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join("; ")}`);
    console.log("PASS: Admin Open Vocabulary Staging Workbench, Archaic Traditional 1-Click Fix & PATCH Review verified!");
    await context.close();
  } finally {
    await browser.close();
    mockAuth.close();
    // Clean up temporary editorial overlay created by E2E test
    const overlayFile = path.resolve(
      process.cwd(),
      "content/data/open-vocabulary/reports/editorial-reviews.json"
    );
    if (fs.existsSync(overlayFile)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(overlayFile, "utf-8"));
        for (const [key, val] of Object.entries(parsed)) {
          if (val && val.reviewedBy === "admin@chmany.test") {
            delete parsed[key];
          }
        }
        fs.writeFileSync(overlayFile, JSON.stringify(parsed, null, 2) + "\n", "utf-8");
      } catch {
        // Ignore cleanup failure
      }
    }
  }
}

run().catch((err) => {
  console.error("FAIL:", err);
  process.exit(1);
});
