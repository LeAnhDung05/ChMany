import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import {
  getEffectiveAIConfig,
  getEffectivePaymentConfig,
  maskSecret,
  saveAISettings,
  savePaymentSettings,
  VIETNAM_POPULAR_BANKS,
} from "@/lib/settings/platform-settings";
import { paymentService } from "@/services/payment/payment-service";
import { aiService } from "@/services/ai/ai-service";
import { LIFETIME_PRO_PRICE_VND } from "@/lib/subscription";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const UpdatePaymentSchema = z
  .object({
    bankId: z.string().trim().min(2).max(20),
    bankName: z.string().trim().min(2).max(120),
    accountNo: z.string().trim().min(4).max(32),
    accountName: z.string().trim().min(2).max(120),
    manualTransferEnabled: z.boolean().default(true),
    payosChecksumKey: z.string().trim().max(256).optional(),
    clearPayosChecksumKey: z.boolean().optional(),
    lifetimePriceVnd: z.number().int().min(1000).max(50_000_000).optional(),
    paymentsLocked: z.boolean().optional(),
    paymentLockReason: z.string().trim().max(400).optional(),
  })
  .strict();

const UpdateAISchema = z
  .object({
    provider: z.enum(["auto", "gemini", "openai"]).optional(),
    geminiApiKey: z.string().trim().max(256).optional(),
    clearGeminiApiKey: z.boolean().optional(),
    geminiModel: z.string().trim().min(2).max(80).optional(),
    openaiApiKey: z.string().trim().max(256).optional(),
    clearOpenaiApiKey: z.boolean().optional(),
    openaiModel: z.string().trim().min(2).max(80).optional(),
  })
  .strict();

const PutSettingsSchema = z
  .object({
    payment: UpdatePaymentSchema.optional(),
    ai: UpdateAISchema.optional(),
  })
  .strict()
  .refine((v) => Boolean(v.payment || v.ai), {
    message: "Cần cung cấp dữ liệu cấu hình payment hoặc ai.",
  });

const PostActionSchema = z.discriminatedUnion("action", [
  z
    .object({
      action: z.literal("test_ai"),
      geminiApiKey: z.string().trim().max(256).optional(),
      geminiModel: z.string().trim().max(80).optional(),
    })
    .strict(),
  z
    .object({
      action: z.literal("approve_order"),
      orderCode: z.number().int().positive(),
      note: z.string().trim().max(300).optional(),
    })
    .strict(),
]);

async function recordAdminAudit(
  actorId: string,
  action: string,
  targetId: string,
  metadata: Record<string, unknown>
): Promise<void> {
  if (!hasAdminSecretConfigured()) return;
  try {
    const admin = createAdminClient();
    await admin.from("audit_logs").insert({
      user_id: actorId,
      action,
      entity_type: "platform_settings",
      entity_id: targetId,
      details: metadata,
    });
  } catch {
    // Non-fatal audit log write
  }
}

function buildSettingsResponse(
  payment: Awaited<ReturnType<typeof getEffectivePaymentConfig>>,
  ai: Awaited<ReturnType<typeof getEffectiveAIConfig>>
) {
  return {
    payment: {
      bankId: payment.bankId,
      bankName: payment.bankName,
      accountNo: payment.accountNo,
      accountName: payment.accountName,
      manualTransferEnabled: payment.manualTransferEnabled,
      paymentsLocked: payment.paymentsLocked,
      paymentLockReason: payment.paymentLockReason,
      hasPayosChecksumKey: Boolean(payment.payosChecksumKey),
      maskedPayosChecksumKey: maskSecret(payment.payosChecksumKey),
      lifetimePriceVnd: payment.lifetimePriceVnd || LIFETIME_PRO_PRICE_VND,
      activationMode: payment.activationMode,
      status: payment.status,
      message: payment.message,
      source: payment.source,
      updatedAt: payment.updatedAt ?? null,
    },
    ai: {
      provider: ai.provider,
      hasGeminiApiKey: Boolean(ai.geminiApiKey),
      maskedGeminiApiKey: maskSecret(ai.geminiApiKey),
      geminiModel: ai.geminiModel,
      hasOpenaiApiKey: Boolean(ai.openaiApiKey),
      maskedOpenaiApiKey: maskSecret(ai.openaiApiKey),
      openaiModel: ai.openaiModel,
      writingAvailable: ai.writingAvailable,
      speakingAvailable: ai.speakingAvailable,
      tutorAiAvailable: ai.tutorAiAvailable,
      activeDisplayName: ai.activeDisplayName,
      source: ai.source,
      updatedAt: ai.updatedAt ?? null,
    },
    popularBanks: VIETNAM_POPULAR_BANKS,
  };
}

