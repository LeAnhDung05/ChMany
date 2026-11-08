import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAuthenticatedUser } from "@/lib/auth/server-auth";
import { LanguageCode } from "@/types";

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request);
    const userId = user?.id || "user_student_demo";

    const { searchParams } = new URL(request.url);
    const language = (searchParams.get("language") as LanguageCode) || undefined;
    const level = searchParams.get("level") || undefined;
    const search = searchParams.get("search") || undefined;
    const onlyBookmarked = searchParams.get("bookmarked") === "true";

    if (onlyBookmarked) {
      const bookmarked = await repository.getBookmarkedResources(userId);
      return NextResponse.json({
        success: true,
        resources: bookmarked.map((r) => ({ ...r, isBookmarked: true })),
        total: bookmarked.length,
      });
    }

    // Only return Tier A and Tier B verified authoritative resources for students
    const allResources = await repository.getDiscoveredResources({
      language,
      permittedOnly: true,
      search,
    });

    const studentResources = allResources.filter(
      (r) => r.trustTier === "TIER_A" || r.trustTier === "TIER_B"
    );

    const withBookmarkStatus = await Promise.all(
      studentResources.map(async (r) => {
        const isBookmarked = await repository.isResourceBookmarked(userId, r.id);
        return {
          ...r,
          isBookmarked,
        };
      })
    );

    return NextResponse.json({
      success: true,
      resources: withBookmarkStatus,
      total: withBookmarkStatus.length,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
