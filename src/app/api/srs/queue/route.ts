import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import {
  createRequestLearningAdapter,
  handlePersistenceRouteError,
} from "@/lib/db/server-learning-adapter";
import { LanguageCode } from "@/types";
import { getAuthenticatedUser, isTeacher } from "@/lib/auth/server-auth";

const LanguageSchema = z.enum(["de", "zh"]).default("de");

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const langParsed = LanguageSchema.safeParse(searchParams.get("language") || "de");
    if (!langParsed.success) {
      return NextResponse.json(
        { error: "Ngôn ngữ không hợp lệ (chỉ hỗ trợ 'de' hoặc 'zh').", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const language: LanguageCode = langParsed.data;
    const frameworkId = searchParams.get("frameworkId") || undefined;
    const levelCode = searchParams.get("levelCode") || undefined;
    const requestedUserId = searchParams.get("userId");

    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để tải hàng đợi ôn tập SRS.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    if (requestedUserId && requestedUserId !== authUser.id && !isTeacher(authUser)) {
      return NextResponse.json(
        {
          error: "Từ chối truy cập: Không được phép xem danh mục ôn tập của học viên khác (Privacy Violation)",
          code: "FORBIDDEN",
        },
        { status: 403 }
      );
    }

    const targetUserId = requestedUserId && isTeacher(authUser) ? requestedUserId : authUser.id;
    if (
      !shouldUseInMemoryRepository() &&
      targetUserId !== authUser.id
    ) {
      return NextResponse.json(
        {
          error:
            "Xem hàng đợi SRS của học viên khác yêu cầu phân công lớp học được cấu hình trên máy chủ.",
          code: "FORBIDDEN",
        },
        { status: 403 }
      );
    }

    const queue = shouldUseInMemoryRepository()
      ? await repository.getSrsQueue(targetUserId, language, frameworkId, levelCode)
      : await createRequestLearningAdapter().getSrsQueue(
        targetUserId,
        language,
        frameworkId,
        levelCode
      );

    return NextResponse.json({
      language,
      dueCount: queue.length,
      items: queue,
      queue,
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể tải hàng đợi ôn tập SRS.");
  }
}
