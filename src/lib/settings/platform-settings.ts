import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { shouldUseInMemoryRepository } from "@/lib/db/repository";
import { LIFETIME_PRO_PRICE_VND } from "@/lib/subscription";
import type { PaymentActivationMode, PaymentAvailability } from "@/config/payment-readiness";

export interface StoredPaymentSettings {
  bankId?: string;
  bankName?: string;
  accountNo?: string;
  accountName?: string;
  manualTransferEnabled?: boolean;
  payosChecksumKey?: string;
  lifetimePriceVnd?: number;
  paymentsLocked?: boolean;
  paymentLockReason?: string;
}

export const DEFAULT_PAYMENT_LOCK_REASON =
  "Cổng thanh toán trực tuyến đang tạm khóa trong thời gian hoàn tất thủ tục thông báo với Bộ Công Thương. Trong thời gian này, bạn vẫn có thể học và luyện tập miễn phí các nội dung nền tảng.";

export interface StoredAISettings {
  provider?: "auto" | "gemini" | "openai";
  geminiApiKey?: string;
  geminiModel?: string;
  openaiApiKey?: string;
  openaiModel?: string;
}

export interface EffectivePaymentConfig {
  bankId: string;
  bankName: string;
  accountNo: string;
  accountName: string;
  manualTransferEnabled: boolean;
  payosChecksumKey: string;
  lifetimePriceVnd: number;
  paymentsLocked: boolean;
  paymentLockReason: string;
  activationMode: PaymentActivationMode;
  status: PaymentAvailability;
  message: string;
  source: "database" | "env" | "unconfigured";
  updatedAt?: string;
}

export interface EffectiveAIConfig {
  provider: "auto" | "gemini" | "openai";
  geminiApiKey: string;
  geminiModel: string;
  openaiApiKey: string;
  openaiModel: string;
  writingAvailable: boolean;
  speakingAvailable: boolean;
  tutorAiAvailable: boolean;
  activeDisplayName: string;
  source: "database" | "env" | "unconfigured";
  updatedAt?: string;
}

export const VIETNAM_POPULAR_BANKS = [
  { bankId: "MB", bankName: "MB Bank (Ngân hàng Quân đội)" },
  { bankId: "VCB", bankName: "Vietcombank" },
  { bankId: "TCB", bankName: "Techcombank" },
  { bankId: "ACB", bankName: "ACB (Á Châu)" },
  { bankId: "BIDV", bankName: "BIDV" },
  { bankId: "ICB", bankName: "VietinBank" },
  { bankId: "VPB", bankName: "VPBank" },
  { bankId: "TPB", bankName: "TPBank" },
  { bankId: "STB", bankName: "Sacombank" },
  { bankId: "VBA", bankName: "Agribank" },
  { bankId: "VIB", bankName: "VIB" },
  { bankId: "SHB", bankName: "SHB" },
  { bankId: "HDB", bankName: "HDBank" },
  { bankId: "OCB", bankName: "OCB" },
  { bankId: "MSB", bankName: "MSB" },
  { bankId: "SEAB", bankName: "SeABank" },
] as const;

const PAYMENT_KEY = "payment_config";
const AI_KEY = "ai_config";
const CACHE_TTL_MS = 5 * 60 * 1000;

interface CacheEntry<T> {
  value: T;
  updatedAt?: string;
  expiresAt: number;
}

const memorySettingsStore = new Map<string, { value: Record<string, unknown>; updatedAt: string }>();
const settingsCache = new Map<string, CacheEntry<Record<string, unknown>>>();

export function invalidatePlatformSettingsCache(key?: string): void {
  if (key) {
    settingsCache.delete(key);
  } else {
    settingsCache.clear();
  }
}

export function resetInMemoryPlatformSettings(): void {
  memorySettingsStore.clear();
  settingsCache.clear();
}

export function maskSecret(value?: string | null): string {
  const clean = (value ?? "").trim();
  if (!clean) return "";
  if (clean.length <= 8) return "••••••••";
  return `${clean.slice(0, 4)}••••${clean.slice(-4)}`;
}

