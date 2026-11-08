import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { getAuthenticatedUser, requireAuth } from "@/lib/auth/server-auth";

describe("Authentication boundary", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
  });

  afterEach(() => vi.unstubAllEnvs());

  it("does not authenticate unsigned IDs, role cookies, or arbitrary bearer values", async () => {
    const requests = [
      new NextRequest("http://localhost/api/profile", { headers: { "x-user-id": "user_student_demo" } }),
      new NextRequest("http://localhost/api/profile", { headers: { authorization: "Bearer user_admin_demo" } }),
      new NextRequest("http://localhost/api/profile", { headers: { cookie: "auth-user-id=user_student_demo; auth-role=admin" } }),
    ];

    for (const request of requests) {
      await expect(getAuthenticatedUser(request)).resolves.toBeNull();
    }
  });

  it("rejects protected requests when the verified Supabase service is unavailable", async () => {
    const request = new NextRequest("http://localhost/api/profile");
    await expect(requireAuth(request)).rejects.toThrow(/Unauthorized/i);
  });
});
