import crypto from "crypto";

export const CURRENT_TERMS_VERSION = "2026-12-07";
export const CURRENT_PRIVACY_VERSION = "2026-12-07";
export const DATA_PROTECTION_LEGAL_BASIS =
  "Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 & Nghị định 356/2025/NĐ-CP";

export function hashIdentifierForAudit(raw?: string | null): string | null {
  const clean = raw?.trim();
  if (!clean) return null;
  return crypto.createHash("sha256").update(clean).digest("hex");
}
