import { NextRequest, NextResponse } from "next/server";
import { paymentService } from "@/services/payment/payment-service";
import { getEffectivePaymentConfig } from "@/lib/settings/platform-settings";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";

export async function POST(request: NextRequest) {
  const rateLimited = await enforceRateLimitAsync(request, {
    namespace: "payment:webhook",
    limit: 120,
    windowMs: 60 * 1000,
    failClosed: true,
  });
  if (rateLimited) return rateLimited;

  const paymentConfig = await getEffectivePaymentConfig();
  if (paymentConfig.status !== "available") {
    return NextResponse.json({ error: paymentConfig.message }, { status: 503 });
  }

  try {
    const rawBody = await request.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json({ error: "Payload webhook không hợp lệ" }, { status: 400 });
    }

    const signature =
      request.headers.get("x-signature") ||
      request.headers.get("x-payos-signature") ||
      (typeof rawBody.signature === "string" ? rawBody.signature : undefined);

    const result = await paymentService.processPaymentWebhook(rawBody, signature);

    if (!result.success) {
      const status =
        result.error === "INVALID_SIGNATURE"
          ? 401
          : result.error === "ACTIVATION_FAILED" || result.error === "PAYMENTS_DISABLED"
            ? 503
            : 400;
      return NextResponse.json(
        { code: "01", desc: result.message, error: result.error },
        { status }
      );
    }

    // Never return internal order PII (userId, ipAddress, bankAccount, metadata) in webhook ACK.
    return NextResponse.json({
      code: "00",
      desc: "Success",
      data: {
        orderCode: result.order?.orderCode ?? null,
        status: result.order?.status ?? "completed",
      },
    });
  } catch (error: unknown) {
    console.error("Payment webhook error:", error);
    return NextResponse.json(
      { code: "99", desc: "Internal Server Error" },
      { status: 500 }
    );
  }
}

