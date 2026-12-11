import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { getUserAiQuotaSummary } from "@/lib/ai/ai-quota";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const authUser = await getAuthenticatedUser(request);
  if (!authUser) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập để xem hạn mức sử dụng AI hằng ngày." },
      { status: 401 }
    );
  }

  const summary = await getUserAiQuotaSummary(authUser);
  return NextResponse.json({
    success: true,
    ...summary,
  });
}
