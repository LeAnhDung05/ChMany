import { NextRequest, NextResponse } from "next/server";
import { paymentService } from "@/services/payment/payment-service";
import { getEffectivePaymentConfig } from "@/lib/settings/platform-settings";
import { getAuthenticatedUser, isAdmin } from "@/lib/auth/server-auth";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ orderCode: string }> }
) {
  const paymentConfig = await getEffectivePaymentConfig();
  if (paymentConfig.status !== "available") {
    return NextResponse.json(
      { success: false, error: paymentConfig.message },
      { status: 503 }
    );
  }

  const authUser = await getAuthenticatedUser(request);
  if (!authUser) {
    return NextResponse.json(
      { success: false, error: "Yêu cầu đăng nhập để tra cứu đơn hàng." },
      { status: 401 }
    );
  }

  const rateLimited = await enforceRateLimitAsync(
    request,
    { namespace: "payment:order-lookup", limit: 60, windowMs: 5 * 60 * 1000 },
    authUser.id
  );
  if (rateLimited) return rateLimited;

  try {
    const params = await context.params;
    const orderCode = Number(params.orderCode);

    if (!Number.isInteger(orderCode) || orderCode <= 0) {
      return NextResponse.json({ error: "Mã đơn hàng không hợp lệ" }, { status: 400 });
    }

    const order = await paymentService.getOrder(orderCode);
    if (!order) {
      return NextResponse.json({ error: "Không tìm thấy đơn hàng" }, { status: 404 });
    }

    if (order.userId !== authUser.id && !isAdmin(authUser)) {
      return NextResponse.json(
        { error: "Bạn không có quyền xem đơn hàng của người dùng khác." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      order,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Không thể kiểm tra đơn hàng" },
      { status: 500 }
    );
  }
}
