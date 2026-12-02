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

  const topics = await repository.getGrammarTopics(lang, level, frameworkId);
  // Filter out unpublished / unreviewed draft Wave 1 grammar topics
  const publishedOnly = topics.filter(
    (t) => t.editorialStatus !== "needs_human_review" && t.editorialStatus !== "draft" && t.editorialStatus !== "rejected"
  );
  return NextResponse.json({ topics: publishedOnly });
}
