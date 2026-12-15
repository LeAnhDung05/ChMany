// E2E_BASE_URL=http://127.0.0.1:3005 node tests/e2e/trial-feedback.mjs
import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseURL = process.env.E2E_BASE_URL || "http://127.0.0.1:3000";
const browser = await chromium.launch({ headless: true }).catch(() =>
  chromium.launch({ channel: "chrome", headless: true })
);
const failures = [];
const positions = [];

async function check(path, width, verify) {
  const page = await browser.newPage({ baseURL, viewport: { width, height: 844 } });
  page.setDefaultTimeout(15_000);
  page.on("pageerror", (error) => failures.push(error));
  try {
    await verify(page);
    console.log(`PASS: ${path} (${width}px)`);
  } catch (cause) {
    failures.push(new Error(`${path} (${width}px)`, { cause }));
  } finally {
    await page.close();
  }
}

async function showAllBlocks(page) {
  const all = page.getByTestId("lesson-mode-all").filter({ visible: true });
  const toggleNamed = (name) => page.getByRole("button", { name })
    .or(page.locator("summary:visible").filter({ hasText: name }));
  const full = toggleNamed(/bài đầy đủ/i);
  const tools = toggleNamed(/công cụ/i);
  // Trials may open the short lesson before showing the full lesson's tools.
  for (let i = 0; i < 3; i++) {
    await all.or(full).or(tools).first().waitFor();
    if (await all.isVisible()) return all.click();
    const toggle = (await full.count()) ? full.first() : tools.first();
    await toggle.click();
  }
  assert.fail("Could not open the full trial lesson");
}

async function checkTrial(page, id) {
  const [response] = await Promise.all([
    page.waitForResponse((r) => new URL(r.url()).pathname === `/api/catalog/lessons/${id}`),
    page.goto(`/lessons/${id}`, { waitUntil: "domcontentloaded" }),
  ]);
  assert.equal(response.status(), 200);
  const { lesson } = await response.json();
  assert.equal(lesson.id, id);
  const exercise = lesson.blocks.find((block) => block.blockType === "exercise_embed");
  assert.ok(exercise, "Expected a real embedded exercise in the trial");
  const { options, correctAnswer } = exercise.content;
  assert.ok(options.length > 1 && options.includes(correctAnswer));
  if (id === "lesson_de_hello") assert.equal(correctAnswer, "heiße");

  await showAllBlocks(page);
  const block = page.locator(`article[id="lesson-block-${exercise.id}"]`);
  const choice = (name) => block.getByRole("button", { name, exact: true });
  const order = async () => (await block.getByRole("button").allInnerTexts())
    .map((s) => s.trim()).filter((s) => options.includes(s));
  await choice(correctAnswer).waitFor();
  const initial = await order();
  assert.deepEqual([...initial].sort(), [...options].sort(), "All choices must be visible once");
  positions.push(initial.indexOf(correctAnswer));

  await choice(initial.find((opt) => opt !== correctAnswer)).click();
  await block.getByText("Cần thử lại", { exact: true }).waitFor({ timeout: 4000 });
  assert.doesNotMatch(await block.innerText(), /Đã nắm vững|Đã làm đúng/);
  assert.deepEqual(await order(), initial, "Choices moved after a mistake");

  await choice(correctAnswer).click();
  await block.getByText("Đã làm đúng", { exact: true }).waitFor({ timeout: 4000 });
  assert.doesNotMatch(await block.innerText(), /Cần thử lại|Đã nắm vững/);
  assert.deepEqual(await order(), initial, "Choices moved after retrying");
}

try {
  for (const path of ["/", "/register"]) {
    await check(path, 320, async (page) => {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await page.locator("main h1").first().waitFor();
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(overflow <= 0, `Page overflows by ${overflow}px`);
    });
  }
  for (const id of ["lesson_de_hello", "lesson_zh_pinyin"]) {
    await check(`/lessons/${id}`, 390, (page) => checkTrial(page, id));
  }
  if (positions.length === 2 && positions.every((index) => index === 0)) {
    failures.push(new Error("Both trial exercises put the correct choice first"));
  }
} finally {
  await browser.close();
}
if (failures.length) throw new AggregateError(failures, "Trial regressions");
