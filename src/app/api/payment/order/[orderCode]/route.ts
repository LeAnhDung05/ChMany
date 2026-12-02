import { NextRequest, NextResponse } from "next/server";
import { paymentService } from "@/services/payment/payment-service";
import { paymentReadiness } from "@/config/payment-readiness";
import { getAuthenticatedUser, isAdmin } from "@/lib/auth/server-auth";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ orderCode: string }> }
) {
  if (paymentReadiness.status !== "available") {
    return NextResponse.json(
      { success: false, error: paymentReadiness.message },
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
