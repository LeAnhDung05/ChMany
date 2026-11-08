import { describe, it, expect, beforeEach } from "vitest";
import { repository } from "@/lib/db/repository";

describe("ChMany Authentication & User Management Engine", () => {
  const testEmail = `real_user_${Date.now()}@example.com`;
  const testPassword = "SecurePassword123!";

  it("should authenticate seeded default demo accounts with password123", async () => {
    const student = await repository.authenticateUser("student@chmany.edu.vn", "password123");
    expect(student).not.toBeNull();
    expect(student?.email).toBe("student@chmany.edu.vn");
    expect(student?.roles).toContain("student");

    const teacher = await repository.authenticateUser("teacher@chmany.edu.vn", "password123");
    expect(teacher).not.toBeNull();
    expect(teacher?.email).toBe("teacher@chmany.edu.vn");
    expect(teacher?.roles).toContain("teacher");

    const admin = await repository.authenticateUser("admin@chmany.edu.vn", "password123");
    expect(admin).not.toBeNull();
    expect(admin?.email).toBe("admin@chmany.edu.vn");
    expect(admin?.roles).toContain("admin");
  });

  it("should fail authentication with incorrect password", async () => {
    const failed = await repository.authenticateUser("student@chmany.edu.vn", "wrong_password");
    expect(failed).toBeNull();
  });

  it("should fail authentication for non-existent email", async () => {
    const failed = await repository.authenticateUser("nobody@chmany.edu.vn", "any_password");
    expect(failed).toBeNull();
  });

  it("should successfully register a new real user", async () => {
    const newUser = await repository.registerUser({
      fullName: "Trần Minh Quân",
      email: testEmail,
      password: testPassword,
      roles: ["student"],
    });

    expect(newUser).toBeDefined();
    expect(newUser.id).toBeTruthy();
    expect(newUser.fullName).toBe("Trần Minh Quân");
    expect(newUser.email).toBe(testEmail);
    expect(newUser.roles).toEqual(["student"]);

    // Verify lookup by ID and Email
    const byId = await repository.getProfile(newUser.id);
    expect(byId?.email).toBe(testEmail);

    const byEmail = await repository.getProfileByEmail(testEmail);
    expect(byEmail?.id).toBe(newUser.id);
  });

  it("should successfully authenticate newly registered user with their password", async () => {
    const authenticated = await repository.authenticateUser(testEmail, testPassword);
    expect(authenticated).not.toBeNull();
    expect(authenticated?.email).toBe(testEmail);
    expect(authenticated?.fullName).toBe("Trần Minh Quân");
  });

  it("should fail authentication with wrong password for newly registered user", async () => {
    const failed = await repository.authenticateUser(testEmail, "WrongPassword");
    expect(failed).toBeNull();
  });

  it("should reject registration with duplicate email", async () => {
    await expect(
      repository.registerUser({
        fullName: "Duplicate User",
        email: testEmail,
        password: "anotherPassword123",
      })
    ).rejects.toThrow("Địa chỉ email này đã được sử dụng");
  });

  it("should create and retrieve enrollments for the new user", async () => {
    const user = await repository.getProfileByEmail(testEmail);
    expect(user).not.toBeNull();

    const enrollment = {
      id: `enr_${Date.now()}`,
      userId: user!.id,
      languageCode: "de" as const,
      targetFramework: "cefr" as const,
      targetLevel: "A1",
      learningGoal: "exam_prep",
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    await repository.setEnrollment(enrollment);

    const enrollments = await repository.getEnrollments(user!.id);
    expect(enrollments.length).toBeGreaterThanOrEqual(1);
    expect(enrollments.some((e) => e.languageCode === "de")).toBe(true);
  });
});