async function readStoredSettingRow(
  key: string
): Promise<{ value: Record<string, unknown>; updatedAt?: string } | null> {
  const cached = settingsCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return { value: cached.value, updatedAt: cached.updatedAt };
  }

  if (shouldUseInMemoryRepository() || !hasAdminSecretConfigured()) {
    const inMem = memorySettingsStore.get(key);
    if (!inMem) return null;
    settingsCache.set(key, {
      value: inMem.value,
      updatedAt: inMem.updatedAt,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
    return inMem;
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from("platform_settings")
      .select("value, updated_at")
      .eq("key", key)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    const parsedValue =
      data.value && typeof data.value === "object"
        ? (data.value as Record<string, unknown>)
        : {};
    const updatedAt = data.updated_at ? String(data.updated_at) : undefined;
    settingsCache.set(key, {
      value: parsedValue,
      updatedAt,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
    return { value: parsedValue, updatedAt };
  } catch {
    return null;
  }
}

async function writeStoredSettingRow(
  key: string,
  value: Record<string, unknown>,
  updatedBy?: string
): Promise<string> {
  const nowIso = new Date().toISOString();

  if (shouldUseInMemoryRepository()) {
    memorySettingsStore.set(key, { value, updatedAt: nowIso });
    invalidatePlatformSettingsCache(key);
    return nowIso;
  }

  if (!hasAdminSecretConfigured()) {
    throw new Error("Máy chủ chưa cấu hình SUPABASE_SECRET_KEY để lưu cấu hình hệ thống.");
  }

  const admin = createAdminClient();
  const { error } = await admin.from("platform_settings").upsert(
    {
      key,
      value,
      updated_by: updatedBy ?? null,
      updated_at: nowIso,
    },
    { onConflict: "key" }
  );

  if (error) {
    throw new Error(error.message || "Không thể lưu cấu hình hệ thống vào Supabase.");
  }

  invalidatePlatformSettingsCache(key);
  return nowIso;
}

export async function getEffectivePaymentConfig(): Promise<EffectivePaymentConfig> {
  const row = await readStoredSettingRow(PAYMENT_KEY);
  const stored = (row?.value ?? {}) as StoredPaymentSettings;

  const hasDbBank = Boolean(
    stored.bankId?.trim() && stored.accountNo?.trim() && stored.accountName?.trim()
  );

  const bankId = (stored.bankId?.trim() || process.env.PAYMENT_BANK_ID?.trim() || "").toUpperCase();
  const bankName =
    stored.bankName?.trim() ||
    process.env.PAYMENT_BANK_NAME?.trim() ||
    VIETNAM_POPULAR_BANKS.find((b) => b.bankId === bankId)?.bankName ||
    bankId;
  const accountNo = stored.accountNo?.trim() || process.env.PAYMENT_ACCOUNT_NO?.trim() || "";
  const accountName = (
    stored.accountName?.trim() ||
    process.env.PAYMENT_ACCOUNT_NAME?.trim() ||
    ""
  ).toUpperCase();

  const payosChecksumKey =
    stored.payosChecksumKey?.trim() ||
    process.env.PAYOS_CHECKSUM_KEY?.trim() ||
    process.env.PAYMENT_WEBHOOK_SECRET?.trim() ||
    "";

  const manualTransferEnabled =
    typeof stored.manualTransferEnabled === "boolean"
      ? stored.manualTransferEnabled
      : process.env.PAYMENT_MANUAL_TRANSFER_ENABLED === "true";

  const lifetimePriceVnd =
    typeof stored.lifetimePriceVnd === "number" &&
    Number.isFinite(stored.lifetimePriceVnd) &&
    stored.lifetimePriceVnd >= 1000
      ? Math.round(stored.lifetimePriceVnd)
      : LIFETIME_PRO_PRICE_VND;

  const paymentsLocked =
    stored.paymentsLocked === true || process.env.PAYMENT_LOCKED === "true";
  const paymentLockReason =
    stored.paymentLockReason?.trim() || DEFAULT_PAYMENT_LOCK_REASON;

  const hasBank = Boolean(bankId && accountNo && accountName);
  let activationMode: PaymentActivationMode = "unconfigured";
  if (!paymentsLocked && hasBank) {
    if (payosChecksumKey) {
      activationMode = "payos_webhook";
    } else if (manualTransferEnabled) {
      activationMode = "manual_vietqr";
    }
  }

  const status: PaymentAvailability =
    paymentsLocked || activationMode === "unconfigured" ? "not_available" : "available";

  let message =
    "Thanh toán trực tuyến hiện chưa khả dụng. Vui lòng cấu hình tài khoản ngân hàng trong Trang Quản trị (/admin/settings).";
  if (paymentsLocked) {
    message = paymentLockReason;
  } else if (activationMode === "payos_webhook") {
    message = `Thanh toán VietQR tự động kích hoạt gói Nâng cấp vĩnh viễn (${lifetimePriceVnd.toLocaleString("vi-VN")}đ) đã sẵn sàng.`;
  } else if (activationMode === "manual_vietqr") {
    message = `Thanh toán chuyển khoản VietQR (${lifetimePriceVnd.toLocaleString("vi-VN")}đ) đang hoạt động. Tài khoản sẽ được kích hoạt ngay sau khi đối soát giao dịch.`;
  }

  const source: "database" | "env" | "unconfigured" = hasDbBank
    ? "database"
    : hasBank
      ? "env"
      : "unconfigured";

  return {
    bankId,
    bankName,
    accountNo,
    accountName,
    manualTransferEnabled,
    payosChecksumKey,
    lifetimePriceVnd,
    paymentsLocked,
    paymentLockReason,
    activationMode,
    status,
    message,
    source,
    updatedAt: row?.updatedAt,
  };
}

export async function savePaymentSettings(
  input: {
    bankId: string;
    bankName: string;
    accountNo: string;
    accountName: string;
    manualTransferEnabled: boolean;
    payosChecksumKey?: string;
    clearPayosChecksumKey?: boolean;
    lifetimePriceVnd?: number;
    paymentsLocked?: boolean;
    paymentLockReason?: string;
  },
  adminUserId?: string
): Promise<EffectivePaymentConfig> {
  const existingRow = await readStoredSettingRow(PAYMENT_KEY);
  const existing = (existingRow?.value ?? {}) as StoredPaymentSettings;

  const nextPayosKey = input.clearPayosChecksumKey
    ? ""
    : input.payosChecksumKey?.trim()
      ? input.payosChecksumKey.trim()
      : existing.payosChecksumKey?.trim() || "";

  const nextValue: StoredPaymentSettings = {
    bankId: input.bankId.trim().toUpperCase(),
    bankName: input.bankName.trim(),
    accountNo: input.accountNo.trim().replace(/\s+/g, ""),
    accountName: input.accountName.trim().toUpperCase(),
    manualTransferEnabled: input.manualTransferEnabled,
    payosChecksumKey: nextPayosKey,
    lifetimePriceVnd:
      typeof input.lifetimePriceVnd === "number" && input.lifetimePriceVnd >= 1000
        ? Math.round(input.lifetimePriceVnd)
        : existing.lifetimePriceVnd ?? LIFETIME_PRO_PRICE_VND,
    paymentsLocked:
      typeof input.paymentsLocked === "boolean"
        ? input.paymentsLocked
        : existing.paymentsLocked ?? false,
    paymentLockReason:
      typeof input.paymentLockReason === "string" && input.paymentLockReason.trim()
        ? input.paymentLockReason.trim()
        : existing.paymentLockReason ?? DEFAULT_PAYMENT_LOCK_REASON,
  };

  await writeStoredSettingRow(PAYMENT_KEY, nextValue as Record<string, unknown>, adminUserId);
  return getEffectivePaymentConfig();
}

export const DEFAULT_GEMINI_MODEL = "gemini-4-hydrogen";

function normalizeGeminiModel(raw?: string | null): string {
  const clean = (raw ?? "").trim();
  if (!clean) return DEFAULT_GEMINI_MODEL;
  if (
    clean === "gemini-1.5-flash" ||
    clean === "gemini-2.0-flash" ||
    clean === "gemini-2.5-flash"
  ) {
    return DEFAULT_GEMINI_MODEL;
  }
  return clean;
}

export async function getEffectiveAIConfig(): Promise<EffectiveAIConfig> {
  const row = await readStoredSettingRow(AI_KEY);
  const stored = (row?.value ?? {}) as StoredAISettings;

  const rawProvider = (
    stored.provider ||
    process.env.AI_PROVIDER?.trim().toLowerCase() ||
    "auto"
  ).toLowerCase();
  const provider: "auto" | "gemini" | "openai" =
    rawProvider === "gemini" || rawProvider === "openai" ? rawProvider : "auto";

  const hasDbGemini = Boolean(stored.geminiApiKey?.trim());
  const hasDbOpenai = Boolean(stored.openaiApiKey?.trim());

  const geminiApiKey = stored.geminiApiKey?.trim() || process.env.GEMINI_API_KEY?.trim() || "";
  const geminiModel = normalizeGeminiModel(
    stored.geminiModel?.trim() || process.env.GEMINI_MODEL?.trim()
  );
  const openaiApiKey = stored.openaiApiKey?.trim() || process.env.OPENAI_API_KEY?.trim() || "";
  const openaiModel =
    stored.openaiModel?.trim() || process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";

  const geminiConfigured = Boolean(geminiApiKey);
  const openaiConfigured = Boolean(openaiApiKey);

  let writingAvailable = false;
  let activeDisplayName = "Chấm bài viết chưa được cấu hình";

  if (provider === "gemini") {
    writingAvailable = geminiConfigured;
    if (geminiConfigured) activeDisplayName = `Google Gemini (${geminiModel})`;
  } else if (provider === "openai") {
    writingAvailable = openaiConfigured;
    if (openaiConfigured) activeDisplayName = `OpenAI (${openaiModel})`;
  } else {
    if (geminiConfigured) {
      writingAvailable = true;
      activeDisplayName = `Google Gemini (${geminiModel})`;
    } else if (openaiConfigured) {
      writingAvailable = true;
      activeDisplayName = `OpenAI (${openaiModel})`;
    }
  }

  const speakingAvailable = geminiConfigured;
  const tutorAiAvailable = geminiConfigured;

  const source: "database" | "env" | "unconfigured" =
    hasDbGemini || hasDbOpenai
      ? "database"
      : geminiConfigured || openaiConfigured
        ? "env"
        : "unconfigured";

  return {
    provider,
    geminiApiKey,
    geminiModel,
    openaiApiKey,
    openaiModel,
    writingAvailable,
    speakingAvailable,
    tutorAiAvailable,
    activeDisplayName,
    source,
    updatedAt: row?.updatedAt,
  };
}

export async function saveAISettings(
  input: {
    provider?: "auto" | "gemini" | "openai";
    geminiApiKey?: string;
    clearGeminiApiKey?: boolean;
    geminiModel?: string;
    openaiApiKey?: string;
    clearOpenaiApiKey?: boolean;
    openaiModel?: string;
  },
  adminUserId?: string
): Promise<EffectiveAIConfig> {
  const existingRow = await readStoredSettingRow(AI_KEY);
  const existing = (existingRow?.value ?? {}) as StoredAISettings;

  const nextGeminiKey = input.clearGeminiApiKey
    ? ""
    : input.geminiApiKey?.trim()
      ? input.geminiApiKey.trim()
      : existing.geminiApiKey?.trim() || "";

  const nextOpenaiKey = input.clearOpenaiApiKey
    ? ""
    : input.openaiApiKey?.trim()
      ? input.openaiApiKey.trim()
      : existing.openaiApiKey?.trim() || "";

  const nextValue: StoredAISettings = {
    provider: input.provider ?? existing.provider ?? "auto",
    geminiApiKey: nextGeminiKey,
    geminiModel: normalizeGeminiModel(input.geminiModel?.trim() || existing.geminiModel),
    openaiApiKey: nextOpenaiKey,
    openaiModel: input.openaiModel?.trim() || existing.openaiModel || "gpt-4o-mini",
  };

  await writeStoredSettingRow(AI_KEY, nextValue as Record<string, unknown>, adminUserId);
  return getEffectiveAIConfig();
}
