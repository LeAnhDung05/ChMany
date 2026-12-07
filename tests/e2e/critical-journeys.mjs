/**
 * End-to-End Critical Learner & Security Journeys (Playwright)
 * Run against a running Next.js server:
 *   E2E_BASE_URL=http://127.0.0.1:3000 npm run test:e2e
 */
import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3000";

async function run() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const tests = [
    {
      name: "Homepage loads with single <main> landmark and DE/ZH links",
      fn: async () => {
        await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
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
        await page.goto(`${BASE_URL}/learn/german`, { waitUntil: "networkidle" });
        const deH1 = await page.locator("h1").first().innerText();
        assert.match(deH1, /Đức|CEFR/i);

        await page.goto(`${BASE_URL}/learn/chinese`, { waitUntil: "networkidle" });
        const zhH1 = await page.locator("h1").first().innerText();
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
          await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });
          const bodyText = await page.locator("body").innerText();
          assert.match(bodyText, pattern, `Unexpected content on ${route}`);
        }
      },
    },
    {
      name: "Auth-gated learner & admin portals redirect unauthenticated visitors to /login",
      fn: async () => {
        for (const route of ["/dashboard", "/vocabulary", "/exams", "/admin/dashboard"]) {
          await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });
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
        await page.goto(`${BASE_URL}/register`, { waitUntil: "networkidle" });
        const checkbox = page.locator('input[type="checkbox"]').first();
        assert.equal(await checkbox.isChecked(), false, "Terms checkbox must default to unchecked");
        assert.equal(await checkbox.getAttribute("required"), "", "Terms checkbox must be required");
      },
    },
    {
      name: "Unknown routes display branded Vietnamese 404 page",
      fn: async () => {
        const res = await page.goto(`${BASE_URL}/khong-ton-tai-e2e-check`, { waitUntil: "networkidle" });
        assert.equal(res?.status(), 404);
        const body = await page.locator("body").innerText();
        assert.match(body, /404|Không tìm thấy/i);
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
