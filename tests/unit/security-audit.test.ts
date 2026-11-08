import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { repository } from "@/lib/db/repository";
import {
  getAuthenticatedUser,
  requireAuth,
  requireRole,
  canAccessAttempt,
  isAdmin,
  isTeacher,
} from "@/lib/auth/server-auth";
import {
  validateUploadedFile,
  sanitizeFilename,
  MAX_AUDIO_SIZE_BYTES,
  MAX_IMAGE_SIZE_BYTES,
} from "@/lib/validation/upload-security";
import { ExamAttempt, Profile } from "@/types";

describe("Security Audit: Authentication, Authorization & RBAC", () => {
  afterEach(() => vi.unstubAllEnvs());
  const studentUser: Profile = {
    id: "sec_student_01",
    email: "student@test.chmany.vn",
    fullName: "Student Alpha",
    preferredLocale: "vi-VN",
    preferredChineseScript: "simplified",
    timezone: "Asia/Ho_Chi_Minh",
    roles: ["student"],
    createdAt: new Date().toISOString(),
  };

  const teacherUser: Profile = {
    id: "sec_teacher_01",
    email: "teacher@test.chmany.vn",
    fullName: "Teacher Beta",
    preferredLocale: "vi-VN",
    preferredChineseScript: "traditional",
    timezone: "Asia/Ho_Chi_Minh",
    roles: ["teacher"],
    createdAt: new Date().toISOString(),
  };

  const adminUser: Profile = {
    id: "sec_admin_01",
    email: "admin@test.chmany.vn",
    fullName: "Admin Gamma",
    preferredLocale: "vi-VN",
    preferredChineseScript: "simplified",
    timezone: "Asia/Ho_Chi_Minh",
    roles: ["admin", "super_admin"],
    createdAt: new Date().toISOString(),
  };

  // =========================================================================
  // 1. AUTHENTICATION & ROLE-BASED ACCESS CONTROL (RBAC)
  // =========================================================================
  describe("Authentication & RBAC Enforcement", () => {
    it("rejects unauthenticated requests with 401 Unauthorized", async () => {
      const req = new NextRequest("http://localhost:3000/api/admin/dashboard");
      await expect(requireAuth(req)).rejects.toThrow(/Unauthorized/i);
    });

    it("does not treat caller-provided IDs as authenticated identities", async () => {
      vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
      vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
      const req = new NextRequest("http://localhost:3000/api/dashboard", {
        headers: { "x-user-id": "sec_student_01", authorization: "Bearer ey.fake.admin" },
      });
      await expect(getAuthenticatedUser(req)).resolves.toBeNull();
    });

    it("blocks student role from accessing admin-only actions (403 Forbidden)", async () => {
      vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
      vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
      const studentReq = new NextRequest("http://localhost:3000/api/admin/users", { headers: { "x-user-id": "sec_student_01" } });
      await expect(requireRole(studentReq, ["admin", "super_admin"])).rejects.toThrow(/Unauthorized/i);
    });

    it("does not authenticate a fabricated admin profile from an ID header", async () => {
      vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
      vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
      const adminReq = new NextRequest("http://localhost:3000/api/admin/users", { headers: { "x-user-id": adminUser.id } });
      await expect(requireRole(adminReq, ["admin", "super_admin"])).rejects.toThrow(/Unauthorized/i);
    });
  });

  // =========================================================================
  // 2. IDOR (INSECURE DIRECT OBJECT REFERENCE) & STUDENT PRIVACY
  // =========================================================================
  describe("IDOR Defense & Student Privacy", () => {
    const studentAAttempt: ExamAttempt = {
      id: "attempt_student_a",
      userId: "student_a_id",
      examinationId: "exam_goethe_a1_mock",
      status: "in_progress",
      startedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 3600000).toISOString(),
      answers: {},
    };

    it("prevents Student B from modifying or submitting Student A's exam attempt", () => {
      const studentB: Profile = {
        id: "student_b_id",
        email: "student_b@chmany.vn",
        fullName: "Student B",
        preferredLocale: "vi-VN",
        preferredChineseScript: "simplified",
        timezone: "Asia/Ho_Chi_Minh",
        roles: ["student"],
        createdAt: new Date().toISOString(),
      };

      // Student B must be denied access to Student A's attempt
      expect(canAccessAttempt(studentB, studentAAttempt)).toBe(false);

      // Student A must have access to their own attempt
      const studentA: Profile = {
        id: "student_a_id",
        email: "student_a@chmany.vn",
        fullName: "Student A",
        preferredLocale: "vi-VN",
        preferredChineseScript: "simplified",
        timezone: "Asia/Ho_Chi_Minh",
        roles: ["student"],
        createdAt: new Date().toISOString(),
      };
      expect(canAccessAttempt(studentA, studentAAttempt)).toBe(true);
    });

    it("permits teachers and administrators to inspect student attempts for grading and auditing", () => {
      expect(canAccessAttempt(teacherUser, studentAAttempt)).toBe(true);
      expect(canAccessAttempt(adminUser, studentAAttempt)).toBe(true);
    });
  });

  // =========================================================================
  // 3. EXAMINATION DATA PROTECTION & SOLUTION CONCEALMENT
  // =========================================================================
  describe("Exam Solution Secrecy (Pre-Submission Concealment)", () => {
    it("guarantees no question solutions or explanations are exposed in active exam payloads", async () => {
      const exam = await repository.getExaminationById("exam_goethe_a1_mock", true);
      expect(exam).not.toBeNull();

      for (const section of exam?.sections || []) {
        for (const question of section.questions || []) {
          expect(question.correctAnswer).toBeUndefined();
          expect(question.explanationVi).toBeUndefined();
        }
      }
    });
  });

  // =========================================================================
  // 4. FILE UPLOAD SECURITY & EXPLOIT PREVENTION
  // =========================================================================
  describe("File Upload Security Validation", () => {
    it("blocks SVG files to prevent Stored XSS attacks", () => {
      const result = validateUploadedFile(
        "exploit_graphic.svg",
        "image/svg+xml",
        2048
      );
      expect(result.isValid).toBe(false);
      expect(result.error).toMatch(/bị cấm/i);
    });

    it("blocks executable and script files (.php, .exe, .sh, .js)", () => {
      const exes = ["webshell.php", "malware.exe", "script.sh", "payload.js"];
      for (const file of exes) {
        const result = validateUploadedFile(file, "application/octet-stream", 1024);
        expect(result.isValid).toBe(false);
      }
    });

    it("sanitizes path traversal attempts in filenames", () => {
      const maliciousNames = [
        "../../../../etc/passwd",
        "..\\..\\windows\\system32\\cmd.exe",
        "nested/path/to/audio.mp3",
        "image\0nullbyte.png",
      ];

      for (const name of maliciousNames) {
        const clean = sanitizeFilename(name);
        expect(clean).not.toContain("..");
        expect(clean).not.toContain("/");
        expect(clean).not.toContain("\\");
        expect(clean).not.toContain("\0");
      }
    });

    it("rejects files exceeding size limits", () => {
      // Audio over 15MB
      const hugeAudio = validateUploadedFile(
        "huge_track.mp3",
        "audio/mp3",
        MAX_AUDIO_SIZE_BYTES + 1024
      );
      expect(hugeAudio.isValid).toBe(false);
      expect(hugeAudio.error).toMatch(/vượt quá dung lượng/i);

      // Image over 5MB
      const hugeImage = validateUploadedFile(
        "huge_image.png",
        "image/png",
        MAX_IMAGE_SIZE_BYTES + 1024
      );
      expect(hugeImage.isValid).toBe(false);
      expect(hugeImage.error).toMatch(/vượt quá dung lượng/i);
    });

    it("approves legitimate audio and raster image files with sanitized unique names", () => {
      const validAudio = validateUploadedFile("dialogue_sample.mp3", "audio/mp3", 1024 * 500);
      expect(validAudio.isValid).toBe(true);
      expect(validAudio.sanitizedFilename).toMatch(/\.mp3$/);
      expect(validAudio.category).toBe("audio");

      const validImage = validateUploadedFile("infographic.png", "image/png", 1024 * 300);
      expect(validImage.isValid).toBe(true);
      expect(validImage.sanitizedFilename).toMatch(/\.png$/);
      expect(validImage.category).toBe("image");
    });
  });
});
