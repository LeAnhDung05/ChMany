import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { paymentService } from "@/services/payment/payment-service";
import { getEffectivePaymentConfig } from "@/lib/settings/platform-settings";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";
import { isUserLifetimePro } from "@/lib/subscription";
import { SUPPORTED_PAYMENT_METHODS } from "@/types";
import { z } from "zod";

const CreateOrderSchema = z.object({
  tier: z.enum(["pro", "vip"]).default("pro"),
  billingCycle: z.enum(["monthly", "yearly", "lifetime"]).default("lifetime"),
  paymentMethod: z.enum(SUPPORTED_PAYMENT_METHODS).default("vietqr_payos"),
});

export async function POST(request: NextRequest) {
  const paymentConfig = await getEffectivePaymentConfig();
  if (paymentConfig.status !== "available") {
    return NextResponse.json(
      {
        success: false,
        code: paymentConfig.paymentsLocked ? "PAYMENT_TEMPORARILY_LOCKED" : "PAYMENT_UNCONFIGURED",
        paymentsLocked: paymentConfig.paymentsLocked,
        mode: paymentConfig.activationMode,
        error: paymentConfig.message,
      },
      { status: 503 }
    );
  }

  const rateLimited = await enforceRateLimitAsync(request, {
    namespace: "payment:create-order",
    limit: 10,
    windowMs: 10 * 60 * 1000,
    failClosed: true,
  });
  if (rateLimited) return rateLimited;

  try {
    const rawBody = await request.json().catch(() => ({}));
    const parsed = CreateOrderSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu yêu cầu tạo đơn hàng không hợp lệ", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json({ error: "Yêu cầu đăng nhập để nâng cấp tài khoản." }, { status: 401 });
    }

    if (isUserLifetimePro(authUser)) {
      return NextResponse.json(
        {
          success: false,
          code: "ALREADY_LIFETIME_PRO",
          error: "Tài khoản của bạn đã kích hoạt gói Nâng cấp vĩnh viễn (Pro Trọn Đời).",
        },
        { status: 409 }
      );
    }

    const ipAddress =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    const response = await paymentService.createSubscriptionOrder(
      authUser.id,
      {
        tier: parsed.data.tier,
        billingCycle: parsed.data.billingCycle,
        paymentMethod: parsed.data.paymentMethod,
      },
      ipAddress
    );

    return NextResponse.json({
      ...response,
      activationMode: paymentConfig.activationMode,
    });
  } catch (error: unknown) {
    console.error("Payment create order error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Không thể khởi tạo đơn hàng thanh toán",
      },
      { status: 500 }
    );
  }
}

