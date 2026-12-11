import crypto from "node:crypto";
import { logger } from "@/lib/observability/logger";

export type PasswordRejectionCode = "WEAK_PASSWORD" | "LEAKED_PASSWORD";

export interface PasswordSecurityResult {
  allowed: boolean;
  code?: PasswordRejectionCode;
  error?: string;
  breachCount?: number;
  hibpChecked: boolean;
}

const HIBP_RANGE_API_BASE = "https://api.pwnedpasswords.com/range";
const HIBP_TIMEOUT_MS = 2500;

/**
 * Curated offline blocklist of extremely common global & Vietnamese passwords
 * so trivial credentials are rejected immediately even without network access.
 */
const COMMON_WEAK_PASSWORDS = new Set([
  "password",
  "password1",
  "password123",
  "passw0rd",
  "p@ssw0rd",
  "12345678",
  "123456789",
  "1234567890",
  "12341234",
  "87654321",
  "00000000",
  "11111111",
  "66666666",
  "88888888",
  "99999999",
  "qwerty12",
  "qwerty123",
  "qwertyuiop",
  "abc12345",
  "abcd1234",
  "admin123",
  "admin1234",
  "welcome1",
  "welcome123",
  "letmein1",
  "iloveyou",
  "iloveyou1",
  "1q2w3e4r",
  "zaq12wsx",
  "matkhau1",
  "matkhau123",
  "vietnam1",
  "vietnam123",
  "chmany123",
  "chmany2026",
]);

/**
 * Deterministic local password policy (runs synchronously, zero external dependency).
 */
export function evaluateLocalPasswordStrength(
  password: string,
  context?: { email?: string }
): Omit<PasswordSecurityResult, "hibpChecked"> {
  if (password.length < 8) {
    return {
      allowed: false,
      code: "WEAK_PASSWORD",
      error: "Mật khẩu phải chứa ít nhất 8 ký tự.",
    };
  }

  if (password.length > 128) {
    return {
      allowed: false,
      code: "WEAK_PASSWORD",
      error: "Mật khẩu tối đa 128 ký tự.",
    };
  }

  const normalized = password.trim().toLowerCase();

  if (/(.)\1{7,}/.test(password)) {
    return {
      allowed: false,
      code: "WEAK_PASSWORD",
      error: "Mật khẩu quá đơn giản (lặp lại một ký tự). Vui lòng chọn mật khẩu mạnh hơn.",
    };
  }

  if (COMMON_WEAK_PASSWORDS.has(normalized)) {
    return {
      allowed: false,
      code: "WEAK_PASSWORD",
      error:
        "Mật khẩu này quá phổ biến và dễ bị đoán. Vui lòng chọn mật khẩu khác mạnh và duy nhất.",
    };
  }

  if (context?.email) {
    const emailLower = context.email.trim().toLowerCase();
    const localPart = emailLower.split("@")[0] ?? "";
    if (
      normalized === emailLower ||
      (localPart.length >= 4 && normalized === localPart)
    ) {
      return {
        allowed: false,
        code: "WEAK_PASSWORD",
        error: "Không nên dùng địa chỉ email làm mật khẩu. Vui lòng chọn mật khẩu khác.",
      };
    }
  }

  const hasLetter = /[A-Za-z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  if (!hasLetter || !hasDigit) {
    return {
      allowed: false,
      code: "WEAK_PASSWORD",
      error:
        "Mật khẩu cần kết hợp ít nhất 1 chữ cái và 1 chữ số (tối thiểu 8 ký tự) để bảo vệ tài khoản.",
    };
  }

  return { allowed: true };
}

/**
 * Privacy-preserving HaveIBeenPwned k-anonymity check:
 *   - Computes SHA-1 locally on server; ONLY the first 5 hex characters are sent.
 *   - Uses `Add-Padding: true` to mitigate response-length side channels.
 *   - Raw password and full SHA-1 hash NEVER leave this server and are NEVER logged.
 *   - Fails open on transient HIBP network outages so auth remains available.
 */
export async function checkHibpLeakedPassword(
  password: string
): Promise<{ leaked: boolean; breachCount: number; checked: boolean }> {
  if (
    process.env.NODE_ENV === "test" &&
    process.env.CHMANY_TEST_HIBP !== "true"
  ) {
    return { leaked: false, breachCount: 0, checked: false };
  }

  const sha1 = crypto
    .createHash("sha1")
    .update(password, "utf8")
    .digest("hex")
    .toUpperCase();
  const prefix = sha1.slice(0, 5);
  const suffix = sha1.slice(5);

  try {
    const response = await fetch(`${HIBP_RANGE_API_BASE}/${prefix}`, {
      method: "GET",
      headers: {
        "Add-Padding": "true",
        "User-Agent": "ChMany-Password-Security/1.0",
      },
      signal: AbortSignal.timeout(HIBP_TIMEOUT_MS),
    });

    if (!response.ok) {
      logger.warn("password_policy.hibp_http_error", { status: response.status });
      return { leaked: false, breachCount: 0, checked: false };
    }

    const body = await response.text();
    const lines = body.split(/\r?\n/);

    for (const rawLine of lines) {
      const sepIdx = rawLine.indexOf(":");
      if (sepIdx <= 0) continue;
      const candidateSuffix = rawLine.slice(0, sepIdx).trim().toUpperCase();
      if (candidateSuffix !== suffix) continue;

      const count = Number.parseInt(rawLine.slice(sepIdx + 1).trim(), 10);
      // HIBP Add-Padding emits dummy rows with count === 0; only count > 0 is a real breach
      if (Number.isFinite(count) && count > 0) {
        return { leaked: true, breachCount: count, checked: true };
      }
      return { leaked: false, breachCount: 0, checked: true };
    }

    return { leaked: false, breachCount: 0, checked: true };
  } catch (err) {
    logger.warn("password_policy.hibp_unavailable", {
      errorName: err instanceof Error ? err.name : "unknown",
    });
    return { leaked: false, breachCount: 0, checked: false };
  }
}

/**
 * Full password security gate used by registration and password reset routes:
 *   1. Synchronous strength & common-password check.
 *   2. Free HaveIBeenPwned k-anonymity leaked-password check.
 */
export async function validatePasswordSecurity(
  password: string,
  context?: { email?: string }
): Promise<PasswordSecurityResult> {
  const local = evaluateLocalPasswordStrength(password, context);
  if (!local.allowed) {
    return {
      ...local,
      hibpChecked: false,
    };
  }

  const hibp = await checkHibpLeakedPassword(password);
  if (hibp.leaked) {
    return {
      allowed: false,
      code: "LEAKED_PASSWORD",
      breachCount: hibp.breachCount,
      hibpChecked: true,
      error:
        "Mật khẩu này đã xuất hiện trong các vụ rò rỉ dữ liệu công khai (HaveIBeenPwned). Vui lòng chọn một mật khẩu khác mạnh và duy nhất để bảo vệ tài khoản.",
    };
  }

  return {
    allowed: true,
    hibpChecked: hibp.checked,
  };
}
