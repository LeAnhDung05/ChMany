import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type {
  ContentEditorialStatus,
  ContentSourceOrigin,
  GrammarTopic,
  LanguageCode,
} from "@/types";

export const dynamic = "force-dynamic";

interface GrammarTopicRow {
  id: string;
  slug: string | null;
  language_code: string;
  framework_id: string | null;
  level_code: string;
  title_vi: string;
  summary_vi: string | null;
  rule_explanation_vi: string;
  formula: string | null;
  examples: unknown;
  common_errors_vi: string | null;
  exceptions_vi: string | null;
  practice_item: unknown;
  order_index: number | null;
  source_origin: string | null;
  rights_status: string | null;
  editorial_status: string | null;
  content_version: string | null;
  is_published: boolean;
}

function mapGrammarRow(row: GrammarTopicRow): GrammarTopic {
  const examples = Array.isArray(row.examples)
    ? (row.examples as GrammarTopic["examples"])
    : [];
  const practiceItem =
    row.practice_item && typeof row.practice_item === "object"
      ? (row.practice_item as GrammarTopic["practiceItem"])
      : undefined;

  return {
    id: row.slug || row.id,
    languageCode: row.language_code === "zh" ? "zh" : "de",
    levelCode: row.level_code,
    frameworkId: row.framework_id ?? undefined,
    titleVi: row.title_vi,
    summaryVi: row.summary_vi ?? "",
    ruleExplanationVi: row.rule_explanation_vi,
    formula: row.formula ?? undefined,
    examples,
    commonErrorsVi: row.common_errors_vi ?? undefined,
    exceptionsVi: row.exceptions_vi ?? undefined,
    practiceItem,
    editorialStatus: (row.editorial_status as ContentEditorialStatus) ?? "published",
    sourceOrigin: (row.source_origin as ContentSourceOrigin) ?? undefined,
    rightsStatus: row.rights_status ?? undefined,
    contentVersion: row.content_version ?? undefined,
    orderIndex: row.order_index ?? 1,
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const rawLang = searchParams.get("lang");
  const lang: LanguageCode | undefined =
    rawLang === "de" || rawLang === "zh" ? rawLang : undefined;
  const level = searchParams.get("level") || undefined;
  const frameworkId = searchParams.get("frameworkId") || undefined;

  if (isSupabaseConfigured()) {
    try {
      const supabase = createClient();
      let query = supabase
        .from("grammar_topics")
        .select(
          "id, slug, language_code, framework_id, level_code, title_vi, summary_vi, rule_explanation_vi, formula, examples, common_errors_vi, exceptions_vi, practice_item, order_index, source_origin, rights_status, editorial_status, content_version, is_published"
        )
        .eq("is_published", true)
        .order("order_index", { ascending: true });

      if (lang) query = query.eq("language_code", lang);
      if (level) query = query.eq("level_code", level);
      if (frameworkId) query = query.eq("framework_id", frameworkId);

      const { data, error } = await query;
      if (!error && Array.isArray(data) && data.length > 0) {
        const topics = (data as GrammarTopicRow[])
          .map(mapGrammarRow)
          .filter(
            (t) =>
              t.editorialStatus !== "needs_human_review" &&
              t.editorialStatus !== "draft" &&
              t.editorialStatus !== "rejected"
          );
        return NextResponse.json({ topics, source: "supabase" });
      }
    } catch {
      // Fall back safely to local repository when Supabase is unreachable
    }
  }

  const topics = await repository.getGrammarTopics(lang, level, frameworkId);
  // Filter out unpublished / unreviewed draft Wave 1 grammar topics
  const publishedOnly = topics.filter(
    (t) =>
      t.editorialStatus !== "needs_human_review" &&
      t.editorialStatus !== "draft" &&
      t.editorialStatus !== "rejected"
  );
  return NextResponse.json({ topics: publishedOnly, source: "seed_fallback" });
}
