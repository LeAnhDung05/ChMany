import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Course, CourseUnit, LanguageCode, Lesson, LessonBlock, LessonBlockType } from "@/types";

interface DbCourseRow {
  id: string;
  slug: string | null;
  level_id: string;
  language_code: string;
  framework_id: string | null;
  level_code: string | null;
  topic_slug?: string | null;
  title_vi: string;
  description_vi: string | null;
  learning_objectives: unknown;
  thumbnail_url: string | null;
  order_index: number | null;
  is_published: boolean | null;
  editorial_status: string | null;
  content_version: string | null;
}

interface DbUnitRow {
  id: string;
  slug: string | null;
  course_id: string;
  title_vi: string;
  order_index: number | null;
  editorial_status: string | null;
}

interface DbLessonRow {
  id: string;
  slug: string | null;
  unit_id: string;
  title_vi: string;
  topic_slug?: string | null;
  skill_tags?: string[] | null;
  review_summary_vi?: string | null;
  estimated_minutes: number | null;
  order_index: number | null;
  is_published: boolean | null;
  editorial_status: string | null;
  content_version: string | null;
}

interface DbBlockRow {
  id: string;
  lesson_id: string;
  block_type: string;
  content: unknown;
  order_index: number | null;
}

export interface SupabaseCatalogOverlay {
  courses: Course[];
  units: CourseUnit[];
  lessons: Lesson[];
}

const OVERLAY_CACHE_TTL_MS = 60_000;
const overlayCache = new Map<string, { value: SupabaseCatalogOverlay | null; expiresAt: number }>();
const overlayInFlight = new Map<string, Promise<SupabaseCatalogOverlay | null>>();

export function invalidateSupabaseCatalogOverlayCache(): void {
  overlayCache.clear();
  overlayInFlight.clear();
}

/**
 * Supabase-backed catalog bridge for Section IV (Content Management).
 * Merges published (or admin-requested draft) courses/units/lessons/blocks stored
 * in Supabase PostgreSQL on top of the verified local catalog so new courses and
 * lessons can be published or versioned in Supabase CMS without rewriting UI code.
 * Gracefully falls back to the local catalog whenever Supabase is offline or unconfigured.
 */
