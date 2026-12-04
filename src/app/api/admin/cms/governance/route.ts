import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { repository } from "@/lib/db/repository";
import { hasAdminSecretConfigured } from "@/lib/supabase/admin";
import {
  getCmsRevisionById,
  listCmsRevisions,
  persistCmsEntityToSupabase,
  recordCmsRevision,
  scanCatalogGovernance,
  validateCmsEntity,
  type CmsEntityType,
} from "@/lib/cms/cms-governance-service";
import type {
  ContentEditorialStatus,
  Course,
  Examination,
  GrammarTopic,
  LanguageCode,
  Lesson,
  QuestionBankItem,
  UserRole,
  VocabularyItem,
} from "@/types";

export const dynamic = "force-dynamic";

const READ_ROLES: UserRole[] = ["admin", "super_admin", "content_editor", "teacher"];
const WRITE_ROLES: UserRole[] = ["admin", "super_admin", "content_editor"];

const EntityTypeSchema = z.enum([
  "course",
  "unit",
  "lesson",
  "vocabulary",
  "grammar",
  "question",
  "exam",
]);

const PostGovernanceSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("validate_item"),
    entityType: EntityTypeSchema,
    payload: z.record(z.string(), z.unknown()),
    excludeId: z.string().trim().optional(),
  }),
  z.object({
    action: z.literal("save_and_version"),
    entityType: z.enum(["course", "lesson", "vocabulary", "grammar", "question", "exam"]),
    payload: z.record(z.string(), z.unknown()),
    editorialStatus: z.enum(["draft", "pending_review", "approved", "published", "archived"]),
    changeSummaryVi: z.string().trim().min(2).max(240),
    sourceOrigin: z.string().trim().min(2).max(120).optional(),
  }),
  z.object({
    action: z.literal("restore_revision"),
    revisionId: z.string().trim().min(1),
  }),
]);

async function applySnapshotToRepository(
  entityType: CmsEntityType,
  snapshot: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const id = String(snapshot.id ?? "");
  switch (entityType) {
    case "course": {
      const existing = await repository.getCourseById(id);
      if (existing) {
        const updated = await repository.updateCourse(id, snapshot as unknown as Partial<Course>);
        return (updated ?? snapshot) as unknown as Record<string, unknown>;
      }
      const created = await repository.createCourse(snapshot as unknown as Course);
      return created as unknown as Record<string, unknown>;
    }
    case "lesson": {
      const existing = await repository.getLessonById(id);
      if (existing) {
        const updated = await repository.updateLesson(id, snapshot as unknown as Partial<Lesson>);
        return (updated ?? snapshot) as unknown as Record<string, unknown>;
      }
      const created = await repository.createLesson(snapshot as unknown as Lesson);
      return created as unknown as Record<string, unknown>;
    }
    case "vocabulary": {
      const updated = await repository.updateVocabularyItem(
        id,
        snapshot as unknown as Partial<VocabularyItem>
      );
      if (updated) return updated as unknown as Record<string, unknown>;
      const created = await repository.addVocabularyItem(snapshot as unknown as VocabularyItem);
      return created as unknown as Record<string, unknown>;
    }
    case "grammar": {
      const existing = await repository.getGrammarTopicById(id);
      if (existing) {
        const updated = await repository.updateGrammarTopic(
          id,
          snapshot as unknown as Partial<GrammarTopic>
        );
        return (updated ?? snapshot) as unknown as Record<string, unknown>;
      }
      const created = await repository.addGrammarTopic(snapshot as unknown as GrammarTopic);
      return created as unknown as Record<string, unknown>;
    }
    case "question": {
      const updated = await repository.updateQuestion(
        id,
        snapshot as unknown as Partial<QuestionBankItem>
      );
      if (updated) return updated as unknown as Record<string, unknown>;
      const created = await repository.addQuestion(snapshot as unknown as QuestionBankItem);
      return created as unknown as Record<string, unknown>;
    }
    case "exam": {
      const existing = await repository.getExaminationById(id, false);
      if (existing) {
        const updated = await repository.updateExamination(
          id,
          snapshot as unknown as Partial<Examination>
        );
        return (updated ?? snapshot) as unknown as Record<string, unknown>;
      }
      const created = await repository.createExamination(snapshot as unknown as Examination);
      return created as unknown as Record<string, unknown>;
    }
    default:
      return snapshot;
  }
}

export async function GET(request: NextRequest) {
  const auth = await authorizeRoute(request, READ_ROLES);
  if (auth.response) return auth.response;

  const { searchParams } = new URL(request.url);
  const rawType = searchParams.get("entityType");
  const entityId = searchParams.get("entityId") ?? undefined;
  const rawLang = searchParams.get("lang");
  const limitParam = Number(searchParams.get("limit") ?? 30);

  const entityType =
    rawType && EntityTypeSchema.safeParse(rawType).success
      ? (rawType as CmsEntityType)
      : undefined;
  const languageCode: LanguageCode | undefined =
    rawLang === "de" || rawLang === "zh" ? rawLang : undefined;

  const catalog = repository.getCmsCatalogSnapshot();
  const audit = scanCatalogGovernance(catalog);
  const { revisions, persistedToDb } = await listCmsRevisions({
    entityType,
    entityId,
    languageCode,
    limit: Number.isFinite(limitParam) ? limitParam : 30,
  });

  return NextResponse.json({
    audit,
    revisions,
    persistedToDb,
    persistenceMode: hasAdminSecretConfigured() ? "supabase_catalog" : "server_memory",
  });
}