export async function GET(request: NextRequest) {
  const auth = await authorizeRoute(request, ["admin", "super_admin"]);
  if (auth.response) return auth.response;

  const [payment, ai, orders] = await Promise.all([
    getEffectivePaymentConfig(),
    getEffectiveAIConfig(),
    paymentService.listOrdersForAdmin(30),
  ]);

  return NextResponse.json(
    {
      ...buildSettingsResponse(payment, ai),
      orders,
    },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function PUT(request: NextRequest) {
  const auth = await authorizeRoute(request, ["admin", "super_admin"]);
  if (auth.response || !auth.user) return auth.response ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const raw = await request.json().catch(() => null);
    const parsed = PutSettingsSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dữ liệu cấu hình không hợp lệ.",
          details: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    if (parsed.data.payment) {
      const savedPayment = await savePaymentSettings(parsed.data.payment, auth.user.id);
      await recordAdminAudit(auth.user.id, "update_payment_settings", "payment_config", {
        bankId: savedPayment.bankId,
        bankName: savedPayment.bankName,
        accountNoTail: savedPayment.accountNo.slice(-4),
        manualTransferEnabled: savedPayment.manualTransferEnabled,
        activationMode: savedPayment.activationMode,
        lifetimePriceVnd: savedPayment.lifetimePriceVnd,
      });
    }

    if (parsed.data.ai) {
      const savedAi = await saveAISettings(parsed.data.ai, auth.user.id);
      await recordAdminAudit(auth.user.id, "update_ai_settings", "ai_config", {
        provider: savedAi.provider,
        geminiModel: savedAi.geminiModel,
        hasGeminiApiKey: Boolean(savedAi.geminiApiKey),
        hasOpenaiApiKey: Boolean(savedAi.openaiApiKey),
      });
    }

    const [payment, ai] = await Promise.all([
      getEffectivePaymentConfig(),
      getEffectiveAIConfig(),
    ]);

    return NextResponse.json({
      success: true,
      message: "Đã lưu cấu hình thành công và áp dụng ngay trên hệ thống!",
      ...buildSettingsResponse(payment, ai),
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Không thể lưu cấu hình hệ thống.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await authorizeRoute(request, ["admin", "super_admin"]);
  if (auth.response || !auth.user) return auth.response ?? NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const raw = await request.json().catch(() => null);
  const parsed = PostActionSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Yêu cầu thao tác không hợp lệ.", details: parsed.error.issues },
      { status: 400 }
    );
  }

  if (parsed.data.action === "test_ai") {
    const result = await aiService.testGeminiConnection(
      parsed.data.geminiApiKey,
      parsed.data.geminiModel
    );
    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  }

  const approval = await paymentService.approveOrderManually(
    parsed.data.orderCode,
    auth.user.id,
    parsed.data.note
  );

  if (approval.success) {
    await recordAdminAudit(auth.user.id, "approve_subscription_order", String(parsed.data.orderCode), {
      orderCode: parsed.data.orderCode,
      userId: approval.order?.userId ?? null,
      amountVnd: approval.order?.amountVnd ?? null,
    });
  }

  return NextResponse.json(approval, { status: approval.success ? 200 : 400 });
}