export async function fetchSupabaseCourseCatalogOverlay(params?: {
  language?: LanguageCode;
  includeUnpublished?: boolean;
  includeBlocks?: boolean;
}): Promise<SupabaseCatalogOverlay | null> {
  if (!isSupabaseConfigured()) return null;

  const includeUnpublished = Boolean(params?.includeUnpublished);
  const includeBlocks = params?.includeBlocks !== false;
  const cacheKey = `${params?.language ?? "all"}|${includeBlocks ? "blocks" : "noblocks"}`;

  if (!includeUnpublished) {
    const cached = overlayCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.value;
    }
    const existing = overlayInFlight.get(cacheKey);
    if (existing) return existing;
  }

  const runFetch = async (): Promise<SupabaseCatalogOverlay | null> => {
  try {
    const supabase = createClient();

    let courseQuery = supabase
      .from("courses")
      .select(
        "id, slug, level_id, language_code, framework_id, level_code, title_vi, description_vi, learning_objectives, thumbnail_url, order_index, is_published, editorial_status, content_version"
      )
      .order("order_index", { ascending: true });

    if (params?.language) {
      courseQuery = courseQuery.eq("language_code", params.language);
    }
    if (!params?.includeUnpublished) {
      courseQuery = courseQuery.eq("is_published", true);
    }

    const { data: courseRows, error: courseErr } = await courseQuery;
    if (courseErr || !courseRows || courseRows.length === 0) {
      return null;
    }

    const typedCourses = courseRows as DbCourseRow[];
    const courseUuidToId = new Map<string, string>();
    const courses: Course[] = typedCourses.map((c) => {
      const canonicalId = c.slug || c.id;
      courseUuidToId.set(c.id, canonicalId);
      const objectives = Array.isArray(c.learning_objectives)
        ? c.learning_objectives.filter((v): v is string => typeof v === "string")
        : undefined;
      return {
        id: canonicalId,
        levelId: c.level_id,
        languageCode: (c.language_code === "zh" ? "zh" : "de") as LanguageCode,
        frameworkId: c.framework_id ?? undefined,
        levelCode: c.level_code ?? undefined,
        topicSlug: c.topic_slug ?? undefined,
        titleVi: c.title_vi,
        descriptionVi: c.description_vi ?? "",
        learningObjectivesVi: objectives && objectives.length > 0 ? objectives : undefined,
        thumbnailUrl: c.thumbnail_url ?? undefined,
        orderIndex: c.order_index ?? 1,
        isPublished: c.is_published !== false,
        editorialStatus: (c.editorial_status as Course["editorialStatus"]) ?? "approved",
        contentVersion: c.content_version ?? undefined,
      };
    });

    const courseUuids = typedCourses.map((c) => c.id);
    const { data: unitRows, error: unitErr } = await supabase
      .from("course_units")
      .select("id, slug, course_id, title_vi, order_index, editorial_status")
      .in("course_id", courseUuids)
      .order("order_index", { ascending: true });

    if (unitErr || !unitRows) {
      return { courses, units: [], lessons: [] };
    }

    const typedUnits = unitRows as DbUnitRow[];
    const unitUuidToId = new Map<string, string>();
    const unitIdToLang = new Map<string, LanguageCode>();
    const courseIdToLang = new Map<string, LanguageCode>(
      courses.map((c) => [c.id, c.languageCode])
    );

    const units: CourseUnit[] = typedUnits.map((u) => {
      const canonicalId = u.slug || u.id;
      const canonicalCourseId = courseUuidToId.get(u.course_id) || u.course_id;
      unitUuidToId.set(u.id, canonicalId);
      const lang = courseIdToLang.get(canonicalCourseId) || "de";
      unitIdToLang.set(canonicalId, lang);
      return {
        id: canonicalId,
        courseId: canonicalCourseId,
        titleVi: u.title_vi,
        orderIndex: u.order_index ?? 1,
        editorialStatus: (u.editorial_status as CourseUnit["editorialStatus"]) ?? "approved",
      };
    });

    const unitUuids = typedUnits.map((u) => u.id);
    if (unitUuids.length === 0) {
      return { courses, units, lessons: [] };
    }

    let lessonQuery = supabase
      .from("lessons")
      .select(
        "id, slug, unit_id, title_vi, estimated_minutes, order_index, is_published, editorial_status, content_version"
      )
      .in("unit_id", unitUuids)
      .order("order_index", { ascending: true });

    if (!params?.includeUnpublished) {
      lessonQuery = lessonQuery.eq("is_published", true);
    }

    const { data: lessonRows, error: lessonErr } = await lessonQuery;
    if (lessonErr || !lessonRows) {
      return { courses, units, lessons: [] };
    }

    const typedLessons = lessonRows as DbLessonRow[];
    const lessonUuids = typedLessons.map((l) => l.id);
    const blocksByLessonUuid = new Map<string, LessonBlock[]>();

    if (includeBlocks && lessonUuids.length > 0) {
      const { data: blockRows } = await supabase
        .from("lesson_blocks")
        .select("id, lesson_id, block_type, content, order_index")
        .in("lesson_id", lessonUuids)
        .order("order_index", { ascending: true });

      if (blockRows) {
        for (const row of blockRows as DbBlockRow[]) {
          const list = blocksByLessonUuid.get(row.lesson_id) ?? [];
          list.push({
            id: row.id,
            lessonId: row.lesson_id,
            blockType: row.block_type as LessonBlockType,
            content:
              row.content && typeof row.content === "object" && !Array.isArray(row.content)
                ? (row.content as Record<string, unknown>)
                : {},
            orderIndex: row.order_index ?? 1,
          });
          blocksByLessonUuid.set(row.lesson_id, list);
        }
      }
    }

    const lessons: Lesson[] = typedLessons.map((l) => {
      const canonicalId = l.slug || l.id;
      const canonicalUnitId = unitUuidToId.get(l.unit_id) || l.unit_id;
      const rawBlocks = blocksByLessonUuid.get(l.id) ?? [];
      return {
        id: canonicalId,
        unitId: canonicalUnitId,
        languageCode: unitIdToLang.get(canonicalUnitId),
        titleVi: l.title_vi,
        topicSlug: l.topic_slug ?? undefined,
        skillTags: l.skill_tags ?? undefined,
        reviewSummaryVi: l.review_summary_vi ?? undefined,
        estimatedMinutes: l.estimated_minutes ?? 15,
        orderIndex: l.order_index ?? 1,
        isPublished: l.is_published !== false,
        editorialStatus: (l.editorial_status as Lesson["editorialStatus"]) ?? "approved",
        contentVersion: l.content_version ?? undefined,
        blocks: rawBlocks.map((b) => ({ ...b, lessonId: canonicalId })),
      };
    });

    return { courses, units, lessons };
  } catch {
    return null;
  }
  };

  if (includeUnpublished) {
    return runFetch();
  }

  const promise = runFetch()
    .then((result) => {
      overlayCache.set(cacheKey, {
        value: result,
        expiresAt: Date.now() + OVERLAY_CACHE_TTL_MS,
      });
      return result;
    })
    .finally(() => {
      overlayInFlight.delete(cacheKey);
    });

  overlayInFlight.set(cacheKey, promise);
  return promise;
}

