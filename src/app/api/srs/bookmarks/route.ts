import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import {
  createRequestLearningAdapter,
  handlePersistenceRouteError,
} from "@/lib/db/server-learning-adapter";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import type { LanguageCode } from "@/types";

const BookmarkSchema = z.object({
  vocabularyId: z.string().trim().min(1),
  isBookmarked: z.boolean().optional(),
  isMastered: z.boolean().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để xem danh sách từ đã lưu.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const rawLang = searchParams.get("language");
    const language: LanguageCode | undefined =
      rawLang === "de" || rawLang === "zh" ? rawLang : undefined;

    const bookmarks = shouldUseInMemoryRepository()
      ? await repository.getVocabularyBookmarks(authUser.id, language)
      : await createRequestLearningAdapter().getVocabularyBookmarks(authUser.id, language);

    return NextResponse.json({ bookmarks });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể tải danh sách đánh dấu từ vựng.");
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Phiên đăng nhập đã hết hạn.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = BookmarkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu đánh dấu từ vựng không hợp lệ.", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const { vocabularyId, isBookmarked, isMastered } = parsed.data;
    const bookmark = shouldUseInMemoryRepository()
      ? await repository.toggleVocabularyBookmark(authUser.id, vocabularyId, {
          isBookmarked,
          isMastered,
        })
      : await createRequestLearningAdapter().toggleVocabularyBookmark(authUser.id, vocabularyId, {
          isBookmarked,
          isMastered,
        });

    return NextResponse.json({ success: true, bookmark });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể lưu trạng thái từ vựng.");
  }
}

