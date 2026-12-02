import { NextRequest, NextResponse } from "next/server";
import { paymentService } from "@/services/payment/payment-service";
import { getEffectivePaymentConfig } from "@/lib/settings/platform-settings";

export async function POST(request: NextRequest) {
  const paymentConfig = await getEffectivePaymentConfig();
  if (paymentConfig.status !== "available") {
    return NextResponse.json({ error: paymentConfig.message }, { status: 503 });
  }

  try {
    const rawBody = await request.json().catch(() => null);
    if (!rawBody) {
      return NextResponse.json({ error: "Payload webhook không hợp lệ" }, { status: 400 });
    }

    const signature =
      request.headers.get("x-signature") ||
      request.headers.get("x-payos-signature") ||
      rawBody.signature;

    const result = await paymentService.processPaymentWebhook(rawBody, signature);

    if (!result.success) {
      return NextResponse.json(
        { code: "01", desc: result.message, error: result.error },
        { status: 400 }
      );
    }

    return NextResponse.json({
      code: "00",
      desc: "Success",
      data: result.order,
    });
  } catch (error: any) {
    console.error("Payment webhook error:", error);
    return NextResponse.json(
      { code: "99", desc: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