function parseContentVersion(version: unknown): number {
  if (typeof version !== "string") return 1;
  const parsed = Number.parseFloat(version.replace(/^v/i, "").trim());
  return Number.isFinite(parsed) ? parsed : 1;
}

/**
 * Merges a single DB-managed lesson record with its verified local lesson record.
 * DB records take precedence when their contentVersion is equal or newer (enabling live CMS edits),
 * while a newer local Learning Engine 2.0+ curriculum upgrade is never silently downgraded by a stale v1.0 DB seed.
 */
export function mergeLessonWithOverlay(localLesson: Lesson | null | undefined, dbLesson: Lesson | null | undefined): Lesson | null {
  if (!dbLesson) return localLesson ?? null;
  if (!localLesson) return dbLesson;

  const localVer = parseContentVersion(localLesson.contentVersion);
  const dbVer = parseContentVersion(dbLesson.contentVersion);
  const localBlocks = localLesson.blocks ?? [];
  const dbBlocks = dbLesson.blocks ?? [];

  const definedDbFields: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(dbLesson as unknown as Record<string, unknown>)) {
    if (val !== undefined) {
      definedDbFields[key] = val;
    }
  }

  if (localVer > dbVer && localBlocks.length > 0) {
    return {
      ...localLesson,
      isPublished: dbLesson.isPublished ?? localLesson.isPublished,
      editorialStatus: dbLesson.editorialStatus ?? localLesson.editorialStatus,
      blocks: localBlocks,
    };
  }

  return {
    ...localLesson,
    ...(definedDbFields as Partial<Lesson>),
    blocks: dbBlocks.length > 0 ? dbBlocks : localBlocks,
  };
}

/**
 * Merges DB-managed catalog records with verified local catalog records.
 * DB records take precedence for matching IDs (enabling live CMS updates/drafts/versioning),
 * while local records preserve any verified items not yet seeded into DB and protect newer local contentVersion upgrades.
 */
export function mergeCatalogCollections<T extends { id: string }>(
  localItems: T[],
  dbItems: T[] | undefined
): T[] {
  if (!dbItems || dbItems.length === 0) return localItems;
  const byId = new Map<string, T>();
  for (const item of localItems) {
    byId.set(item.id, item);
  }
  for (const dbItem of dbItems) {
    const existing = byId.get(dbItem.id);
    if (existing) {
      const localRec = existing as unknown as Record<string, unknown>;
      const dbRec = dbItem as unknown as Record<string, unknown>;
      const localVer = parseContentVersion(localRec.contentVersion);
      const dbVer = parseContentVersion(dbRec.contentVersion);
      const localBlocks = localRec.blocks;
      const dbBlocks = dbRec.blocks;

      if (localVer > dbVer && Array.isArray(localBlocks) && localBlocks.length > 0) {
        const preserved = {
          ...existing,
          ...(dbRec.isPublished !== undefined ? { isPublished: dbRec.isPublished } : {}),
          ...(dbRec.editorialStatus !== undefined ? { editorialStatus: dbRec.editorialStatus } : {}),
        } as T;
        byId.set(dbItem.id, preserved);
        continue;
      }

      // Preserve defined local fields when DB row returns undefined (e.g. before optional columns exist)
      // and preserve rich local blocks if DB row has empty blocks.
      const definedDbFields: Record<string, unknown> = {};
      for (const [key, val] of Object.entries(dbRec)) {
        if (val !== undefined) {
          definedDbFields[key] = val;
        }
      }
      const merged = { ...existing, ...definedDbFields } as T;
      if (
        Array.isArray(localBlocks) &&
        localBlocks.length > 0 &&
        (!Array.isArray(dbBlocks) || dbBlocks.length === 0)
      ) {
        (merged as unknown as { blocks?: unknown[] }).blocks = localBlocks;
      }
      byId.set(dbItem.id, merged);
    } else {
      byId.set(dbItem.id, dbItem);
    }
  }
  return Array.from(byId.values());
}
