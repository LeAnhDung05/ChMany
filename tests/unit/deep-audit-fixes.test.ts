import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { NextRequest } from "next/server";
import { gradeSingleQuestion } from "@/services/scoring/scoring-engine";
import { calculateSM2 } from "@/services/srs/sm2";
import { CENTRAL_PUBLISHED_VOCABULARY } from "@/lib/db/central-vocabulary-data";
import { sanitizeRedirectDestination } from "@/lib/security/redirect";
import { contentFetcher, isPrivateOrReservedIp } from "@/services/research/fetcher/content-fetcher";
import { qualityEvaluator } from "@/services/research/analysis/quality-evaluator";
import { validateUploadedFile } from "@/lib/validation/upload-security";
import { paymentService } from "@/services/payment/payment-service";
import { aiPersonalTutorService } from "@/services/ai/ai-personal-tutor";
import { gameScoringService } from "@/services/gamezone/game-scoring-service";
import { ContentImportEngine } from "@/services/content/content-import-engine";
import { contentValidator } from "@/services/research/validation/content-validator";
import { GET as getAdminDashboard } from "@/app/api/admin/dashboard/route";
import { GET as getAdminUsers } from "@/app/api/admin/users/route";
import { GET as getAdminCms } from "@/app/api/admin/cms/route";
import { GET as getAdminAuditLogs } from "@/app/api/admin/audit-logs/route";
import { POST as postEvaluateWriting } from "@/app/api/ai/evaluate-writing/route";
import { POST as postTutor } from "@/app/api/ai/tutor/route";
import { GET as getCurriculumGaps } from "@/app/api/curriculum/gaps/route";
import type { QuestionBankItem } from "@/types";

