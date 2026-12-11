import crypto from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  checkHibpLeakedPassword,
  evaluateLocalPasswordStrength,
  validatePasswordSecurity,
} from "@/lib/security/password-policy";
import { POST as registerPost } from "@/app/api/auth/register/route";
import { POST as resetPasswordPost } from "@/app/api/auth/reset-password/route";

describe("Password Security & Free HIBP k-Anonymity Leaked Password Protection (CM-02)", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("rejects common weak passwords, repeated characters, missing digits/letters, and email-identical passwords", () => {
    expect(evaluateLocalPasswordStrength("short1").allowed).toBe(false);
    expect(evaluateLocalPasswordStrength("11111111").allowed).toBe(false);
    expect(evaluateLocalPasswordStrength("password123").allowed).toBe(false);
    expect(evaluateLocalPasswordStrength("ChMany2026").allowed).toBe(false);
    expect(evaluateLocalPasswordStrength("onlyletters").allowed).toBe(false);
    expect(evaluateLocalPasswordStrength("9876543210").allowed).toBe(false);
    expect(
      evaluateLocalPasswordStrength("learner123", { email: "learner123@example.com" }).allowed
    ).toBe(false);

    expect(
      evaluateLocalPasswordStrength("VungTinHoc2026!", { email: "learner@example.com" }).allowed
    ).toBe(true);
  });

  it("queries HIBP using k-anonymity (only 5-char SHA-1 prefix + Add-Padding) and rejects leaked passwords", async () => {
    vi.stubEnv("CHMANY_TEST_HIBP", "true");
    const sampleLeaked = "ChManySampleBreached99!";
    const sha1 = crypto
      .createHash("sha1")
      .update(sampleLeaked, "utf8")
      .digest("hex")
      .toUpperCase();
    const prefix = sha1.slice(0, 5);
    const suffix = sha1.slice(5);

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        `00000000000000000000000000000000000:0\r\n${suffix}:4219\r\nFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF:2\r\n`,
        { status: 200 }
      )
    );
    global.fetch = fetchMock;

    const result = await validatePasswordSecurity(sampleLeaked);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [calledUrl, calledInit] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(calledUrl).toBe(`https://api.pwnedpasswords.com/range/${prefix}`);
    expect(calledUrl).not.toContain(suffix);
    expect(calledUrl).not.toContain(sampleLeaked);
    expect((calledInit.headers as Record<string, string>)["Add-Padding"]).toBe("true");

    expect(result.allowed).toBe(false);
    expect(result.code).toBe("LEAKED_PASSWORD");
    expect(result.breachCount).toBe(4219);
    expect(result.hibpChecked).toBe(true);
  });

  it("ignores Add-Padding dummy rows with count 0 and allows unbreached passwords", async () => {
    vi.stubEnv("CHMANY_TEST_HIBP", "true");
    const safePassword = "ChManyUniqueStrong2026#!";
    const sha1 = crypto
      .createHash("sha1")
      .update(safePassword, "utf8")
      .digest("hex")
      .toUpperCase();
    const suffix = sha1.slice(5);

    global.fetch = vi.fn().mockResolvedValue(
      new Response(`${suffix}:0\r\nAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA:15\r\n`, {
        status: 200,
      })
    );

    const res = await checkHibpLeakedPassword(safePassword);
    expect(res.checked).toBe(true);
    expect(res.leaked).toBe(false);
    expect(res.breachCount).toBe(0);
  });

  it("fails open gracefully without logging secrets when HIBP times out or errors", async () => {
    vi.stubEnv("CHMANY_TEST_HIBP", "true");
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const candidate = "ChManyGracefulFailOpen2026!";

    global.fetch = vi.fn().mockRejectedValue(new Error("timeout"));

    const result = await validatePasswordSecurity(candidate);
    expect(result.allowed).toBe(true);
    expect(result.hibpChecked).toBe(false);
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(String(warnSpy.mock.calls[0]?.[0] ?? "")).not.toContain(candidate);
  });

  it("blocks leaked passwords directly on POST /api/auth/register and POST /api/auth/reset-password", async () => {
    vi.stubEnv("CHMANY_TEST_HIBP", "true");
    const breached = "BreachedPass2026!";
    const suffix = crypto
      .createHash("sha1")
      .update(breached, "utf8")
      .digest("hex")
      .toUpperCase()
      .slice(5);

    global.fetch = vi
      .fn()
      .mockImplementation(() =>
        Promise.resolve(new Response(`${suffix}:87\r\n`, { status: 200 }))
      );

    const regRes = await registerPost(
      new NextRequest("http://localhost:3000/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          fullName: "Nguyễn Minh",
          email: "minh@example.com",
          password: breached,
          termsAccepted: true,
        }),
      })
    );
    expect(regRes.status).toBe(400);
    const regBody = await regRes.json();
    expect(regBody.code).toBe("LEAKED_PASSWORD");

    const resetRes = await resetPasswordPost(
      new NextRequest("http://localhost:3000/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ password: breached }),
      })
    );
    expect(resetRes.status).toBe(400);
    const resetBody = await resetRes.json();
    expect(resetBody.code).toBe("LEAKED_PASSWORD");
  });
});
