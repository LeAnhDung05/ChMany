import { describe, it, expect, beforeEach } from "vitest";
import { repository } from "@/lib/db/repository";
import {
  gradeSingleQuestion,
  gradeExaminationAttempt,
  matchesTextAnswer,
} from "@/services/scoring/scoring-engine";
import { Examination, QuestionBankItem } from "@/types";

describe("Complete Examination Engine Audit & Verification", () => {
  const testUserId = "audit_student_user_99";
  const testExamId = "exam_goethe_a1_mock";

  // =========================================================================
  // 1. SECURITY AUDIT: PREVENT EXPOSURE OF CORRECT ANSWERS BEFORE REVIEW
  // =========================================================================
  describe("Security: Solution Concealment Before Review Stage", () => {
    it("strictly strips correctAnswer and explanationVi from exam payload when taking exam", async () => {
      // 1. Fetch exam for active taking (sanitizeAnswers = true)
      const sanitizedExam = await repository.getExaminationById(testExamId, true);
      expect(sanitizedExam).not.toBeNull();

      for (const section of sanitizedExam?.sections || []) {
        for (const q of section.questions || []) {
          // Verify that correctAnswer is strictly undefined
          expect(q.correctAnswer).toBeUndefined();
          // Verify that explanationVi is strictly undefined
          expect(q.explanationVi).toBeUndefined();
        }
      }

      // 2. Verify that unsanitized answers are only available when explicitly requested for graded review
      const reviewExam = await repository.getExaminationById(testExamId, false);
      expect(reviewExam).not.toBeNull();
      const firstReviewQ = reviewExam?.sections?.[0]?.questions?.[0];
      expect(firstReviewQ?.correctAnswer).toBeDefined();
    });
  });

  // =========================================================================
  // 2. SERVER-SIDE TIMING & DURATION CALCULATION
  // =========================================================================
  describe("Server-Side Timing & Duration", () => {
    it("authoritatively computes expiresAt based on exam duration in minutes", async () => {
      const exam = await repository.getExaminationById(testExamId, false);
      const attempt = await repository.createExamAttempt(testUserId, testExamId);

      const startTime = new Date(attempt.startedAt).getTime();
      const expiresTime = new Date(attempt.expiresAt).getTime();
      const expectedDurationMs = exam!.durationMinutes * 60 * 1000;

      expect(expiresTime - startTime).toBe(expectedDurationMs);
      expect(attempt.status).toBe("in_progress");
    });
  });

  // =========================================================================
  // 3. ATTEMPT RECOVERY & RESUMPTION (PAGE REFRESH RESILIENCE)
  // =========================================================================
  describe("Attempt Recovery Across Page Refreshes", () => {
    it("recovers active in-progress attempt instead of creating orphan attempts", async () => {
      const uniqueUserId = `resume_user_${Date.now()}`;

      // 1. Initial attempt creation
      const firstCall = await repository.getOrResumeExamAttempt(uniqueUserId, testExamId);
      expect(firstCall.isResumed).toBe(false);
      expect(firstCall.attempt.status).toBe("in_progress");

      // 2. Student saves some answers
      await repository.saveExamAnswers(firstCall.attempt.id, {
        q_listen_1: { studentAnswer: "Gleis 4", isFlagged: true },
      });

      // 3. Student refreshes page or browser reloads
      const secondCall = await repository.getOrResumeExamAttempt(uniqueUserId, testExamId);
      expect(secondCall.isResumed).toBe(true);
      expect(secondCall.attempt.id).toBe(firstCall.attempt.id);
      expect(secondCall.attempt.answers?.["q_listen_1"]?.studentAnswer).toBe("Gleis 4");
      expect(secondCall.attempt.answers?.["q_listen_1"]?.isFlagged).toBe(true);
      expect(secondCall.remainingSeconds).toBeGreaterThan(0);
    });
  });

  // =========================================================================
  // 4. ANSWER AUTOSAVE & MERGE LOGIC
  // =========================================================================
  describe("Answer Autosave & Incremental State Merge", () => {
    it("merges incremental answers without overwriting existing question responses", async () => {
      const attempt = await repository.createExamAttempt(`autosave_user_${Date.now()}`, testExamId);

      // Save question 1
      await repository.saveExamAnswers(attempt.id, {
        q1: { studentAnswer: "Option A", isFlagged: false },
      });

      // Save question 2 with flag
      const updated = await repository.saveExamAnswers(attempt.id, {
        q2: { studentAnswer: "Option B", isFlagged: true },
      });

      expect(updated.answers?.["q1"]?.studentAnswer).toBe("Option A");
      expect(updated.answers?.["q2"]?.studentAnswer).toBe("Option B");
      expect(updated.answers?.["q2"]?.isFlagged).toBe(true);
    });
  });

  // =========================================================================
  // 5. EXAMINATION EXPIRATION HANDLING
  // =========================================================================
  describe("Examination Expiration Enforcement", () => {
    it("rejects autosave and submission after examination deadline has expired", async () => {
      const attempt = await repository.createExamAttempt(`expired_user_${Date.now()}`, testExamId);

      // Force expiration in the past (beyond grace period)
      attempt.expiresAt = new Date(Date.now() - 120000).toISOString(); // 2 minutes ago
      (repository as any).attempts.set(attempt.id, attempt);

      // Autosave should throw
      await expect(
        repository.saveExamAnswers(attempt.id, {
          q1: { studentAnswer: "Too late", isFlagged: false },
        })
      ).rejects.toThrow(/expired/i);

      // Submission should throw
      await expect(repository.submitExamAttempt(attempt.id)).rejects.toThrow(/expired/i);
    });
  });

  // =========================================================================
  // 6. DUPLICATE SUBMISSION PREVENTION
  // =========================================================================
  describe("Duplicate Submission Prevention", () => {
    it("prevents double submission and returns existing result idempotent", async () => {
      const attempt = await repository.createExamAttempt(`dup_user_${Date.now()}`, testExamId);

      // First submission
      const firstSubmit = await repository.submitExamAttempt(attempt.id, {
        q_listen_1: { studentAnswer: "Gleis 4 (Đường ray 4)", isFlagged: false },
      });
      expect(firstSubmit.attempt.status).toBe("graded");
      expect(firstSubmit.result.totalScore).toBeDefined();

      // Second submission attempt (e.g. double-click)
      const secondSubmit = await repository.submitExamAttempt(attempt.id);
      expect(secondSubmit.result.id).toBe(firstSubmit.result.id);
      expect(secondSubmit.attempt.status).toBe("graded");
    });
  });

  // =========================================================================
  // 7. DETERMINISTIC GRADING ACCURACY ACROSS QUESTION TYPES
  // =========================================================================
  describe("Grading Accuracy for Diverse Question Types", () => {
    it("evaluates Cloze questions accurately with object and array blanks", () => {
      const clozeQ: QuestionBankItem = {
        id: "cloze_test",
        languageCode: "de",
        levelCode: "A1",
        skill: "grammar",
        questionType: "cloze",
        difficulty: "medium",
        promptVi: "Điền quán từ thích hợp",
        correctAnswer: { b1: "der", b2: "die" },
        defaultPoints: 4.0,
        isPublished: true,
      };

      // Full credit
      const full = gradeSingleQuestion({
        question: clozeQ,
        studentAnswer: { b1: "der", b2: "die" },
        points: 4.0,
      });
      expect(full.isCorrect).toBe(true);
      expect(full.scoreEarned).toBe(4.0);

      // Partial credit (1 of 2 correct = 2.0 points)
      const partial = gradeSingleQuestion({
        question: clozeQ,
        studentAnswer: { b1: "der", b2: "das" },
        points: 4.0,
      });
      expect(partial.isCorrect).toBe(false);
      expect(partial.scoreEarned).toBe(2.0);
    });

    it("normalizes German umlauts and alternative spellings in text_input", () => {
      expect(matchesTextAnswer("schön", "schön")).toBe(true);
      expect(matchesTextAnswer("schoen", "schön")).toBe(true);
      expect(matchesTextAnswer("Größe", "Groesse")).toBe(true);
      expect(matchesTextAnswer("heißen", "heissen")).toBe(true);
      expect(matchesTextAnswer("Mädchen", "Maedchen")).toBe(true);
    });

    it("evaluates matching questions with proportional partial scoring", () => {
      const matchQ: QuestionBankItem = {
        id: "match_test",
        languageCode: "zh",
        levelCode: "HSK 1",
        skill: "vocabulary",
        questionType: "matching",
        difficulty: "easy",
        promptVi: "Nối Hán tự với nghĩa",
        correctAnswer: { "你": "Bạn", "好": "Tốt", "我": "Tôi" },
        defaultPoints: 3.0,
        isPublished: true,
      };

      // 2 out of 3 matched = 2.0 points
      const res = gradeSingleQuestion({
        question: matchQ,
        studentAnswer: { "你": "Bạn", "好": "Tốt", "我": "Sai" },
        points: 3.0,
      });
      expect(res.scoreEarned).toBe(2.0);
      expect(res.isCorrect).toBe(false);
    });

    it("marks submitted audio for review without inventing a language score", () => {
      const audioQ: QuestionBankItem = {
        id: "audio_rec_test",
        languageCode: "de",
        levelCode: "A1",
        skill: "speaking",
        questionType: "audio_recording",
        difficulty: "medium",
        promptVi: "Thu âm câu chào",
        correctAnswer: "Guten Tag!",
        defaultPoints: 5.0,
        isPublished: true,
      };

      const res = gradeSingleQuestion({
        question: audioQ,
        studentAnswer: "blob:http://localhost:3000/audio-uuid-data",
        points: 5.0,
      });
      expect(res.isCorrect).toBe(false);
      expect(res.scoreEarned).toBe(0);
      expect(res.reviewStatus).toBe("pending_review");
    });

    it("marks written responses for review instead of awarding word-count credit", () => {
      const writingQ: QuestionBankItem = {
        id: "writing_test",
        languageCode: "de",
        levelCode: "A1",
        skill: "writing",
        questionType: "short_response",
        difficulty: "medium",
        promptVi: "Viết email ngắn",
        correctAnswer: { rubric: "Hoàn thành ý, ngữ pháp và chính tả." },
        defaultPoints: 10,
        isPublished: true,
      };

      const res = gradeSingleQuestion({
        question: writingQ,
        studentAnswer: "Ich schreibe eine kurze Nachricht an meine Freundin und frage nach dem Termin.",
        points: 10,
      });

      expect(res.scoreEarned).toBe(0);
      expect(res.reviewStatus).toBe("pending_review");
    });
  });

  // =========================================================================
  // 8. RESULT PERSISTENCE & USER HISTORY
  // =========================================================================
  describe("Result Persistence & Historical Lookup", () => {
    it("persists exam results and returns sorted history per user", async () => {
      const historyUserId = `history_user_${Date.now()}`;
      const attempt = await repository.createExamAttempt(historyUserId, testExamId);

      const { result } = await repository.submitExamAttempt(attempt.id, {});
      expect(result.id).toBeDefined();

      const lookup = await repository.getExamResultByAttemptId(attempt.id);
      expect(lookup).not.toBeNull();
      expect(lookup?.totalScore).toBe(result.totalScore);

      const history = await repository.getExamResultsByUserId(historyUserId);
      expect(history.length).toBe(1);
      expect(history[0].id).toBe(result.id);
    });
  });
});
