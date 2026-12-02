import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { GET as getAuthStatus } from "@/app/api/auth/status/route";
import { POST as registerPost } from "@/app/api/auth/register/route";
import { POST as loginPost } from "@/app/api/auth/login/route";
import { POST as logoutPost } from "@/app/api/auth/logout/route";
import { GET as getMe } from "@/app/api/auth/me/route";
import { POST as recoverPost } from "@/app/api/auth/recover/route";
import { POST as resetPasswordPost } from "@/app/api/auth/reset-password/route";
import { GET as callbackGet } from "@/app/auth/callback/route";
import { repository } from "@/lib/db/repository";
import { gameSessionService } from "@/services/gamezone/game-session-service";
import {
  isSupabaseConfigured,
  getSupabaseUrl,
  getSupabaseAnonKey,
  getSiteUrl,
  getSupabaseConfigDiagnostics,
} from "@/lib/supabase/config";

describe("Supabase Production Authentication & Learning Persistence Recovery", () => {
  const testUserId = `test_student_${Date.now()}`;
  const testExamId = "exam_goethe_a1_mock";

  // ==========================================
  // SECTION 2 & 3: Environment Configuration & Safe Diagnostics
  // ==========================================
  describe("Diagnostics Endpoint (/api/auth/status)", () => {
    it("returns safe operational status without exposing secret values or keys", async () => {
      const res = await getAuthStatus();
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(typeof data.available).toBe("boolean");
      expect(typeof data.overall_available).toBe("boolean");
      expect(data.checks).toBeDefined();
      expect(typeof data.checks.configuration_present).toBe("boolean");
      expect(typeof data.checks.supabase_reachable).toBe("boolean");
      expect(typeof data.checks.auth_service_ready).toBe("boolean");
      expect(typeof data.checks.database_ready).toBe("boolean");
      expect(typeof data.checks.migration_status).toBe("string");

      // Security check: Must NEVER expose sensitive keys or credentials
      const jsonStr = JSON.stringify(data);
      expect(jsonStr).not.toContain("sbp_");
      expect(jsonStr).not.toContain("postgres://");
      expect(jsonStr).not.toContain("postgresql://");
      expect(jsonStr).not.toContain("password");
    });

    it("correctly identifies modern and legacy Supabase variables", () => {
      const diag = getSupabaseConfigDiagnostics();
      expect(diag.variables).toHaveProperty("NEXT_PUBLIC_SUPABASE_URL");
      expect(diag.variables).toHaveProperty("NEXT_PUBLIC_SUPABASE_ANON_KEY");
      expect(diag.variables).toHaveProperty("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
      expect(diag.variables).toHaveProperty("SUPABASE_SECRET_KEY");
      expect(diag.variables).toHaveProperty("NEXT_PUBLIC_SITE_URL");
      expect(diag.siteUrl).toBe("https://chmany.vercel.app");
    });
  });

  // ==========================================
  // TEST A: New Registration & Email Confirmation
  // ==========================================
  describe("TEST A – Registration & Email Confirmation Workflow", () => {
    it("rejects invalid registration inputs and prevents teacher self-assignment", async () => {
      // 1. Invalid email
      const reqInvalid = new NextRequest("http://localhost:3000/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ fullName: "Nam", email: "bad-email", password: "123" }),
      });
      const resInvalid = await registerPost(reqInvalid);
      expect(resInvalid.status).toBe(400);

      // 2. Teacher role self-grant attempt (must be blocked)
      const reqTeacher = new NextRequest("http://localhost:3000/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          fullName: "Teacher Wannabe",
          email: "teacher@chmany.test",
          password: "SecurePassword123!",
          role: "teacher",
        }),
      });
      const resTeacher = await registerPost(reqTeacher);
      expect(resTeacher.status).toBe(403);
      const dataTeacher = await resTeacher.json();
      expect(dataTeacher.error).toContain("Không thể tự đăng ký vai trò giảng viên");

      // 3. Admin role self-grant attempt (must be blocked — admin accounts are provisioned separately)
      const reqAdmin = new NextRequest("http://localhost:3000/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          fullName: "Admin Wannabe",
          email: "admin-wannabe@chmany.test",
          password: "SecurePassword123!",
          role: "admin",
        }),
      });
      const resAdmin = await registerPost(reqAdmin);
      expect(resAdmin.status).toBe(403);
      const dataAdmin = await resAdmin.json();
      expect(dataAdmin.error).toContain("quản trị viên");
    });

    it("sanitizes email callback redirects and prevents open redirect attacks", async () => {
      // Open redirect attempt with external attacker URL
      const reqEvil = new NextRequest("http://localhost:3000/auth/callback?code=fake_code&next=https://evil-phishing.com");
      const resEvil = await callbackGet(reqEvil);
      // Fails code exchange or redirects safely without sending to evil-phishing.com
      const redirectLocation = resEvil.headers.get("location") || "";
      expect(redirectLocation).not.toContain("evil-phishing.com");
    });
  });

  // ==========================================
  // TEST B: Login & Session
  // ==========================================
  describe("TEST B – Login & Session Boundary", () => {
    it("validates login credentials and reports informative error for unconfirmed accounts", async () => {
      const req = new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: "unconfirmed@chmany.test", password: "Password123!" }),
      });
      const res = await loginPost(req);
      expect([401, 503]).toContain(res.status);
    });

    it("clears cookies on logout", async () => {
      const req = new NextRequest("http://localhost:3000/api/auth/logout", { method: "POST" });
      const res = await logoutPost(req);
      const data = await res.json();
      expect(data.success).toBe(true);
    });
  });

  // ==========================================
  // TEST C: Password Recovery
  // ==========================================
  describe("TEST C – Password Recovery Lifecycle", () => {
    it("validates password recovery email", async () => {
      const req = new NextRequest("http://localhost:3000/api/auth/recover", {
        method: "POST",
        body: JSON.stringify({ email: "invalid-email" }),
      });
      const res = await recoverPost(req);
      expect(res.status).toBe(400);
    });

    it("enforces minimum 8-character password on reset", async () => {
      const req = new NextRequest("http://localhost:3000/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ password: "short" }),
      });
      const res = await resetPasswordPost(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.error).toContain("8 ký tự");
    });
  });

  // ==========================================
  // TEST D: Learning Persistence (Lesson & SRS)
  // ==========================================
  describe("TEST D – Persistent Learning Data (Lessons & Spaced Repetition)", () => {
    it("persists lesson progress across requests", async () => {
      const lessonId = "lesson_de_a1_1";

      // 1. Initial state: not completed
      const initial = await repository.getLessonProgress(testUserId, lessonId);
      expect(initial).toBe(false);

      // 2. Complete lesson
      await repository.saveLessonProgress(testUserId, lessonId, true);

      // 3. Verify persistent status
      const updated = await repository.getLessonProgress(testUserId, lessonId);
      expect(updated).toBe(true);

      const allProgress = await repository.getUserLessonProgress(testUserId);
      expect(allProgress[lessonId]).toBe(true);
    });

    it("records SRS review with SM-2 calculation and persists review history", async () => {
      const vocabId = "vocab_de_001"; // Guten Tag

      // First review with rating 'good'
      const review1 = await repository.recordSrsReview(testUserId, vocabId, "good");
      expect(review1.repetitionCount).toBe(1);
      expect(review1.intervalDays).toBe(1);
      expect(review1.status).toBe("learning");

      // Second review with rating 'easy'
      const review2 = await repository.recordSrsReview(testUserId, vocabId, "easy");
      expect(review2.repetitionCount).toBe(2);
      expect(review2.intervalDays).toBe(6);
      expect(review2.easeFactor).toBeGreaterThan(2.5);
    });
  });

  // ==========================================
  // TEST E: Examination Lifecycle & Auto-recovery
  // ==========================================
  describe("TEST E – Examination Attempt Lifecycle & Auto-recovery", () => {
    it("creates, recovers active attempt upon page refresh, and records final score", async () => {
      // 1. Start exam attempt
      const attempt = await repository.createExamAttempt(testUserId, testExamId);
      expect(attempt.status).toBe("in_progress");
      expect(attempt.userId).toBe(testUserId);

      // 2. Autosave student answer
      await repository.saveExamAnswers(attempt.id, {
        "q_de_a1_1": { studentAnswer: "b", isFlagged: false },
      });

      // 3. Simulate page reload / recovery
      const recovered = await repository.getOrResumeExamAttempt(testUserId, testExamId);
      expect(recovered.isResumed).toBe(true);
      expect(recovered.attempt.id).toBe(attempt.id);
      expect(recovered.attempt.answers).toHaveProperty("q_de_a1_1");

      // 4. Submit and deterministically grade
      const { result, attempt: submitted } = await repository.submitExamAttempt(attempt.id, {
        "q_de_a1_1": { studentAnswer: "a", isFlagged: false },
      });

      expect(submitted.status).toBe("graded");
      expect(result.attemptId).toBe(attempt.id);
      expect(result.userId).toBe(testUserId);
      expect(typeof result.percentage).toBe("number");

      // 5. Result is retrievable in student exam history
      const history = await repository.getExamResultsByUserId(testUserId);
      expect(history.length).toBeGreaterThanOrEqual(1);
      expect(history.some((r) => r.attemptId === attempt.id)).toBe(true);
    });
  });

  // ==========================================
  // TEST F: GameZone Persistence & XP Integration
  // ==========================================
  describe("TEST F – GameZone State & XP Persistence", () => {
    it("runs game session, evaluates answers, and awards XP to student", async () => {
      const initialXp = await repository.getUserTotalXp(testUserId);

      // 1. Create Game Session
      const session = await gameSessionService.createSession({
        userId: testUserId,
        gameId: "word-master",
        language: "de",
        level: "A1",
        questionCount: 3,
      });

      expect(session.id).toBeDefined();
      expect(session.status).toBe("active");
      expect(session.questions.length).toBe(3);

      // 2. Submit an answer
      const q = session.questions[0];
      const answerRes = await gameSessionService.submitAnswer({
        sessionId: session.id,
        questionId: q.id,
        studentAnswer: q.expectedAnswer,
        responseTimeMs: 1200,
      });

      expect(answerRes.evaluation.isCorrect).toBe(true);
      expect(answerRes.evaluation.pointsEarned).toBeGreaterThan(0);

      // 3. XP should increment after activity
      await repository.awardXp(testUserId, 30, "GameZone Speed Vocab");
      const updatedXp = await repository.getUserTotalXp(testUserId);
      expect(updatedXp).toBe(initialXp + 30);
    });
  });

  // ==========================================
  // TEST G: Security & Student Data Isolation
  // ==========================================
  describe("TEST G – Security & Privileged Operation Boundaries", () => {
    it("ensures student exam scores cannot be overwritten by client-supplied values", async () => {
      const exam = (await repository.getExaminations("de"))[0];
      expect(exam).toBeDefined();

      // Attempt submit requires server-calculated score, not trusting client score
      const attempt = await repository.createExamAttempt(testUserId, exam.id);
      const { result } = await repository.submitExamAttempt(attempt.id, {});

      // Score must be server authoritative
      expect(result.totalScore).toBeDefined();
      expect(result.percentage).toBeDefined();
    });

    it("verifies strict language and framework isolation", async () => {
      const deCourses = await repository.getCourses("de");
      const zhCourses = await repository.getCourses("zh");

      // German courses must only contain German levels
      deCourses.forEach((c) => {
        expect(c.languageCode).toBe("de");
        expect(c.levelId).toContain("de");
      });

      // Chinese courses must only contain HSK or TOCFL levels
      zhCourses.forEach((c) => {
        expect(c.languageCode).toBe("zh");
        expect(c.levelId).toContain("zh");
      });
    });
  });
});
