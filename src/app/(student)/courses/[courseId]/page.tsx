"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { browserCatalogClient } from "@/lib/db/browser-catalog-client";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { Course, CourseUnit } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Clock, CheckCircle2, PlayCircle } from "lucide-react";
import { studentDataReadiness } from "@/config/student-data-readiness";
import {
  classifyPersistenceError,
  PersistenceStatusBanner,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const courseId = params.courseId as string;

  const [courseData, setCourseData] = useState<{ course: Course; units: CourseUnit[] } | null>(null);
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [progressStatus, setProgressStatus] = useState<PersistenceStatusInfo>({ state: "idle" });
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        const data = await browserCatalogClient.getCourseById(courseId);
        if (!isCurrent) return;
        setCourseData(data);
        if (user && studentDataReadiness.durablePersistence) {
          setProgressStatus({ state: "syncing", message: "Đang tải tiến độ bài học..." });
          try {
            const progress = await browserLearningClient.getUserLessonProgress();
            if (!isCurrent) return;
            const completed = new Set(Object.entries(progress).filter(([, done]) => done).map(([id]) => id));
            setCompletedLessonIds(completed);
            setProgressStatus({ state: "idle" });
          } catch (err) {
            if (!isCurrent) return;
            setCompletedLessonIds(new Set());
            setProgressStatus(classifyPersistenceError(err));
          }
        }
      } catch {
        if (!isCurrent) return;
        setCourseData(null);
        setLoadError("Không thể tải khóa học lúc này. Vui lòng thử lại.");
      } finally {
        if (isCurrent) setLoading(false);
      }
    }
    void load();
    return () => {
      isCurrent = false;
    };
  }, [courseId, reloadCount, user]);

  if (loading) {
    return <div className="py-12 text-center text-xs text-slate-500">Đang tải thông tin khóa học...</div>;
  }

  if (!courseData) {
    return (
      <div className="py-12 text-center" role={loadError ? "alert" : undefined}>
        <h2 className="text-lg font-bold text-slate-800">{loadError || "Không tìm thấy khóa học"}</h2>
        {loadError && (
          <Button variant="outline" className="mt-4" onClick={() => setReloadCount((count) => count + 1)}>
            Thử tải lại
          </Button>
        )}
        <Button variant="outline" className="mt-4" onClick={() => router.push("/courses")}>
          Quay lại danh sách khóa học
        </Button>
      </div>
    );
  }

  const { course, units } = courseData;
  const allCourseLessonIds = units.flatMap((u) => (u.lessons || []).map((l) => l.id));
  const totalCount = allCourseLessonIds.length || course.totalLessons || 1;
  const completedCount = allCourseLessonIds.filter((id) => completedLessonIds.has(id)).length;
  const coursePercent = Math.min(100, Math.round((completedCount / Math.max(1, totalCount)) * 100));

  return (
    <div className="space-y-8">
      {/* Breadcrumb / Back button */}
      <div>
        <Link href="/courses" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-medium mb-3">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Quay lại danh sách khóa học</span>
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant={course.languageCode === "de" ? "german" : "chinese"}>
              {course.languageCode === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}
            </Badge>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs font-semibold text-slate-500">{totalCount} bài học</span>
            {!course.isPublished && (
              <Badge variant="warning" className="text-[10px]">Bản xem trước · cần biên tập</Badge>
            )}
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {course.titleVi}
          </h1>
          <p className="mt-2 text-xs text-slate-600 max-w-3xl leading-relaxed">
            {course.descriptionVi}
          </p>

          {!course.isPublished && (
            <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 shadow-sm" role="status">
              <div>
                <span className="font-bold">Bản xem trước thẩm định:</span> Nội dung đang trong quy trình biên tập và thẩm định trước khi phát hành chính thức.
              </div>
              {user?.roles.some((r) =>
                ["admin", "super_admin", "content_editor"].includes(r)
              ) && (
                <Link
                  href="/admin/courses"
                  className="inline-flex items-center gap-1 font-bold text-amber-900 hover:text-amber-950 underline shrink-0"
                >
                  <span>Mở Cổng CMS Thẩm Định →</span>
                </Link>
              )}
            </div>
          )}

          {course.learningObjectivesVi && course.learningObjectivesVi.length > 0 && (
            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <h2 className="text-xs font-bold uppercase tracking-wide text-slate-700">Mục tiêu học tập</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-600">
                {course.learningObjectivesVi.map((objective) => <li key={objective}>{objective}</li>)}
              </ul>
            </div>
          )}

          <div className="mt-6 border-t border-slate-100 pt-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                {studentDataReadiness.durablePersistence ? (
                  <>
                    <CheckCircle2 className={`h-4 w-4 ${completedCount > 0 ? "text-emerald-600" : "text-slate-400"}`} />
                    <span>Tiến độ hoàn thành: {coursePercent}% ({completedCount}/{totalCount} bài)</span>
                  </>
                ) : (
                  <span role="status">Tiến độ khóa học chưa khả dụng vì chưa có lưu trữ bền vững.</span>
                )}
              </div>
            </div>
            {studentDataReadiness.durablePersistence && (
              <Progress value={coursePercent} className="h-2" />
            )}
          </div>
          {progressStatus.state !== "idle" && (
            <div className="mt-4">
              <PersistenceStatusBanner
                status={progressStatus}
                onRetry={() => setReloadCount((c) => c + 1)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Course Units and Lessons list */}
      <div className="space-y-6">
        <h2 className="text-base font-bold text-slate-900 uppercase tracking-wider">
          Chương trình bài học chi tiết:
        </h2>

        {units.map((unit) => (
          <Card key={unit.id} className="border-slate-200 shadow-sm overflow-hidden">
            <CardHeader className="bg-slate-50/70 py-3.5 px-6 border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-800">
                {unit.titleVi}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-slate-100">
              {unit.lessons && unit.lessons.length > 0 ? (
                unit.lessons.map((lesson, lessonIdx) => {
                  const isLessonDone = completedLessonIds.has(lesson.id);
                  return (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between p-4 px-6 hover:bg-slate-50/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-lg font-bold text-xs ${
                            isLessonDone
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-primary/10 text-primary"
                          }`}
                        >
                          {isLessonDone ? <CheckCircle2 className="h-4 w-4" /> : lessonIdx + 1}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-semibold text-xs text-slate-900">{lesson.titleVi}</h4>
                            {!lesson.isPublished ? (
                              <Badge variant="warning" className="text-[10px] py-0 px-1.5">
                                Bản xem trước · Thẩm định
                              </Badge>
                            ) : (
                              <Badge variant="success" className="text-[10px] py-0 px-1.5">
                                Chính thức
                              </Badge>
                            )}
                            {isLessonDone && (
                              <Badge
                                variant="outline"
                                className="text-[10px] py-0 px-1.5 border-emerald-200 bg-emerald-50 text-emerald-700 font-semibold"
                              >
                                Đã hoàn thành
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                            <Clock className="h-3 w-3" />
                            <span>{lesson.estimatedMinutes} phút học</span>
                          </div>
                        </div>
                      </div>

                      <Link href={`/lessons/${lesson.id}`}>
                        <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs font-semibold">
                          <PlayCircle className="h-3.5 w-3.5 text-primary" />
                          <span>{isLessonDone ? "Ôn tập lại" : "Bắt đầu"}</span>
                        </Button>
                      </Link>
                    </div>
                  );
                })
              ) : (
                <div className="p-4 text-xs text-slate-400 text-center">
                  Bài học của chương này đang được biên soạn.
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

