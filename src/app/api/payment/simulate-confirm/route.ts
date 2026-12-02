import { NextRequest, NextResponse } from "next/server";
import { paymentService } from "@/services/payment/payment-service";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { z } from "zod";

const SimulateSchema = z
  .object({
    orderCode: z.number().int().positive(),
  })
  .strict();

export async function POST(request: NextRequest) {
  if (
    process.env.NODE_ENV === "production" ||
    process.env.ENABLE_PAYMENT_SANDBOX !== "true"
  ) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const auth = await authorizeRoute(request, ["admin", "super_admin"]);
  if (auth.response) return auth.response;

  try {
    const rawBody = await request.json().catch(() => ({}));
    const parsed = SimulateSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Vui lòng cung cấp mã đơn hàng hợp lệ", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const result = await paymentService.simulatePaymentConfirmation(parsed.data.orderCode);

    return NextResponse.json({
      success: true,
      message: result.message,
      order: result.order,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Không thể xác nhận giao dịch mô phỏng",
      },
      { status: 500 }
    );
  }
}
