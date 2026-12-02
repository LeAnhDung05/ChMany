import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import {
  createRequestLearningAdapter,
  handlePersistenceRouteError,
} from "@/lib/db/server-learning-adapter";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";

const LessonProgressPostSchema = z.object({
  lessonId: z.string().trim().min(1, "Thiếu mã bài học."),
  isCompleted: z.boolean().default(true),
  lastBlockIndex: z.number().int().min(0).optional(),
  completionPercent: z.number().int().min(0).max(100).optional(),
  notesText: z.string().max(10000).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để tải tiến độ bài học.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const lessonId = searchParams.get("lessonId");

    if (lessonId) {
      const detail = shouldUseInMemoryRepository()
        ? await repository.getLessonProgressDetail(authUser.id, lessonId)
        : await createRequestLearningAdapter().getLessonProgressDetail(authUser.id, lessonId);

      return NextResponse.json({
        progress: detail,
        isCompleted: Boolean(detail?.isCompleted),
      });
    }

    if (shouldUseInMemoryRepository()) {
      const [progressMap, details] = await Promise.all([
        repository.getUserLessonProgress(authUser.id),
        repository.getUserLessonProgressDetails(authUser.id),
      ]);
      return NextResponse.json({ progressMap, details });
    }

    const adapter = createRequestLearningAdapter();
    const details = await adapter.getUserLessonProgressDetails(authUser.id);
    const progressMap: Record<string, boolean> = {};
    for (const d of details) {
      progressMap[d.lessonId] = d.isCompleted;
      if (d.lessonSlug) {
        progressMap[d.lessonSlug] = d.isCompleted;
      }
    }

    return NextResponse.json({ progressMap, details });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể tải tiến độ bài học.");
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Phiên đăng nhập đã hết hạn. Tiến độ bài học chưa được lưu.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = LessonProgressPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Dữ liệu tiến độ bài học không hợp lệ.",
          details: parsed.error.flatten(),
          code: "VALIDATION_ERROR",
        },
        { status: 400 }
      );
    }

    const { lessonId, isCompleted, lastBlockIndex, completionPercent, notesText } = parsed.data;
    const saved = shouldUseInMemoryRepository()
      ? await repository.updateLessonProgress(authUser.id, lessonId, {
          isCompleted,
          lastBlockIndex,
          completionPercent,
          notesText,
        })
      : await createRequestLearningAdapter().updateLessonProgress(authUser.id, lessonId, {
          isCompleted,
          lastBlockIndex,
          completionPercent,
          notesText,
        });

    return NextResponse.json({
      success: true,
      ...saved,
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể lưu tiến độ bài học lên máy chủ.");
  }
}

