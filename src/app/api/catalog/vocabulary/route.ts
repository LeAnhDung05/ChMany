import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import type { LanguageCode } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawLang = searchParams.get("lang");
  const lang: LanguageCode | undefined =
    rawLang === "de" || rawLang === "zh" ? rawLang : undefined;
  const level = searchParams.get("level") || undefined;
  const frameworkId = searchParams.get("frameworkId") || undefined;
  const topic = searchParams.get("topic") || undefined;
  const search = searchParams.get("search")?.trim() || undefined;
  const all = searchParams.get("all") === "true" || searchParams.get("all") === "1";

  const items = await repository.getVocabulary({
    language: lang,
    levelCode: level,
    frameworkId,
    topic: topic && topic !== "all" ? topic : undefined,
    search,
  });
  // Strictly hide unpublished / unreviewed draft records from student vocabulary catalog
  const publishedOnly = items.filter(
    (item) => item.isPublished !== false && item.editorialStatus !== "needs_human_review"
  );

  if (all) {
    return NextResponse.json({ items: publishedOnly, total: publishedOnly.length });
  }

  const parsedPage = Number.parseInt(searchParams.get("page") || "1", 10);
  const parsedPageSize = Number.parseInt(searchParams.get("pageSize") || "60", 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const pageSize =
    Number.isFinite(parsedPageSize) && parsedPageSize >= 10
      ? Math.min(200, parsedPageSize)
      : 60;
  const start = (page - 1) * pageSize;

  return NextResponse.json({
    items: publishedOnly.slice(start, start + pageSize),
    total: publishedOnly.length,
    page,
    pageSize,
    totalPages: Math.ceil(publishedOnly.length / pageSize),
  });
}
