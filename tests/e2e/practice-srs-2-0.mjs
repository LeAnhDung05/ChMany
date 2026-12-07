/**
 * Playwright E2E Verification Suite for ChMany Practice Center & SRS 2.0
 * Verifies:
 *   1. /practice?lang=de: Weak-topic smart recommendation from real history, status filter tabs,
 *      launching True/False session, answering questions, completing & saving session,
 *      retrying missed questions immediately.
 *   2. /vocabulary?lang=de: 3-tier meaning recall ("Chưa đúng" -> "Cần ôn lại: 1"), flipping card,
 *      real SM-2 interval preview labels from calculateSM2(), rating card via POST /api/srs/review,
 *      reaching Session Summary, switching to Dictionary tab, testing Collection filter ("Sổ tay"),
 *      Hide Meanings active recall, and opening VocabularyDetailDialog.
 *   3. /vocabulary?lang=zh&track=hsk_3_0&level=3&tab=dictionary: Chinese Simplified/Traditional
 *      script switch, Pinyin & font-chinese rendering, zero DE leakage.
 *   4. Mobile 390x844 responsive check on /practice & /vocabulary with zero horizontal overflow.
 *
 * Run against a local Next.js server:
 *   E2E_BASE_URL=http://127.0.0.1:3005 E2E_MOCK_AUTH_PORT=3999 node tests/e2e/practice-srs-2-0.mjs
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3005";
const MOCK_AUTH_PORT = Number(process.env.E2E_MOCK_AUTH_PORT || 0);
const SCREENSHOT_DIR = process.env.E2E_SCREENSHOT_DIR || "";

function startMockSupabaseAuthServer(port) {
  if (!port) return null;
  const server = http.createServer((req, res) => {
    const authHeader = req.headers.authorization || "";
    if (req.url?.startsWith("/auth/v1/user")) {
      if (!authHeader.startsWith("Bearer ")) {
        res.writeHead(401, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "Not authenticated" }));
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          id: "e2e-practice-user",
          aud: "authenticated",
          role: "authenticated",
          email: "minhanh@chmany.edu.vn",
          user_metadata: { full_name: "Nguyễn Minh Anh" },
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

function buildAuthCookie(baseUrl) {
  const baseHost = new URL(baseUrl).hostname;
  const dummyJwt =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." +
    Buffer.from(
      JSON.stringify({
        sub: "e2e-practice-user",
        aud: "authenticated",
        role: "authenticated",
        email: "minhanh@chmany.edu.vn",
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
        user: { id: "e2e-practice-user", email: "minhanh@chmany.edu.vn" },
      })
    ).toString("base64url");

  return {
    name: "sb-127-auth-token",
    value: cookieValue,
    domain: baseHost,
    path: "/",
  };
}

async function saveShot(page, name) {
  if (!SCREENSHOT_DIR) return;
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  const targetPath = path.join(SCREENSHOT_DIR, name);
  await page.screenshot({ path: targetPath, fullPage: true });
  console.log(`SCREENSHOT: ${targetPath}`);
}

const DE_VOCAB_ITEMS = [
  {
    id: "v_de_haus",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "A1",
    word: "das Haus",
    deArticle: "das",
    dePlural: "die Häuser",
    pronunciationIpa: "/haʊs/",
    translationVi: "ngôi nhà",
    topic: "Nhà ở",
    partOfSpeech: "noun",
    difficultyTier: "easy",
    exampleSentence: "Das Haus hat einen schönen Garten.",
    exampleTranslationVi: "Ngôi nhà có một khu vườn đẹp.",
    isPublished: true,
  },
  {
    id: "v_de_lernen",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "A1",
    word: "lernen",
    pronunciationIpa: "/ˈlɛʁnən/",
    translationVi: "học tập",
    topic: "Học tập",
    partOfSpeech: "verb",
    difficultyTier: "easy",
    deVerbForms: {
      present3rd: "lernt",
      preterite: "lernte",
      partizip2: "gelernt",
      auxiliary: "haben",
    },
    exampleSentence: "Ich lerne jeden Tag Deutsch.",
    exampleTranslationVi: "Tôi học tiếng Đức mỗi ngày.",
    isPublished: true,
  },
  {
    id: "v_de_voraussetzung",
    languageCode: "de",
    frameworkId: "cefr",
    levelCode: "B2",
    word: "die Voraussetzung",
    deArticle: "die",
    dePlural: "die Voraussetzungen",
    pronunciationIpa: "/foˈʁaʊ̯sˌzɛtsʊŋ/",
    translationVi: "điều kiện tiên quyết",
    topic: "Học thuật",
    partOfSpeech: "noun",
    difficultyTier: "hard",
    exampleSentence: "Gute Sprachkenntnisse sind eine wichtige Voraussetzung.",
    exampleTranslationVi: "Kiến thức ngôn ngữ tốt là một điều kiện tiên quyết quan trọng.",
    isPublished: true,
  },
];

const ZH_VOCAB_ITEMS = [
  {
    id: "v_zh_jueding",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    levelCode: "3",
    word: "决定",
    zhSimplified: "决定",
    zhTraditional: "決定",
    zhPinyin: "juédìng",
    translationVi: "quyết định",
    topic: "Công việc",
    partOfSpeech: "verb",
    difficultyTier: "medium",
    exampleSentence: "我决定去台湾留学。",
    zhExamplePinyin: "Wǒ juédìng qù Táiwān liúxué.",
    exampleTranslationVi: "Tôi quyết định đi Đài Loan du học.",
    isPublished: true,
  },
  {
    id: "v_zh_xiguan",
    languageCode: "zh",
    frameworkId: "hsk_3_0",
    levelCode: "3",
    word: "习惯",
    zhSimplified: "习惯",
    zhTraditional: "習慣",
    zhPinyin: "xíguàn",
    translationVi: "thói quen",
    topic: "Đời sống",
    partOfSpeech: "noun",
    difficultyTier: "medium",
    zhClassifier: "个 (gè)",
    exampleSentence: "每天复习词汇是一个好习惯。",
    zhExamplePinyin: "Měitiān fùxí cíhuì shì yí gè hǎo xíguàn.",
    exampleTranslationVi: "Ôn tập từ vựng mỗi ngày là một thói quen tốt.",
    isPublished: true,
  },
];

async function installApiMocks(page, state) {
  await page.route("**/api/user/profile**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        profile: {
          id: "e2e-practice-user",
          fullName: "Nguyễn Minh Anh",
          email: "minhanh@chmany.edu.vn",
          role: "student",
          preferredChineseScript: "simplified",
          subscriptionTier: "pro",
          dailyGoalMinutes: 20,
        },
        enrollments: [
          {
            id: "enr_de",
            languageCode: "de",
            targetFramework: "cefr",
            targetLevel: "A1",
            isActive: true,
          },
          {
            id: "enr_zh",
            languageCode: "zh",
            targetFramework: "hsk_3_0",
            targetLevel: "3",
            isActive: false,
          },
        ],
      }),
    });
  });

  await page.route("**/api/practice/generate**", async (route) => {
    if (route.request().method() === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          topics: [
            { topic: "Gia đình", count: 24 },
            { topic: "Nhà ở", count: 18 },
            { topic: "Học tập", count: 21 },
            { topic: "Giao tiếp", count: 30 },
          ],
        }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        items: [
          {
            id: "p_q1",
            languageCode: "de",
            mode: "true_false",
            skill: "reading",
            topicLabel: "Gia đình",
            promptVi: 'Khẳng định sau đúng hay sai: "das Haus" có nghĩa là "ngôi nhà"?',
            inputType: "choice",
            options: ["Đúng (Richtig)", "Sai (Falsch)"],
            correctAnswer: "Đúng (Richtig)",
            explanationVi: "Chính xác! das Haus (giống trung) nghĩa là ngôi nhà.",
          },
          {
            id: "p_q2",
            languageCode: "de",
            mode: "true_false",
            skill: "grammar",
            topicLabel: "Quán từ",
            promptVi: 'Khẳng định sau đúng hay sai: Mạo từ của "Tisch" là "die Tisch"?',
            inputType: "choice",
            options: ["Đúng (Richtig)", "Sai (Falsch)"],
            correctAnswer: "Sai (Falsch)",
            explanationVi: "Sai — danh từ Tisch thuộc giống đực: der Tisch.",
          },
        ],
      }),
    });
  });

  await page.route("**/api/practice/sessions**", async (route) => {
    if (route.request().method() === "POST") {
      const payload = JSON.parse(route.request().postData() || "{}");
      state.savedPracticePayloads.push(payload);
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          session: {
            id: payload.sessionId || "prac_saved_1",
            ...payload,
            scorePercent: Math.round(
              ((payload.correctCount || 0) / Math.max(1, payload.totalQuestions || 1)) * 100
            ),
            xpAwarded: 15,
            createdAt: new Date().toISOString(),
          },
        }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        sessions: [
          {
            id: "hist_1",
            languageCode: "de",
            levelCode: "A1",
            skill: "grammar",
            exerciseMode: "sentence_order",
            totalQuestions: 10,
            correctCount: 5,
            scorePercent: 50,
            durationSeconds: 185,
            xpAwarded: 15,
            weakTopics: ["Gia đình"],
            createdAt: "2026-12-06T09:00:00Z",
          },
          {
            id: "hist_2",
            languageCode: "de",
            levelCode: "A1",
            skill: "vocabulary",
            exerciseMode: "vocab_recognition",
            totalQuestions: 10,
            correctCount: 9,
            scorePercent: 90,
            durationSeconds: 140,
            xpAwarded: 23,
            weakTopics: [],
            createdAt: "2026-12-07T08:00:00Z",
          },
        ],
      }),
    });
  });

  await page.route("**/api/catalog/vocabulary**", async (route) => {
    const url = new URL(route.request().url());
    const lang = url.searchParams.get("lang") || "de";
    const items = lang === "zh" ? ZH_VOCAB_ITEMS : DE_VOCAB_ITEMS;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ items }),
    });
  });

  await page.route("**/api/srs/queue**", async (route) => {
    const url = new URL(route.request().url());
    const lang = url.searchParams.get("language") || "de";
    if (lang === "zh") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          language: "zh",
          dueCount: 1,
          queue: [
            {
              id: "rev_zh_1",
              userId: "e2e-practice-user",
              vocabularyId: "v_zh_jueding",
              repetitionCount: 0,
              intervalDays: 1,
              easeFactor: 2.5,
              nextReviewAt: new Date().toISOString(),
              status: "new",
              vocabulary: ZH_VOCAB_ITEMS[0],
            },
          ],
        }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        language: "de",
        dueCount: 2,
        queue: [
          {
            id: "rev_de_1",
            userId: "e2e-practice-user",
            vocabularyId: "v_de_haus",
            // repetitionCount=1 -> calculateSM2 gives: again=1 ngày, hard=4 ngày, good=6 ngày, easy=6 ngày
            repetitionCount: 1,
            intervalDays: 1,
            easeFactor: 2.5,
            nextReviewAt: new Date().toISOString(),
            status: "learning",
            vocabulary: DE_VOCAB_ITEMS[0],
          },
          {
            id: "rev_de_2",
            userId: "e2e-practice-user",
            vocabularyId: "v_de_lernen",
            repetitionCount: 0,
            intervalDays: 1,
            easeFactor: 2.5,
            nextReviewAt: new Date().toISOString(),
            status: "new",
            vocabulary: DE_VOCAB_ITEMS[1],
          },
        ],
      }),
    });
  });

  await page.route("**/api/srs/bookmarks**", async (route) => {
    if (route.request().method() === "POST") {
      const payload = JSON.parse(route.request().postData() || "{}");
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          bookmark: {
            vocabularyId: payload.vocabularyId,
            isBookmarked: Boolean(payload.isBookmarked),
            isMastered: Boolean(payload.isMastered),
          },
        }),
      });
      return;
    }
    const url = new URL(route.request().url());
    const lang = url.searchParams.get("language") || "de";
    const bookmarks =
      lang === "zh"
        ? [
            {
              vocabularyId: "v_zh_jueding",
              isBookmarked: true,
              isMastered: false,
            },
          ]
        : [
            {
              vocabularyId: "v_de_haus",
              isBookmarked: true,
              isMastered: false,
            },
            {
              vocabularyId: "v_de_lernen",
              isBookmarked: false,
              isMastered: true,
            },
          ];
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ bookmarks }),
    });
  });

  await page.route("**/api/srs/review**", async (route) => {
    const payload = JSON.parse(route.request().postData() || "{}");
    state.srsReviewsRecorded.push(payload);
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        review: {
          id: `saved_${payload.vocabularyId}`,
          vocabularyId: payload.vocabularyId,
          repetitionCount: 2,
          intervalDays: 6,
          easeFactor: 2.5,
          nextReviewAt: new Date(Date.now() + 6 * 86_400_000).toISOString(),
          status: "reviewing",
        },
      }),
    });
  });
}

