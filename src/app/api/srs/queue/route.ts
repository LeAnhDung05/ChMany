import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { LanguageCode } from "@/types";
import { getAuthenticatedUser, isTeacher } from "@/lib/auth/server-auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const language = (searchParams.get("language") || "de") as LanguageCode;
    const requestedUserId = searchParams.get("userId");
    const authUser = await getAuthenticatedUser(request);

    // IDOR protection: standard students can only view their own SRS review queue
    if (!authUser) return NextResponse.json({ error: "Yêu cầu đăng nhập." }, { status: 401 });
    const targetUserId = requestedUserId && isTeacher(authUser) ? requestedUserId : authUser.id;
    if (requestedUserId && requestedUserId !== authUser.id && !isTeacher(authUser)) {
      return NextResponse.json(
        { error: "Từ chối truy cập: Không được phép xem danh mục ôn tập của học viên khác (Privacy Violation)" },
        { status: 403 }
      );
    }

    const queue = await repository.getSrsQueue(targetUserId, language);

    return NextResponse.json({
      language,
      dueCount: queue.length,
      items: queue,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load SRS queue" },
      { status: 500 }
    );
  }
}