describe("Deep Audit Regression Suite (Security, Scoring, SRS, Data Quality, Isolation)", () => {
  describe("1. Deterministic Scoring Engine Hardening", () => {
    it("prevents multiple_choice duplicate-answer score inflation (>100% exploit)", () => {
      const q: QuestionBankItem = {
        id: "q_mc_dup",
        languageCode: "de",
        levelCode: "A1",
        skill: "reading",
        questionType: "multiple_choice",
        difficulty: "easy",
        promptVi: "Chọn 2 đáp án đúng",
        options: ["A", "B", "C", "D"],
        correctAnswer: ["A", "B"],
        defaultPoints: 10,
        isPublished: true,
      };

      const res = gradeSingleQuestion({
        question: q,
        studentAnswer: ["A", "A", "A", "A", "A"],
        points: 10,
      });
      expect(res.scoreEarned).toBeLessThanOrEqual(10);
      expect(res.scoreEarned).toBe(5);
      expect(res.isCorrect).toBe(false);
    });

    it("supports German umlaut/ß normalization in cloze and sentence_order", () => {
      const clozeQ: QuestionBankItem = {
        id: "q_cloze_de",
        languageCode: "de",
        levelCode: "A1",
        skill: "grammar",
        questionType: "cloze",
        difficulty: "easy",
        promptVi: "Điền vào chỗ trống",
        correctAnswer: { "1": "heiße", "2": "über" },
        defaultPoints: 4,
        isPublished: true,
      };

      const res = gradeSingleQuestion({
        question: clozeQ,
        studentAnswer: { "1": "heisse", "2": "ueber" },
        points: 4,
      });
      expect(res.isCorrect).toBe(true);
      expect(res.scoreEarned).toBe(4);
    });

    it("treats empty objects and whitespace-only strings as unanswered", () => {
      const q: QuestionBankItem = {
        id: "q_empty",
        languageCode: "de",
        levelCode: "A1",
        skill: "grammar",
        questionType: "text_input",
        difficulty: "easy",
        promptVi: "Điền từ",
        correctAnswer: "Hallo",
        defaultPoints: 2,
        isPublished: true,
      };

      expect(gradeSingleQuestion({ question: q, studentAnswer: "   ", points: 2 }).isUnanswered).toBe(true);
      expect(gradeSingleQuestion({ question: q, studentAnswer: {}, points: 2 }).isUnanswered).toBe(true);
    });
  });

  describe("2. SM-2 Spaced Repetition Hardening", () => {
    it("applies moderate lapse penalty (-0.20) instead of -0.80 cliff and guards invalid intervals", () => {
      const fixedNow = new Date("2026-11-23T00:00:00.000Z");
      const lapse = calculateSM2(
        { repetitionCount: 4, intervalDays: 20, easeFactor: 2.5 },
        "again",
        fixedNow
      );
      expect(lapse.repetitionCount).toBe(0);
      expect(lapse.intervalDays).toBe(1);
      expect(lapse.easeFactor).toBe(2.3);
      expect(lapse.nextReviewAt.toISOString()).toBe("2026-11-24T00:00:00.000Z");

      const hard = calculateSM2(
        { repetitionCount: 3, intervalDays: 10, easeFactor: 2.5 },
        "hard",
        fixedNow
      );
      const good = calculateSM2(
        { repetitionCount: 3, intervalDays: 10, easeFactor: 2.5 },
        "good",
        fixedNow
      );
      const easy = calculateSM2(
        { repetitionCount: 3, intervalDays: 10, easeFactor: 2.5 },
        "easy",
        fixedNow
      );
      expect(hard.intervalDays).toBeLessThan(good.intervalDays);
      expect(good.intervalDays).toBeLessThan(easy.intervalDays);

      const zeroGuard = calculateSM2(
        { repetitionCount: 3, intervalDays: 0, easeFactor: Number.NaN },
        "good",
        fixedNow
      );
      expect(zeroGuard.intervalDays).toBeGreaterThanOrEqual(1);
      expect(zeroGuard.easeFactor).toBeGreaterThanOrEqual(1.3);
    });
  });

  describe("3. Published Central Vocabulary Data Quality", () => {
    it("has zero OCR-corrupted Pinyin, zero unclassified levels, zero duplicate German words, and lowercase articles", () => {
      const zhItems = CENTRAL_PUBLISHED_VOCABULARY.filter((v) => v.languageCode === "zh");
      const deItems = CENTRAL_PUBLISHED_VOCABULARY.filter((v) => v.languageCode === "de");

      expect(zhItems.length).toBeGreaterThan(150);
      expect(deItems.length).toBeGreaterThan(300);

      // No unclassified levels
      expect(zhItems.filter((v) => v.levelCode === "unclassified")).toHaveLength(0);

      // No OCR-corrupted Latin/Vietnamese diacritics or raw digits in Pinyin
      const corruptedPinyin = zhItems.filter((v) => {
        const py = v.zhPinyin || "";
        return !py.trim() || /[ăâđêôơưạảãầấẩẫậằắẳẵặẹẻẽềếểễệịỉĩọỏõồốổỗộờớởỡợụủũừứửữựỳýỷỹỵ0-9]/.test(py);
      });
      expect(corruptedPinyin).toHaveLength(0);

      // No duplicate German lemmas
      const deSeen = new Set<string>();
      const deDupes: string[] = [];
      for (const item of deItems) {
        const key = `${item.levelCode}:${item.word.trim().toLowerCase()}`;
        if (deSeen.has(key)) deDupes.push(key);
        deSeen.add(key);
      }
      expect(deDupes).toHaveLength(0);

      // All German articles strictly lowercase der/die/das
      const badArticles = deItems.filter(
        (v) => v.deArticle && !["der", "die", "das"].includes(v.deArticle)
      );
      expect(badArticles).toHaveLength(0);
    });
  });

  describe("4. Security Hardening (Redirects, SSRF, Trust Domains, Uploads, Payment)", () => {
    it("blocks control-character and protocol-relative open redirects", () => {
      const base = "https://chmany.edu.vn";
      expect(sanitizeRedirectDestination("/\t/evil.com", "/dashboard", base)).toBe("/dashboard");
      expect(sanitizeRedirectDestination("/\r\n/evil.com", "/dashboard", base)).toBe("/dashboard");
      expect(sanitizeRedirectDestination("//evil.com", "/dashboard", base)).toBe("/dashboard");
      expect(sanitizeRedirectDestination("https://evil.com", "/dashboard", base)).toBe("/dashboard");
      expect(sanitizeRedirectDestination("/learn/german?level=A1", "/dashboard", base)).toBe(
        "/learn/german?level=A1"
      );
    });

    it("blocks private, loopback, cloud metadata, and IPv6-mapped SSRF targets", () => {
      expect(isPrivateOrReservedIp("169.254.169.254")).toBe(true);
      expect(isPrivateOrReservedIp("10.0.0.5")).toBe(true);
      expect(isPrivateOrReservedIp("127.0.0.1")).toBe(true);
      expect(isPrivateOrReservedIp("::1")).toBe(true);
      expect(isPrivateOrReservedIp("::ffff:127.0.0.1")).toBe(true);
      expect(isPrivateOrReservedIp("8.8.8.8")).toBe(false);

      expect(contentFetcher.isSafeUrl("http://169.254.169.254/latest/meta-data/")).toBe(false);
      expect(contentFetcher.isSafeUrl("http://[::1]/admin")).toBe(false);
      expect(contentFetcher.isSafeUrl("https://www.goethe.de/")).toBe(true);
    });

    it("enforces strict domain boundary matching in SourceQualityEvaluator", () => {
      const spoofGoethe = qualityEvaluator.evaluateSource(
        "https://evil-goethe.de/phishing",
        "Fake",
        "Fake test"
      );
      expect(spoofGoethe.tier).not.toBe("TIER_A");
      expect(spoofGoethe.isAuthoritative).toBe(false);

      const spoofEdu = qualityEvaluator.evaluateSource(
        "https://my.edu.attacker.com/article",
        "Attacker",
        "Fake edu"
      );
      expect(spoofEdu.tier).not.toBe("TIER_A");
    });

    it("normalizes uppercase MIME types before checking upload size limits", () => {
      const oversizedUpperPng = validateUploadedFile(
        "large.PNG",
        "IMAGE/PNG",
        10 * 1024 * 1024 // 10MB > 5MB image cap
      );
      expect(oversizedUpperPng.isValid).toBe(false);

      const validUpperPng = validateUploadedFile("ok.PNG", "IMAGE/PNG", 1024 * 1024);
      expect(validUpperPng.isValid).toBe(true);
    });

    it("rejects PayOS webhooks with NaN amount or non-00 code", async () => {
      const created = await paymentService.createSubscriptionOrder("user_sec_test", {
        tier: "pro",
        billingCycle: "monthly",
      });
      expect(created.success).toBe(true);
      const order = created.order!;

      const badCode = await paymentService.processPaymentWebhook({
        code: "99",
        desc: "failed",
        data: {
          orderCode: order.orderCode,
          amount: order.amountVnd,
          description: order.paymentMemo,
        },
      });
      expect(badCode.success).toBe(false);

      const nanAmount = await paymentService.processPaymentWebhook({
        code: "00",
        desc: "success",
        data: {
          orderCode: order.orderCode,
          amount: Number.NaN,
          description: order.paymentMemo,
        },
      });
      expect(nanAmount.success).toBe(false);
    });

    it("enforces HTTP 401 on protected Admin, AI, and Curriculum routes when unauthenticated", async () => {
      const mkReq = (url: string, method = "GET", body?: unknown) =>
        new NextRequest(url, {
          method,
          headers: { "Content-Type": "application/json" },
          ...(body ? { body: JSON.stringify(body) } : {}),
        });

      expect((await getAdminDashboard(mkReq("http://localhost/api/admin/dashboard"))).status).toBe(401);
      expect((await getAdminUsers(mkReq("http://localhost/api/admin/users"))).status).toBe(401);
      expect((await getAdminCms(mkReq("http://localhost/api/admin/cms?resource=courses"))).status).toBe(401);
      expect((await getAdminAuditLogs(mkReq("http://localhost/api/admin/audit-logs"))).status).toBe(401);
      expect((await getCurriculumGaps(mkReq("http://localhost/api/curriculum/gaps"))).status).toBe(401);
      expect(
        (
          await postEvaluateWriting(
            mkReq("http://localhost/api/ai/evaluate-writing", "POST", {
              language: "de",
              targetLevel: "A1",
              content: "Hallo ich heisse Nam und wohne in Berlin.",
            })
          )
        ).status
      ).toBe(401);
      expect(
        (
          await postTutor(
            mkReq("http://localhost/api/ai/tutor", "POST", {
              language: "de",
              userQuery: "der die das",
            })
          )
        ).status
      ).toBe(401);
    });
  });

  describe("5. DE/ZH Isolation, GameZone, Content Validator & CSV Engine", () => {
    it("never leaks opposite-language lessons in AI Personal Tutor RAG citations", async () => {
      const deResp = await aiPersonalTutorService.chatWithTutor({
        language: "de",
        currentLevel: "A1",
        userQuery: "chào hỏi làm quen giao tiếp cơ bản",
      });
      for (const c of deResp.citations) {
        if (c.type === "lesson") {
          expect(c.id).not.toContain("_zh_");
        }
      }
    });

    it("accepts German weil-clause token assembly without comma in GameZone Sentence Builder", () => {
      const res = gameScoringService.evaluateAnswer({
        question: {
          id: "sb_de_6",
          questionId: "sb_de_6",
          orderIndex: 0,
          questionType: "sentence_order",
          prompt: "Sắp xếp câu",
          promptVi: "Tôi đi về nhà vì tôi mệt.",
          expectedAnswer: "Ich gehe nach Hause, weil ich müde bin.",
          acceptableAnswers: [
            "Ich gehe nach Hause, weil ich müde bin.",
            "Weil ich müde bin, gehe ich nach Hause.",
          ],
          language: "de",
          level: "A2",
          topic: "weil",
          grammarExplanationVi: "Động từ đứng cuối mệnh đề weil",
          points: 20,
        },
        studentAnswer: ["Ich", "gehe", "nach", "Hause", "weil", "ich", "müde", "bin"],
        currentStreak: 0,
        maxStreak: 0,
      });
      expect(res.isCorrect).toBe(true);
    });

    it("flags toneless Pinyin in ContentValidator and validates RFC-4180 CSV escaped quotes", () => {
      const val = contentValidator.validate({
        language: "zh",
        structuredContent: {
          vocabularyItems: [
            { word: "中国", zhSimplified: "中国", pinyin: "zhongguo", translationVi: "Trung Quốc" },
          ],
        },
      });
      expect(val.flaggedIssues.some((i) => i.includes("thanh điệu"))).toBe(true);

      const csv = `Language,Level,Word,TranslationVi,Article\nde,A1,"der ""Chef""",Người quản lý,der`;
      const parsed = ContentImportEngine.parseVocabularyCsv(csv);
      expect(parsed[0].word).toBe('der "Chef"');

      // Rejected invalid item must set canSafelyApply = false even if allowOverwrite is true
      const report = ContentImportEngine.previewVocabularyImport(
        [{ languageCode: "de", levelCode: "A1", word: "Tisch", partOfSpeech: "noun", translationVi: "bàn" }],
        [],
        { allowOverwrite: true }
      );
      expect(report.rejectedCount).toBe(1);
      expect(report.canSafelyApply).toBe(false);
    });

    it("includes migration 015 security policies, column grants, and atomic RPCs", () => {
      const sqlPath = path.resolve(
        process.cwd(),
        "supabase/migrations/015_security_rls_atomic_rpcs_and_indexes.sql"
      );
      expect(fs.existsSync(sqlPath)).toBe(true);
      const sql = fs.readFileSync(sqlPath, "utf8");
      expect(sql).toContain("guard_profiles_sensitive_columns");
      expect(sql).toContain("guard_exam_attempt_student_columns");
      expect(sql).toContain("merge_exam_attempt_answers");
      expect(sql).toContain("get_user_total_xp");
      expect(sql).toContain("public.question_bank");
    });
  });
});
