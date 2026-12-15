import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseURL = process.env.E2E_BASE_URL ?? "http://127.0.0.1:3000";
const browser = await chromium.launch({ headless: true }).catch(() =>
  chromium.launch({ headless: true, channel: "chrome" })
);
const errors = [];
try {
  for (const width of [320, 390, 768, 1440]) {
    const page = await browser.newPage({ baseURL, viewport: { width, height: 844 } });
    page.on("pageerror", err => errors.push(err.message));
    page.setDefaultTimeout(8000);
    await page.goto("/", {waitUntil:"domcontentloaded"});
    await page.evaluate(() => document.fonts.ready);
    const scene = page.getByTestId("speaking-lesson");
    const button = (name) => scene.getByRole("button", {name, exact:typeof name === "string"});
    const checkWidth = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    for (const lang of ["de","zh"]) {
      const zh = lang === "zh";
      if (zh) {
        await button("Tiếng Trung").click();
        await scene.getByText("你叫什么名字？").waitFor();
        await button("Dùng phồn thể").click();
        await scene.getByText("你叫什麼名字？").waitFor();
        await button("Dùng giản thể").click();
      }
      await checkWidth();
      const start = await button("Thử trả lời").boundingBox();
      if (width === 390 && !zh) assert.ok(start && start.y + start.height <= 844, JSON.stringify(start));
      await button("Thử trả lời").click();
      await button(zh ? /谢谢/ : "heißt").click();
      await scene.getByText("Thử lại nhé.").waitFor();
      assert.equal(await button("Tự nói").count(), 0);
      await button(zh ? /我叫小安/ : "heiße").click();
      await button("Tự nói").click();
      assert.doesNotMatch(await scene.innerText(), /Ich heiße Mai|我叫小安|Nǐ jiào/);
      await button("Gợi ý").click();
      await scene.getByText(/Bắt đầu bằng/).waitFor();
      await button("Xem câu mẫu").click();
      await button("Thử lại").click();
      await button("Xem câu mẫu").click();
      await button("Mình đã nói được").click();
      await scene.getByText(/Bạn vừa luyện xong/).waitFor();
      await checkWidth();
      await button("Luyện lại từ đầu").click();
    }
    await page.close();
    console.log("PASS", width, "px · DE + ZH, retry, hints, script change, self-assessment");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
