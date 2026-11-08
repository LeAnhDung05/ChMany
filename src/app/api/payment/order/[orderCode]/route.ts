import { NextRequest, NextResponse } from "next/server";
import { paymentService } from "@/services/payment/payment-service";
import { paymentReadiness } from "@/config/payment-readiness";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ orderCode: string }> }
) {
  if (paymentReadiness.status !== "available") {
    return NextResponse.json({ success: false, error: paymentReadiness.message }, { status: 503 });
  }

  try {
    const params = await context.params;
    const orderCode = Number(params.orderCode);

    if (isNaN(orderCode)) {
      return NextResponse.json({ error: "Mã đơn hàng không hợp lệ" }, { status: 400 });
    }

    const order = await paymentService.getOrder(orderCode);
    if (!order) {
      return NextResponse.json({ error: "Không tìm thấy đơn hàng" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      order,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Không thể kiểm tra đơn hàng" },
      { status: 500 }
    );
  }
}

