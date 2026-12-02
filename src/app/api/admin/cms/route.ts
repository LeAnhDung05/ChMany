import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeRoute } from "@/lib/auth/server-auth";
import { repository } from "@/lib/db/repository";
import { hasAdminSecretConfigured } from "@/lib/supabase/admin";
import {
  ContentEditorialStatus,
  Course,
  CourseUnit,
  Examination,
  GrammarTopic,
  Lesson,
  QuestionBankItem,
  UserRole,
  VocabularyItem,
} from "@/types";

const EDITORIAL_WRITE_ROLES: UserRole[] = ["admin", "super_admin", "content_editor"];
const EDITORIAL_READ_ROLES: UserRole[] = ["admin", "super_admin", "content_editor", "teacher"];

function resolveEditorialActorRole(roles: UserRole[]): UserRole {
  if (roles.includes("super_admin")) return "super_admin";
  if (roles.includes("admin")) return "admin";
  if (roles.includes("content_editor")) return "content_editor";
  return roles[0] ?? "student";
}

const EditorialStatusSchema = z.enum([
  "draft",
  "pending_review",
  "approved",
  "published",
  "archived",
]);

const PostActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create_course"),
    course: z.record(z.string(), z.unknown()),
  }),
  z.object({
    action: z.literal("create_unit"),
    unit: z.record(z.string(), z.unknown()),
  }),
  z.object({
    action: z.literal("create_lesson"),
    lesson: z.record(z.string(), z.unknown()),
  }),
  z.object({
    action: z.literal("create_vocabulary"),
    item: z.record(z.string(), z.unknown()),
  }),
  z.object({
    action: z.literal("import_vocabulary_batch"),
    records: z
      .array(
        z.object({
          mode: z.enum(["new", "updated"]),
          item: z.record(z.string(), z.unknown()),
        })
      )
      .max(500),
  }),
  z.object({
    action: z.literal("create_grammar"),
    topic: z.record(z.string(), z.unknown()),
  }),
  z.object({
    action: z.literal("create_question"),
    question: z.record(z.string(), z.unknown()),
  }),
  z.object({
    action: z.literal("create_exam"),
    exam: z.record(z.string(), z.unknown()),
  }),
]);

const PatchActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("update_course"),
    id: z.string().trim().min(1),
    updates: z.record(z.string(), z.unknown()),
  }),
  z.object({
    action: z.literal("reorder_units"),
    courseId: z.string().trim().min(1),
    unitIds: z.array(z.string().trim().min(1)).min(1),
  }),
  z.object({
    action: z.literal("reorder_lessons"),
    unitId: z.string().trim().min(1),
    lessonIds: z.array(z.string().trim().min(1)).min(1),
  }),
  z.object({
    action: z.literal("update_lesson"),
    id: z.string().trim().min(1),
    updates: z.record(z.string(), z.unknown()),
  }),
  z.object({
    action: z.literal("update_editorial_status"),
    entityType: z.enum(["course", "lesson", "vocabulary", "grammar", "question"]),
    id: z.string().trim().min(1),
    status: EditorialStatusSchema,
  }),
  z.object({
    action: z.literal("update_vocabulary"),
    id: z.string().trim().min(1),
    updates: z.record(z.string(), z.unknown()),
  }),
  z.object({
    action: z.literal("update_grammar"),
    id: z.string().trim().min(1),
    updates: z.record(z.string(), z.unknown()),
  }),
  z.object({
    action: z.literal("update_question"),
    id: z.string().trim().min(1),
    updates: z.record(z.string(), z.unknown()),
  }),
  z.object({
    action: z.literal("update_exam"),
    id: z.string().trim().min(1),
    updates: z.record(z.string(), z.unknown()),
  }),
]);

const DeleteActionSchema = z.object({
  resource: z.enum(["vocabulary", "grammar", "question", "exam"]),
  id: z.string().trim().min(1),
});