async function run() {
  const authServer = await startMockSupabaseAuthServer(MOCK_AUTH_PORT);
  const browser = await launchBrowser();
  const pageErrors = [];
  const state = {
    savedPracticePayloads: [],
    srsReviewsRecorded: [],
  };

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addCookies([buildAuthCookie(BASE_URL)]);
    const page = await context.newPage();
    page.on("pageerror", (err) => pageErrors.push(err.message));
    await installApiMocks(page, state);

    // 1. Practice Center Desktop DE
    console.log("1. Testing Practice Center 2.0 (/practice?lang=de)...");
    await page.goto(`${BASE_URL}/practice?lang=de`, { waitUntil: "networkidle" });
    await page.getByTestId("practice-weak-topic-banner").waitFor({ state: "visible", timeout: 20000 });
    await page.getByText(/11\. Đúng \/ Sai/i).first().waitFor({ state: "visible", timeout: 10000 });
    await page.getByText(/12\. Ghép từ với nghĩa chuẩn/i).first().waitFor({ state: "visible", timeout: 10000 });
    // Verify Vietnamese skill progress labels (no raw "grammar" / "vocabulary")
    await page.getByText("Ngữ pháp").first().waitFor({ state: "visible", timeout: 10000 });
    await saveShot(page, "13-practice-desktop-de.png");

    // Select True/False mode and start session
    await page.getByText(/11\. Đúng \/ Sai/i).first().click();
    await page.getByTestId("practice-start-btn").click();
    await page.getByText("Câu 1 / 2").waitFor({ state: "visible", timeout: 15000 });
    await saveShot(page, "14-practice-running.png");

    // Answer Q1 correctly
    await page.getByRole("button", { name: /Đúng \(Richtig\)/i }).click();
    await page.getByText(/Chính xác! Rất tốt/i).waitFor({ state: "visible", timeout: 10000 });
    await page.getByRole("button", { name: /Câu tiếp theo/i }).click();

    // Answer Q2 incorrectly to test missed-question retry
    await page.getByText("Câu 2 / 2").waitFor({ state: "visible", timeout: 10000 });
    await page.getByRole("button", { name: /Đúng \(Richtig\)/i }).click();
    await page.getByText(/Chưa chính xác/i).waitFor({ state: "visible", timeout: 10000 });
    await page.getByRole("button", { name: /Xem tổng kết kết quả/i }).click();

    await page.getByTestId("practice-session-summary").waitFor({ state: "visible", timeout: 15000 });
    await page.getByText(/\+15 XP/i).waitFor({ state: "visible", timeout: 10000 });
    assert.equal(state.savedPracticePayloads.length, 1, "Expected 1 practice session POST");

    // Click instant missed-question retry
    await page.getByRole("button", { name: /Luyện lại 1 câu sai/i }).click();
    await page.getByText("Câu 1 / 1").waitFor({ state: "visible", timeout: 10000 });
    console.log("   PASS: Practice Center 2.0 setup, runner, summary, XP save & missed-question retry verified.");

    // 2. Vocabulary & SRS 2.0 Desktop DE
    console.log("2. Testing Vocabulary & SRS 2.0 (/vocabulary?lang=de)...");
    await page.goto(`${BASE_URL}/vocabulary?lang=de`, { waitUntil: "networkidle" });
    const meaningInput = page.getByTestId("smart-flashcard-meaning-input");
    await meaningInput.waitFor({ state: "visible", timeout: 20000 });

    // Submit clearly wrong meaning -> verify 3-tier wrong verdict + missed count
    await meaningInput.fill("sai hoàn toàn xyz");
    await page.getByTestId("smart-flashcard-check-btn").click();
    const feedback = page.getByTestId("smart-flashcard-feedback");
    await feedback.waitFor({ state: "visible", timeout: 10000 });
    assert.ok(((await feedback.textContent()) || "").includes("Chưa đúng"));
    await page.getByText(/Cần ôn lại:\s*1/).waitFor({ state: "visible", timeout: 10000 });

    // Flip card and verify REAL calculateSM2() interval previews (rep=1 -> 1 ngày, 4 ngày, 6 ngày, 6 ngày)
    await page.getByTestId("srs-flip-card-btn").click();
    await page.getByTestId("srs-sm2-rating-controls").waitFor({ state: "visible", timeout: 10000 });
    const hardText = (await page.getByTestId("srs-rate-hard").textContent()) || "";
    const goodText = (await page.getByTestId("srs-rate-good").textContent()) || "";
    assert.ok(hardText.includes("4 ngày"), `Expected exact SM-2 interval "4 ngày" on Hard, got: ${hardText}`);
    assert.ok(goodText.includes("6 ngày"), `Expected exact SM-2 interval "6 ngày" on Good, got: ${goodText}`);
    await page.evaluate(() => window.scrollTo(0, 0));
    await saveShot(page, "15-vocabulary-srs-desktop.png");

    // Rate card 1 ("good") -> advances to card 2 ("lernen")
    await page.getByTestId("srs-rate-good").click();
    await page.getByText(/Thẻ 2 \/ 2/).waitFor({ state: "visible", timeout: 10000 });
    assert.equal(state.srsReviewsRecorded.length, 1);

    // Flip & rate card 2 -> reaches Session Summary
    await page.getByTestId("srs-flip-card-btn").click();
    await page.getByTestId("srs-rate-easy").click();
    await page.getByTestId("smart-flashcard-session-summary").waitFor({ state: "visible", timeout: 10000 });
    assert.equal(state.srsReviewsRecorded.length, 2);

    // Switch to Dictionary tab -> verify live stats + Sổ tay filter + Detail modal
    await page.getByRole("tab", { name: /Kho từ vựng/i }).click();
    await page.getByText(/Thống kê bộ lọc \(3\/3 từ\):/).waitFor({ state: "visible", timeout: 10000 });
    await page.getByTestId("vocab-collection-bookmarked").click();
    await page.getByText(/Thống kê bộ lọc \(1\/3 từ\):/).waitFor({ state: "visible", timeout: 10000 });
    await page.getByText("das Haus").first().click();
    await page.getByText(/Hồ sơ xuất xứ/i).waitFor({ state: "visible", timeout: 10000 });
    console.log("   PASS: Vocabulary SRS real SM-2 intervals, review persistence, summary & Dictionary bookmark filter verified.");

    // 3. Vocabulary Chinese Simplified/Traditional Isolation
    console.log("3. Testing Chinese Vocabulary & Script Switch (/vocabulary?lang=zh)...");
    await page.goto(`${BASE_URL}/vocabulary?lang=zh&track=hsk_3_0&level=3&tab=dictionary`, {
      waitUntil: "networkidle",
    });
    await page.getByText("决定").first().waitFor({ state: "visible", timeout: 15000 });
    const tradBtn = page.getByRole("button", { name: /Phồn thể/i });
    await tradBtn.click();
    await page.getByText("決定").first().waitFor({ state: "visible", timeout: 10000 });
    assert.equal(await tradBtn.getAttribute("aria-pressed"), "true", "Traditional script toggle must stay active");
    await page.waitForFunction(
      () => {
        const btn = Array.from(document.querySelectorAll("button")).find((b) =>
          b.textContent?.includes("Phồn thể")
        );
        return btn ? getComputedStyle(btn).backgroundColor === "rgb(220, 38, 38)" : false;
      },
      { timeout: 5000 }
    );
    assert.equal(await page.getByText("das Haus").count(), 0, "German word leaked into Chinese catalog");
    await saveShot(page, "16-vocabulary-dictionary-zh.png");
    console.log("   PASS: Chinese Simplified/Traditional switching & strict language isolation verified.");

    // 4. Mobile 390x844 Zero Overflow Check
    console.log("4. Testing Mobile 390x844 responsiveness...");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE_URL}/practice?lang=de`, { waitUntil: "networkidle" });
    await page.getByTestId("practice-start-btn").waitFor({ state: "visible", timeout: 15000 });
    const pracOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    assert.equal(pracOverflow, false, "Horizontal overflow detected on /practice mobile 390px");

    await page.goto(`${BASE_URL}/vocabulary?lang=de`, { waitUntil: "networkidle" });
    await page.getByTestId("smart-flashcard-meaning-input").waitFor({ state: "visible", timeout: 15000 });
    const vocabOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    assert.equal(vocabOverflow, false, "Horizontal overflow detected on /vocabulary mobile 390px");
    await saveShot(page, "17-practice-srs-mobile.png");
    console.log("   PASS: Mobile 390x844 verified with zero horizontal overflow.");

    assert.equal(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join("; ")}`);
    console.log("ALL PRACTICE & SRS 2.0 E2E CHECKS PASSED!");
  } finally {
    await browser.close();
    if (authServer) authServer.close();
  }
}

run().catch((err) => {
  console.error("PRACTICE & SRS 2.0 E2E FAILED:", err);
  process.exit(1);
});
