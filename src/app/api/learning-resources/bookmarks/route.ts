import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { shouldUseInMemoryRepository } from "@/lib/db/repository";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { CURATED_LEARNING_RESOURCES } from "@/lib/content/curated-resources";

const ToggleBookmarkSchema = z
  .object({
    resourceId: z.string().trim().min(1).max(128),
  })
  .strict();

const testBookmarkStore = new Map<string, Set<string>>();

export async function GET(request: NextRequest) {
  const authUser = await getAuthenticatedUser(request);
  if (!authUser) {
    return NextResponse.json(
      { success: false, error: "Vui lòng đăng nhập để xem tài nguyên đã lưu." },
      { status: 401 }
    );
  }

  if (shouldUseInMemoryRepository() || !isSupabaseConfigured()) {
    const ids = Array.from(testBookmarkStore.get(authUser.id) ?? []);
    return NextResponse.json({ success: true, bookmarkIds: ids });
  }

  const supabase = createClient();
  const { data, error } = await supabase
    .from("user_resource_bookmarks")
    .select("resource_id")
    .eq("user_id", authUser.id);

  if (error) {
    return NextResponse.json(
      { success: false, error: error.message || "Không thể tải danh sách tài nguyên đã lưu." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    bookmarkIds: (data ?? []).map((row) => String(row.resource_id)),
  });
}

export async function POST(request: NextRequest) {
  const authUser = await getAuthenticatedUser(request);
  if (!authUser) {
    return NextResponse.json(
      { success: false, error: "Vui lòng đăng nhập để lưu tài nguyên học tập." },
      { status: 401 }
    );
  }

  const parsed = ToggleBookmarkSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "Mã tài nguyên không hợp lệ." },
      { status: 400 }
    );
  }

  const { resourceId } = parsed.data;
  const existsInCatalog = CURATED_LEARNING_RESOURCES.some((r) => r.id === resourceId);
  if (!existsInCatalog) {
    return NextResponse.json(
      { success: false, error: "Tài nguyên không tồn tại trong danh mục." },
      { status: 404 }
    );
  }

  if (shouldUseInMemoryRepository() || !isSupabaseConfigured()) {
    const userSet = testBookmarkStore.get(authUser.id) ?? new Set<string>();
    let isBookmarked: boolean;
    if (userSet.has(resourceId)) {
      userSet.delete(resourceId);
      isBookmarked = false;
    } else {
      userSet.add(resourceId);
      isBookmarked = true;
    }
    testBookmarkStore.set(authUser.id, userSet);
    return NextResponse.json({ success: true, resourceId, isBookmarked });
  }

  const supabase = createClient();
  const { data: existing } = await supabase
    .from("user_resource_bookmarks")
    .select("resource_id")
    .eq("user_id", authUser.id)
    .eq("resource_id", resourceId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("user_resource_bookmarks")
      .delete()
      .eq("user_id", authUser.id)
      .eq("resource_id", resourceId);

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message || "Không thể bỏ lưu tài nguyên." },
        { status: 500 }
      );
    }
    return NextResponse.json({ success: true, resourceId, isBookmarked: false });
  }

  const { error } = await supabase.from("user_resource_bookmarks").insert({
    user_id: authUser.id,
    resource_id: resourceId,
  });

  if (error) {
    return NextResponse.json(
      { success: false, error: error.message || "Không thể lưu tài nguyên." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, resourceId, isBookmarked: true });
}
