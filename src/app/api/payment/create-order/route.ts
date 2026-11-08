import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { paymentService } from "@/services/payment/payment-service";
import { z } from "zod";

const CreateOrderSchema = z.object({
  tier: z.enum(["pro", "vip"]).default("pro"),
  billingCycle: z.enum(["monthly", "yearly", "lifetime"]).default("yearly"),
  paymentMethod: z
    .enum(["vietqr_payos", "vnpay", "momo", "bank_transfer"])
    .default("vietqr_payos"),
  userId: z.string().optional(),
});

export async function POST(request: NextRequest) {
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
    const userId = authUser?.id || parsed.data.userId || "user_student_demo";

    const ipAddress =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    const response = await paymentService.createSubscriptionOrder(
      userId,
      {
        tier: parsed.data.tier,
        billingCycle: parsed.data.billingCycle,
        paymentMethod: parsed.data.paymentMethod,
      },
      ipAddress
    );

    return NextResponse.json(response);
  } catch (error: any) {
    console.error("Payment create order error:", error);
    return NextResponse.json(
      { error: error?.message || "Không thể khởi tạo đơn hàng thanh toán" },
      { status: 500 }
    );
  }
}