export async function GET(request: NextRequest) {
  const auth = await authorizeRoute(request, EDITORIAL_READ_ROLES);
  if (auth.response) return auth.response;

  const { searchParams } = new URL(request.url);
  const resource = searchParams.get("resource") ?? "";
  const id = searchParams.get("id") ?? "";
  const persistenceMode = hasAdminSecretConfigured() ? "server_catalog" : "server_memory";

  try {
    switch (resource) {
      case "courses": {
        const courses = await repository.getCourses();
        return NextResponse.json({ courses, persistenceMode });
      }
      case "course": {
        if (!id) {
          return NextResponse.json({ error: "Thiếu mã khóa học." }, { status: 400 });
        }
        const details = await repository.getCourseById(id);
        if (!details) {
          return NextResponse.json({ error: "Không tìm thấy khóa học." }, { status: 404 });
        }
        return NextResponse.json({ ...details, persistenceMode });
      }
      case "lesson": {
        if (!id) {
          return NextResponse.json({ error: "Thiếu mã bài học." }, { status: 400 });
        }
        const lesson = await repository.getLessonById(id);
        if (!lesson) {
          return NextResponse.json({ error: "Không tìm thấy bài học." }, { status: 404 });
        }
        return NextResponse.json({ lesson, persistenceMode });
      }
      case "vocabulary": {
        const [items, sourceDocs, batches] = await Promise.all([
          repository.getVocabulary(),
          repository.getVocabularySourceDocuments(),
          repository.getVocabularyImportBatches(),
        ]);
        const auditSummary = repository.getVocabularyAuditSummary();
        return NextResponse.json({
          items,
          sourceDocs,
          batches,
          auditSummary,
          persistenceMode,
        });
      }
      case "grammar": {
        const topics = await repository.getGrammarTopics();
        return NextResponse.json({ topics, persistenceMode });
      }
      case "questions": {
        const questions = await repository.getQuestions();
        return NextResponse.json({ questions, persistenceMode });
      }
      case "exams": {
        const exams = await repository.getExaminations();
        return NextResponse.json({ exams, persistenceMode });
      }
      default:
        return NextResponse.json({ error: "Tài nguyên CMS không hợp lệ." }, { status: 400 });
    }
  } catch (error: unknown) {
    console.error("Admin CMS GET error:", error);
    return NextResponse.json({ error: "Không thể tải dữ liệu CMS." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await authorizeRoute(request, EDITORIAL_WRITE_ROLES);
  if (auth.response) return auth.response;

  const parsed = PostActionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu tạo mới CMS không hợp lệ." }, { status: 400 });
  }

  try {
    const body = parsed.data;
    switch (body.action) {
      case "create_course": {
        const created = await repository.createCourse(body.course as unknown as Course);
        return NextResponse.json({ course: created }, { status: 201 });
      }
      case "create_unit": {
        const created = await repository.createUnit(body.unit as unknown as CourseUnit);
        return NextResponse.json({ unit: created }, { status: 201 });
      }
      case "create_lesson": {
        const created = await repository.createLesson(body.lesson as unknown as Lesson);
        return NextResponse.json({ lesson: created }, { status: 201 });
      }
      case "create_vocabulary": {
        const created = await repository.addVocabularyItem(body.item as unknown as VocabularyItem);
        return NextResponse.json({ item: created }, { status: 201 });
      }
      case "import_vocabulary_batch": {
        let appliedCount = 0;
        for (const rec of body.records) {
          if (rec.mode === "new") {
            await repository.addVocabularyItem(rec.item as unknown as VocabularyItem);
            appliedCount++;
          } else {
            const itemId = String(rec.item.id ?? "");
            if (itemId) {
              await repository.updateVocabularyItem(
                itemId,
                rec.item as unknown as Partial<VocabularyItem>
              );
              appliedCount++;
            }
          }
        }
        return NextResponse.json({ appliedCount }, { status: 201 });
      }
      case "create_grammar": {
        const created = await repository.addGrammarTopic(body.topic as unknown as GrammarTopic);
        return NextResponse.json({ topic: created }, { status: 201 });
      }
      case "create_question": {
        const created = await repository.addQuestion(body.question as unknown as QuestionBankItem);
        return NextResponse.json({ question: created }, { status: 201 });
      }
      case "create_exam": {
        const created = await repository.createExamination(body.exam as unknown as Examination);
        return NextResponse.json({ exam: created }, { status: 201 });
      }
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Không thể tạo mới học liệu CMS.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await authorizeRoute(request, EDITORIAL_WRITE_ROLES);
  if (auth.response) return auth.response;

  const parsed = PatchActionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu cập nhật CMS không hợp lệ." }, { status: 400 });
  }

  try {
    const body = parsed.data;
    switch (body.action) {
      case "update_course": {
        const updated = await repository.updateCourse(
          body.id,
          body.updates as unknown as Partial<Course>
        );
        return NextResponse.json({ course: updated });
      }
      case "reorder_units": {
        await repository.reorderUnits(body.courseId, body.unitIds);
        return NextResponse.json({ success: true });
      }
      case "reorder_lessons": {
        await repository.reorderLessons(body.unitId, body.lessonIds);
        return NextResponse.json({ success: true });
      }
      case "update_lesson": {
        const updated = await repository.updateLesson(
          body.id,
          body.updates as unknown as Partial<Lesson>
        );
        return NextResponse.json({ lesson: updated });
      }
      case "update_editorial_status": {
        const actorRole = resolveEditorialActorRole(auth.user.roles);
        const result = await repository.updateContentEditorialStatus(
          body.entityType,
          body.id,
          body.status as ContentEditorialStatus,
          actorRole
        );
        return NextResponse.json(result);
      }
      case "update_vocabulary": {
        const updated = await repository.updateVocabularyItem(
          body.id,
          body.updates as unknown as Partial<VocabularyItem>
        );
        return NextResponse.json({ item: updated });
      }
      case "update_grammar": {
        const updated = await repository.updateGrammarTopic(
          body.id,
          body.updates as unknown as Partial<GrammarTopic>
        );
        return NextResponse.json({ topic: updated });
      }
      case "update_question": {
        const updated = await repository.updateQuestion(
          body.id,
          body.updates as unknown as Partial<QuestionBankItem>
        );
        return NextResponse.json({ question: updated });
      }
      case "update_exam": {
        const updated = await repository.updateExamination(
          body.id,
          body.updates as unknown as Partial<Examination>
        );
        return NextResponse.json({ exam: updated });
      }
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Không thể cập nhật học liệu CMS.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await authorizeRoute(request, ["admin", "super_admin", "content_editor"]);
  if (auth.response) return auth.response;

  const parsed = DeleteActionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Yêu cầu xóa CMS không hợp lệ." }, { status: 400 });
  }

  try {
    const { resource, id } = parsed.data;
    switch (resource) {
      case "vocabulary":
        await repository.deleteVocabularyItem(id);
        break;
      case "grammar":
        await repository.deleteGrammarTopic(id);
        break;
      case "question":
        await repository.deleteQuestion(id);
        break;
      case "exam":
        await repository.deleteExamination(id);
        break;
    }
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Không thể xóa mục học liệu.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
