import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { repository, shouldUseInMemoryRepository } from "@/lib/db/repository";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { enforceRateLimitAsync } from "@/lib/security/rate-limit";

export async function POST(request: NextRequest) {
  const authUser = await getAuthenticatedUser(request);
  if (!authUser) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập để xóa dữ liệu ghi âm." },
      { status: 401 }
    );
  }

  const rateLimited = await enforceRateLimitAsync(
    request,
    { namespace: "user:delete-voice", limit: 5, windowMs: 15 * 60_000 },
    authUser.id
  );
  if (rateLimited) return rateLimited;

  try {
    let deletedCount = 0;

    if (shouldUseInMemoryRepository()) {
      const submissions = await repository.getSpeakingSubmissions(authUser.id);
      for (const sub of submissions) {
        if (sub.audioUrl) {
          sub.audioUrl = undefined;
          deletedCount += 1;
        }
      }
      return NextResponse.json({
        success: true,
        deletedCount,
        message: `Đã xóa ${deletedCount} bản ghi âm của tài khoản.`,
      });
    }

    if (hasAdminSecretConfigured()) {
      const admin = createAdminClient();
      const bucket = process.env.NEXT_PUBLIC_STORAGE_BUCKET?.trim() || "chmany-assets";
      const prefix = `voice/${authUser.id}`;
      const { data: files } = await admin.storage.from(bucket).list(prefix, { limit: 100 });
      if (files && files.length > 0) {
        const paths = files.map((f) => `${prefix}/${f.name}`);
        await admin.storage.from(bucket).remove(paths);
        deletedCount = paths.length;
      }
    }

    return NextResponse.json({
      success: true,
      deletedCount,
      message:
        deletedCount > 0
          ? `Đã xóa vĩnh viễn ${deletedCount} tệp ghi âm trên máy chủ.`
          : "Không có bản ghi âm nào lưu trên máy chủ cho tài khoản của bạn (phòng Luyện nói xử lý cục bộ trên trình duyệt).",
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Không thể xóa bản ghi âm lúc này." },
      { status: 500 }
    );
  }
}
