import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import {
  createRequestLearningAdapter,
  handlePersistenceRouteError,
} from "@/lib/db/server-learning-adapter";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";

const MigrateLocalSchema = z.object({
  lessonNotes: z
    .record(z.string().trim().min(1).max(160), z.string().max(10000))
    .refine((obj) => Object.keys(obj).length <= 100, "Tối đa 100 ghi chú bài học mỗi lần đồng bộ.")
    .optional(),
  bookmarkedVocabularyIds: z.array(z.string().trim().min(1).max(160)).max(200).optional(),
  masteredVocabularyIds: z.array(z.string().trim().min(1).max(160)).max(200).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthenticatedUser(request);
    if (!authUser) {
      return NextResponse.json(
        { error: "Yêu cầu đăng nhập để đồng bộ dữ liệu trình duyệt.", code: "SESSION_EXPIRED" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = MigrateLocalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Dữ liệu đồng bộ cục bộ không hợp lệ.", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const { lessonNotes = {}, bookmarkedVocabularyIds = [], masteredVocabularyIds = [] } =
      parsed.data;

    let migratedNotes = 0;
    let migratedBookmarks = 0;
    let skipped = 0;

    if (shouldUseInMemoryRepository()) {
      for (const [lessonId, noteText] of Object.entries(lessonNotes)) {
        if (!noteText.trim()) continue;
        try {
          await repository.updateLessonProgress(authUser.id, lessonId, {
            isCompleted: false,
            notesText: noteText,
          });
          migratedNotes++;
        } catch {
          skipped++;
        }
      }
      for (const vocabId of bookmarkedVocabularyIds) {
        try {
          await repository.toggleVocabularyBookmark(authUser.id, vocabId, { isBookmarked: true });
          migratedBookmarks++;
        } catch {
          skipped++;
        }
      }
      for (const vocabId of masteredVocabularyIds) {
        try {
          await repository.toggleVocabularyBookmark(authUser.id, vocabId, { isMastered: true });
          migratedBookmarks++;
        } catch {
          skipped++;
        }
      }

      return NextResponse.json({ success: true, migratedNotes, migratedBookmarks, skipped });
    }

    const adapter = createRequestLearningAdapter();
    for (const [lessonId, noteText] of Object.entries(lessonNotes)) {
      if (!noteText.trim()) continue;
      try {
        await adapter.updateLessonProgress(authUser.id, lessonId, {
          isCompleted: false,
          notesText: noteText,
        });
        migratedNotes++;
      } catch {
        skipped++;
      }
    }

    for (const vocabId of bookmarkedVocabularyIds) {
      try {
        await adapter.toggleVocabularyBookmark(authUser.id, vocabId, { isBookmarked: true });
        migratedBookmarks++;
      } catch {
        skipped++;
      }
    }

    for (const vocabId of masteredVocabularyIds) {
      try {
        await adapter.toggleVocabularyBookmark(authUser.id, vocabId, { isMastered: true });
        migratedBookmarks++;
      } catch {
        skipped++;
      }
    }

    return NextResponse.json({
      success: true,
      migratedNotes,
      migratedBookmarks,
      skipped,
    });
  } catch (error: unknown) {
    return handlePersistenceRouteError(error, "Không thể đồng bộ ghi chú cục bộ lên máy chủ.");
  }
}

