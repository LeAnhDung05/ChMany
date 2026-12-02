import { NextRequest, NextResponse } from "next/server";
import { CURATED_LEARNING_RESOURCES } from "@/lib/content/curated-resources";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { shouldUseInMemoryRepository } from "@/lib/db/repository";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const language = searchParams.get("language");
    const search = searchParams.get("search")?.trim().toLowerCase();
    const onlyBookmarked = searchParams.get("bookmarked") === "true";

    const bookmarkedIds = new Set<string>();
    const authUser = await getAuthenticatedUser(request).catch(() => null);
    if (authUser && !shouldUseInMemoryRepository() && isSupabaseConfigured()) {
      const supabase = createClient();
      const { data } = await supabase
        .from("user_resource_bookmarks")
        .select("resource_id")
        .eq("user_id", authUser.id);
      for (const row of data ?? []) {
        if (row?.resource_id) bookmarkedIds.add(String(row.resource_id));
      }
    }

    let list = CURATED_LEARNING_RESOURCES.map((item) => ({
      ...item,
      isBookmarked: bookmarkedIds.has(item.id),
    }));

    if (language === "de" || language === "zh") {
      list = list.filter((r) => r.resourceLanguage === language);
    }

    if (search) {
      list = list.filter(
        (r) =>
          r.title.toLowerCase().includes(search) ||
          r.description.toLowerCase().includes(search) ||
          (r.institution?.toLowerCase().includes(search) ?? false) ||
          r.educationalTopics.some((t) => t.toLowerCase().includes(search))
      );
    }

    if (onlyBookmarked) {
      list = list.filter((r) => r.isBookmarked);
    }

    return NextResponse.json({
      success: true,
      resources: list,
      total: list.length,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Không thể tải kho tài nguyên học tập.",
      },
      { status: 500 }
    );
  }
}
