import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import {
  computeVocabularyInventoryStats,
  inferVocabularyDifficultyTier,
} from "@/lib/vocabulary/vocab-quality-validator";
import type { LanguageCode, VocabularyDifficultyTier } from "@/types";

export const dynamic = "force-dynamic";

const VALID_DIFFICULTIES = new Set<VocabularyDifficultyTier>([
  "easy",
  "medium",
  "hard",
  "advanced",
]);

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawLang = searchParams.get("lang");
  const lang: LanguageCode | undefined =
    rawLang === "de" || rawLang === "zh" ? rawLang : undefined;
  const level = searchParams.get("level") || undefined;
  const frameworkId = searchParams.get("frameworkId") || undefined;
  const topic = searchParams.get("topic") || undefined;
  const rawDifficulty = searchParams.get("difficulty") || undefined;
  const difficulty: VocabularyDifficultyTier | undefined =
    rawDifficulty && VALID_DIFFICULTIES.has(rawDifficulty as VocabularyDifficultyTier)
      ? (rawDifficulty as VocabularyDifficultyTier)
      : undefined;
  const partOfSpeech = searchParams.get("pos")?.trim() || undefined;
  const search = searchParams.get("search")?.trim() || undefined;
  const all = searchParams.get("all") === "true" || searchParams.get("all") === "1";
  const includeStats =
    searchParams.get("includeStats") === "true" || searchParams.get("includeStats") === "1";

  const items = await repository.getVocabulary({
    language: lang,
    levelCode: level,
    frameworkId,
    topic: topic && topic !== "all" ? topic : undefined,
    search,
  });
  // Strictly hide unpublished / unreviewed draft records from student vocabulary catalog
  const publishedOnly = items
    .filter(
      (item) => item.isPublished !== false && item.editorialStatus !== "needs_human_review"
    )
    .map((item) => ({
      ...item,
      difficultyTier: inferVocabularyDifficultyTier(item),
    }))
    .filter((item) => {
      if (difficulty && item.difficultyTier !== difficulty) return false;
      if (
        partOfSpeech &&
        partOfSpeech !== "all" &&
        (item.partOfSpeech || "").toLowerCase() !== partOfSpeech.toLowerCase()
      ) {
        return false;
      }
      return true;
    });

  const stats = includeStats ? computeVocabularyInventoryStats(publishedOnly) : undefined;

  const publicCacheHeaders = {
    "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600",
  };

  if (all) {
    return NextResponse.json(
      {
        items: publishedOnly,
        total: publishedOnly.length,
        ...(stats ? { stats } : {}),
      },
      { headers: publicCacheHeaders }
    );
  }

  const parsedPage = Number.parseInt(searchParams.get("page") || "1", 10);
  const parsedPageSize = Number.parseInt(searchParams.get("pageSize") || "60", 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const pageSize =
    Number.isFinite(parsedPageSize) && parsedPageSize >= 10
      ? Math.min(200, parsedPageSize)
      : 60;
  const start = (page - 1) * pageSize;

  return NextResponse.json(
    {
      items: publishedOnly.slice(start, start + pageSize),
      total: publishedOnly.length,
      page,
      pageSize,
      totalPages: Math.ceil(publishedOnly.length / pageSize),
      ...(stats ? { stats } : {}),
    },
    { headers: publicCacheHeaders }
  );
}
