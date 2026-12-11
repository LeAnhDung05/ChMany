/**
 * End-to-End Critical Learner & Security Journeys (Playwright)
 * Run against a running Next.js server:
 *   E2E_BASE_URL=http://127.0.0.1:3005 npm run test:e2e
 */
import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3000";
const NAV_TIMEOUT_MS = 20_000;

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch {
    return await chromium.launch({ channel: "chrome", headless: true });
  }
}

async function navigateReady(page, route, readySelector = "main, h1, body") {
  const res = await page.goto(`${BASE_URL}${route}`, {
    waitUntil: "domcontentloaded",
    timeout: NAV_TIMEOUT_MS,
  });
  await page.locator(readySelector).first().waitFor({
    state: "visible",
    timeout: NAV_TIMEOUT_MS,
  });
  return res;
}

async function waitForBodyPattern(page, pattern, route) {
  await page.waitForFunction(
    ({ source, flags }) => new RegExp(source, flags).test(document.body?.innerText || ""),
    { source: pattern.source, flags: pattern.flags },
    { timeout: NAV_TIMEOUT_MS }
  ).catch(async () => {
    const bodyText = await page.locator("body").innerText();
    assert.match(bodyText, pattern, `Unexpected content on ${route}`);
  });
}

async function run() {
  const browser = await launchBrowser();
  const context = await browser.newContext();
  const page = await context.newPage();

  const pageErrors = [];
  const serverErrors = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("response", (res) => {
    if (res.status() >= 500 && !res.url().includes("/api/health")) {
      serverErrors.push(`${res.status()} ${res.url()}`);
    }
  });

  const tests = [
    {
      name: "Homepage loads with single <main> landmark and DE/ZH links",
      fn: async () => {
        const res = await navigateReady(page, "/", 'a[href="/learn/german"]');
        assert.equal(res?.status(), 200, `Expected HTTP 200 on /, got ${res?.status()}`);
        const mainCount = await page.locator("main").count();
        assert.equal(mainCount, 1, "Expected exactly 1 <main> landmark on homepage");
        const hasGerman = (await page.locator('a[href="/learn/german"]').count()) > 0;
        const hasChinese = (await page.locator('a[href="/learn/chinese"]').count()) > 0;
        assert.equal(hasGerman, true, "Missing /learn/german link");
        assert.equal(hasChinese, true, "Missing /learn/chinese link");
      },
    },
    {
      name: "German and Chinese public learning hubs stay separated for guests",
      fn: async () => {
        await navigateReady(page, "/learn/german", "main h1");
        const deH1 = await page.locator("main h1").first().innerText();
        assert.match(deH1, /Đức|CEFR/i);

        await navigateReady(page, "/learn/chinese", "main h1");
        const zhH1 = await page.locator("main h1").first().innerText();
        assert.match(zhH1, /Trung|HSK|TOCFL/i);
      },
    },
    {
      name: "Public courses, learning resources, and guest trial lessons load cleanly",
      fn: async () => {
        for (const [route, pattern] of [
          ["/courses", /Khóa Học/i],
          ["/learning-resources", /Tài Liệu|Học Liệu/i],
          ["/lessons/lesson_de_hello", /Hallo|Chào/i],
          ["/lessons/lesson_zh_pinyin", /Pinyin|Thanh/i],
        ]) {
          const res = await navigateReady(page, route, "h1, main");
          assert.ok(
            (res?.status() ?? 0) < 500,
            `Unexpected server error ${res?.status()} on ${route}`
          );
          await waitForBodyPattern(page, pattern, route);
        }
      },
    },
    {
      name: "Auth-gated learner & admin portals redirect unauthenticated visitors to /login",
      fn: async () => {
        for (const route of ["/dashboard", "/vocabulary", "/exams", "/admin/dashboard"]) {
          await page.goto(`${BASE_URL}${route}`, {
            waitUntil: "domcontentloaded",
            timeout: NAV_TIMEOUT_MS,
          });
          await page.waitForURL((u) => u.pathname.includes("/login"), {
            timeout: NAV_TIMEOUT_MS,
          });
          const url = page.url();
          assert.ok(
            url.includes("/login"),
            `Expected /login redirect for ${route}, got URL=${url}`
          );
        }
      },
    },
    {
      name: "Registration requires explicit terms agreement",
      fn: async () => {
        await navigateReady(page, "/register", "h1");
        const checkbox = page.locator('input[type="checkbox"]').first();
        if ((await checkbox.count()) > 0) {
          assert.equal(await checkbox.isChecked(), false, "Terms checkbox must default to unchecked");
          assert.equal(await checkbox.getAttribute("required"), "", "Terms checkbox must be required");
        } else {
          // When auth service is unconfigured in isolated CI, the page gracefully renders pause card
          await waitForBodyPattern(page, /Tạm Dừng|Chưa khả dụng|Điều khoản/i, "/register");
        }
      },
    },
    {
      name: "Unknown routes display branded Vietnamese 404 page",
      fn: async () => {
        const res = await navigateReady(page, "/khong-ton-tai-e2e-check", "h1, main, body");
        assert.equal(res?.status(), 404);
        await waitForBodyPattern(page, /404|Không tìm thấy/i, "/khong-ton-tai-e2e-check");
      },
    },
  ];

  let failed = 0;
  for (const t of tests) {
    try {
      await t.fn();
      console.log(`PASS: ${t.name}`);
    } catch (err) {
      failed++;
      console.error(`FAIL: ${t.name}`, err);
    }
  }

  if (pageErrors.length > 0) {
    failed++;
    console.error("FAIL: Uncaught browser page errors:", pageErrors);
  }
  if (serverErrors.length > 0) {
    failed++;
    console.error("FAIL: Unexpected HTTP 5xx responses:", serverErrors);
  }

  await browser.close();
  if (failed > 0) {
    process.exit(1);
  }
  console.log(`All ${tests.length} E2E journeys passed.`);
}

run().catch((err) => {
  console.error("E2E suite crashed:", err);
  process.exit(1);
});