export async function POST(request: NextRequest) {
  const auth = await authorizeRoute(request, WRITE_ROLES);
  if (auth.response) return auth.response;

  const parsed = PostGovernanceSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Dữ liệu quản trị nội dung CMS không hợp lệ.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const catalog = repository.getCmsCatalogSnapshot();
  const body = parsed.data;

  if (body.action === "validate_item") {
    const report = validateCmsEntity(body.entityType, body.payload, catalog, body.excludeId);
    return NextResponse.json({ report });
  }

  if (body.action === "save_and_version") {
    const id =
      typeof body.payload.id === "string" && body.payload.id.trim()
        ? body.payload.id.trim()
        : `${body.entityType}_cms_${Date.now()}`;

    const enrichedPayload: Record<string, unknown> = {
      ...body.payload,
      id,
      editorialStatus: body.editorialStatus as ContentEditorialStatus,
      isPublished: body.editorialStatus === "published",
      sourceOrigin: body.sourceOrigin ?? String(body.payload.sourceOrigin ?? "chmany_cms"),
      updatedAt: new Date().toISOString(),
    };

    const report = validateCmsEntity(body.entityType, enrichedPayload, catalog, id);

    // Block publishing if schema errors, language separation violations, or duplicates exist
    if (body.editorialStatus === "published" && !report.canPublish) {
      return NextResponse.json(
        {
          error:
            "Không thể xuất bản học liệu do còn lỗi kiểm duyệt hoặc trùng lặp dữ liệu. Vui lòng xử lý hoặc lưu ở trạng thái Nháp (draft).",
          report,
        },
        { status: 422 }
      );
    }

    // Even drafts must never violate strict German vs Chinese separation
    const crossLangError = report.errors.find((e) => e.code === "CROSS_LANGUAGE_FRAMEWORK");
    if (crossLangError) {
      return NextResponse.json(
        { error: crossLangError.messageVi, report },
        { status: 422 }
      );
    }

    const saved = await applySnapshotToRepository(body.entityType, enrichedPayload);
    const dbPersist = await persistCmsEntityToSupabase(body.entityType, saved);

    const lang: LanguageCode = saved.languageCode === "zh" ? "zh" : "de";
    const revision = await recordCmsRevision({
      entityType: body.entityType,
      entityId: id,
      languageCode: lang,
      levelCode: typeof saved.levelCode === "string" ? saved.levelCode : null,
      editorialStatus: body.editorialStatus,
      changeSummaryVi: body.changeSummaryVi,
      sourceOrigin: String(saved.sourceOrigin ?? "chmany_cms"),
      snapshot: saved,
      validationReport: report,
      actorId: auth.user.id,
      actorEmail: auth.user.email,
    });

    return NextResponse.json(
      {
        saved,
        revision,
        report,
        persistedToDb: dbPersist.persistedToDb,
      },
      { status: 201 }
    );
  }

  if (body.action === "restore_revision") {
    const targetRev = await getCmsRevisionById(body.revisionId);
    if (!targetRev) {
      return NextResponse.json(
        { error: "Không tìm thấy phiên bản nội dung cần khôi phục." },
        { status: 404 }
      );
    }

    const restoredSnapshot: Record<string, unknown> = {
      ...targetRev.snapshot,
      id: targetRev.entityId,
      editorialStatus: targetRev.editorialStatus,
      isPublished: targetRev.editorialStatus === "published",
      updatedAt: new Date().toISOString(),
    };

    const saved = await applySnapshotToRepository(targetRev.entityType, restoredSnapshot);
    const dbPersist = await persistCmsEntityToSupabase(targetRev.entityType, saved);

    const newRevision = await recordCmsRevision({
      entityType: targetRev.entityType,
      entityId: targetRev.entityId,
      languageCode: targetRev.languageCode,
      levelCode: targetRev.levelCode,
      editorialStatus: targetRev.editorialStatus,
      changeSummaryVi: `Khôi phục nội dung từ phiên bản v${targetRev.versionLabel} (#${targetRev.versionNumber})`,
      sourceOrigin: targetRev.sourceOrigin,
      snapshot: saved,
      validationReport: { restoredFromRevisionId: targetRev.id },
      actorId: auth.user.id,
      actorEmail: auth.user.email,
    });

    return NextResponse.json({
      restored: saved,
      revision: newRevision,
      persistedToDb: dbPersist.persistedToDb,
    });
  }

  return NextResponse.json({ error: "Hành động CMS không hợp lệ." }, { status: 400 });
}
