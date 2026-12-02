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
      name: "German and Chinese learning hubs stay separated",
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
      name: "Courses, Vocabulary, Grammar, and Exams pages load via server catalog APIs",
      fn: async () => {
        for (const [route, pattern] of [
          ["/courses", /Khóa Học/i],
          ["/vocabulary?lang=de", /Từ Vựng/i],
          ["/grammar?lang=de", /Ngữ Pháp/i],
          ["/exams?lang=de", /Đề Thi/i],
        ]) {
          await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });
          const heading = await page.locator("h1").first().innerText();
          assert.match(heading, pattern, `Unexpected heading on ${route}: ${heading}`);
        }
      },
    },
    {
      name: "Admin portal blocks unauthenticated users",
      fn: async () => {
        await page.goto(`${BASE_URL}/admin/dashboard`, { waitUntil: "networkidle" });
        const url = page.url();
        const body = await page.locator("body").innerText();
        assert.ok(
          url.includes("/login") || /Đăng nhập|Quản Trị/i.test(body),
          `Expected login redirect or admin gate, got URL=${url}`
        );
      },
    },
    {
      name: "Registration requires explicit terms agreement",
      fn: async () => {
        await page.goto(`${BASE_URL}/register`, { waitUntil: "networkidle" });
        const checked = await page.locator('input[type="checkbox"]').first().isChecked();
        assert.equal(checked, false, "Terms checkbox must default to unchecked");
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
