import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { z } from "zod";

const UpgradeSchema = z.object({
  userId: z.string().optional(),
  tier: z.enum(["free", "pro", "vip"]).default("pro"),
  billingCycle: z.enum(["monthly", "yearly", "lifetime"]).default("monthly"),
  paymentMethod: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.json().catch(() => ({}));
    const parsed = UpgradeSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu gói đăng ký không hợp lệ", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const { tier, billingCycle } = parsed.data;
    const authUser = await getAuthenticatedUser(request);
    const targetUserId = authUser?.id || parsed.data.userId || "user_student_demo";

    // Perform upgrade in repository
    const updatedUser = await repository.upgradeUserSubscription(
      targetUserId,
      tier,
      billingCycle
    );

    return NextResponse.json({
      success: true,
      message: `Chúc mừng! Bạn đã nâng cấp thành công gói ${tier.toUpperCase()} (${billingCycle === "yearly" ? "Theo Năm" : "Theo Tháng"}).`,
      user: updatedUser,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Không thể nâng cấp gói hội viên" },
      { status: 500 }
    );
  }
}

