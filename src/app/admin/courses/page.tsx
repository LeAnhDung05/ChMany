"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { browserAdminClient } from "@/lib/db/browser-admin-client";
import { Course, CourseUnit, Lesson, LanguageCode, ContentEditorialStatus } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Plus,
  Search,
  Edit2,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ArrowUp,
  ArrowDown,
  FileText,
  Clock,
  ExternalLink,
} from "lucide-react";

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [activeCourseData, setActiveCourseData] = useState<{ course: Course; units: CourseUnit[] } | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterLang, setFilterLang] = useState<"all" | "de" | "zh">("all");
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Modals state
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [showAddUnitModal, setShowAddUnitModal] = useState(false);
  const [showAddLessonModal, setShowAddLessonModal] = useState<string | null>(null); // unitId

  // Form states
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newLang, setNewLang] = useState<LanguageCode>("de");
  const [newLevel, setNewLevel] = useState("A1");
  const [newFramework, setNewFramework] = useState("cefr");

  const [unitTitle, setUnitTitle] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonMinutes, setLessonMinutes] = useState(25);
  const [lessonObjectives, setLessonObjectives] = useState("");

  const loadCourses = useCallback(async () => {
    const { courses: data } = await browserAdminClient.getCourses();
    setCourses(data);
    if (selectedCourseId) {
      const details = await browserAdminClient.getCourseById(selectedCourseId);
      setActiveCourseData({ course: details.course, units: details.units });
    }
  }, [selectedCourseId]);

  useEffect(() => {
    void loadCourses();
  }, [loadCourses]);

  const selectCourse = async (courseId: string) => {
    if (selectedCourseId === courseId) {
      setSelectedCourseId(null);
      setActiveCourseData(null);
    } else {
      setSelectedCourseId(courseId);
      const details = await browserAdminClient.getCourseById(courseId);
      setActiveCourseData({ course: details.course, units: details.units });
    }
  };

  // 1. Create Course
  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;

    const newC: Course = {
      id: `course_${Date.now()}`,
      levelId: newLang === "de" ? `de_${newLevel.toLowerCase()}` : `zh_${newLevel.toLowerCase().replace(" ", "")}`,
      languageCode: newLang,
      frameworkId: newLang === "de" ? "cefr" : newFramework,
      levelCode: newLevel,
      titleVi: newTitle,
      descriptionVi: newDesc,
      learningObjectivesVi: ["Nắm vững kiến thức nền tảng và phản xạ giao tiếp tự nhiên."],
      sourceOrigin: "original_chmany",
      editorialStatus: "pending_review",
      isPublished: false,
      orderIndex: courses.length + 1,
      totalLessons: 0,
      completedLessons: 0,
    };

    await browserAdminClient.createCourse(newC);
    setShowAddCourseModal(false);
    setNewTitle("");
    setNewDesc("");
    setActionNotice(`Đã tạo khóa học mới '${newTitle}' (trạng thái: pending_review).`);
    await loadCourses();
  };

  // 2. Update Course
  const handleUpdateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;

    await browserAdminClient.updateCourse(editingCourse.id, editingCourse);
    setEditingCourse(null);
    setActionNotice("Đã cập nhật thông tin khóa học thành công.");
    await loadCourses();
  };

  // 3. Publish / Unpublish Toggle with Editorial Status
  const handleTogglePublish = async (course: Course) => {
    try {
      const nextStatus: ContentEditorialStatus = course.isPublished ? "approved" : "published";
      // If course is not yet approved, approve it first when admin triggers publish
      if (!course.isPublished && course.editorialStatus !== "approved") {
        await browserAdminClient.updateEditorialStatus("course", course.id, "approved");
      }
      await browserAdminClient.updateEditorialStatus("course", course.id, nextStatus);
      setActionNotice(
        nextStatus === "published"
          ? `Đã xuất bản khóa học '${course.titleVi}' cho học viên!`
          : `Đã chuyển khóa học '${course.titleVi}' về chế độ kiểm duyệt (chưa xuất bản).`
      );
      await loadCourses();
    } catch (err: unknown) {
      setActionNotice(`Lỗi: ${err instanceof Error ? err.message : "Không thể cập nhật trạng thái"}`);
    }
  };

  // 4. Add Unit
  const handleCreateUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || !unitTitle.trim()) return;

    const currentUnits = activeCourseData?.units || [];
    const newUnit: CourseUnit = {
      id: `unit_${Date.now()}`,
      courseId: selectedCourseId,
      titleVi: unitTitle.trim(),
      orderIndex: currentUnits.length + 1,
      editorialStatus: "pending_review",
    };

    await browserAdminClient.createUnit(newUnit);
    setShowAddUnitModal(false);
    setUnitTitle("");
    setActionNotice(`Đã thêm module '${newUnit.titleVi}' vào khóa học.`);
    await loadCourses();
  };

  // 5. Reorder Unit
  const handleMoveUnit = async (unitIndex: number, direction: "up" | "down") => {
    if (!activeCourseData) return;
    const units = [...activeCourseData.units];
    const targetIndex = direction === "up" ? unitIndex - 1 : unitIndex + 1;
    if (targetIndex < 0 || targetIndex >= units.length) return;

    const temp = units[unitIndex];
    units[unitIndex] = units[targetIndex];
    units[targetIndex] = temp;

    await browserAdminClient.reorderUnits(activeCourseData.course.id, units.map((u) => u.id));
    await loadCourses();
  };

  // 6. Add Lesson
  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showAddLessonModal || !lessonTitle.trim()) return;

    const unitId = showAddLessonModal;
    const currentLessons = activeCourseData?.units.find((u) => u.id === unitId)?.lessons || [];
    const objectives = lessonObjectives
      .split("\n")
      .map((o) => o.trim())
      .filter(Boolean);

    const createdAtTs = Date.now();
    const newLessonId = `les_${createdAtTs}`;
    const newLesson: Lesson = {
      id: newLessonId,
      unitId,
      languageCode: activeCourseData?.course.languageCode,
      frameworkId: activeCourseData?.course.frameworkId,
      levelCode: activeCourseData?.course.levelCode,
      titleVi: lessonTitle.trim(),
      estimatedMinutes: Number(lessonMinutes) || 25,
      objectives: objectives.length > 0 ? objectives : ["Nắm vững mục tiêu bài học."],
      orderIndex: currentLessons.length + 1,
      editorialStatus: "pending_review",
      isPublished: false,
      blocks: [
        {
          id: `blk_${createdAtTs}_1`,
          lessonId: newLessonId,
          blockType: "rich_text",
          content: { title: "Nhập đề bài học", body: `Nội dung giới thiệu bài học ${lessonTitle}.` },
          orderIndex: 1,
        },
      ],
    };

    await browserAdminClient.createLesson(newLesson);
    setShowAddLessonModal(null);
    setLessonTitle("");
    setLessonObjectives("");
    setActionNotice(`Đã thêm bài học '${newLesson.titleVi}' vào module.`);
    await loadCourses();
  };

  // 7. Reorder Lessons
  const handleMoveLesson = async (unitId: string, lessonIndex: number, direction: "up" | "down") => {
    const unit = activeCourseData?.units.find((u) => u.id === unitId);
    if (!unit || !unit.lessons) return;

    const lessons = [...unit.lessons];
    const targetIndex = direction === "up" ? lessonIndex - 1 : lessonIndex + 1;
    if (targetIndex < 0 || targetIndex >= lessons.length) return;

    const temp = lessons[lessonIndex];
    lessons[lessonIndex] = lessons[targetIndex];
    lessons[targetIndex] = temp;

    await browserAdminClient.reorderLessons(unitId, lessons.map((l) => l.id));
    await loadCourses();
  };

  const filtered = courses.filter((c) => {
    if (filterLang !== "all" && c.languageCode !== filterLang) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      return c.titleVi.toLowerCase().includes(q) || c.descriptionVi.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Quản Lý Khóa Học & Giáo Trình (CMS)
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Quản lý cấu trúc Module/Unit, Lesson, thứ tự bài học, vòng đời kiểm duyệt và xuất bản học liệu chuẩn hóa.
          </p>
        </div>

        <Button
          onClick={() => setShowAddCourseModal(true)}
          className="gap-2 text-xs font-semibold bg-primary hover:bg-primary/90 text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Tạo khóa học mới</span>
        </Button>
      </div>

      {actionNotice && (
        <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-xs text-indigo-900 flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-indigo-600 shrink-0" />
            <span>{actionNotice}</span>
          </div>
          <button onClick={() => setActionNotice(null)} className="text-slate-400 hover:text-slate-600 text-xs">
            ✕
          </button>
        </div>
      )}

      {/* FILTER & SEARCH BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterLang("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              filterLang === "all" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Tất cả ({courses.length})
          </button>
          <button
            onClick={() => setFilterLang("de")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              filterLang === "de" ? "bg-amber-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            🇩🇪 Tiếng Đức ({courses.filter((c) => c.languageCode === "de").length})
          </button>
          <button
            onClick={() => setFilterLang("zh")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              filterLang === "zh" ? "bg-red-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            🇨🇳 Tiếng Trung ({courses.filter((c) => c.languageCode === "zh").length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <Input
            placeholder="Tìm kiếm khóa học..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 text-xs h-9"
          />
        </div>
      </div>

      {/* COURSES TABLE */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="p-4 px-6 border-b border-slate-100 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-bold text-slate-900">
            Danh sách khóa học ({filtered.length})
          </CardTitle>
          <span className="text-[11px] text-slate-500">Nhấp vào hàng để xem cây giáo trình Module & Bài học</span>
        </CardHeader>

        <CardContent className="p-0">
          <div className="divide-y divide-slate-100">
            {filtered.map((c) => {
              const isSelected = selectedCourseId === c.id;

              return (
                <div key={c.id} className="transition-all">
                  <div
                    className={`p-4 px-6 flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/80 ${
                      isSelected ? "bg-indigo-50/40 border-l-4 border-l-primary" : ""
                    }`}
                    onClick={() => selectCourse(c.id)}
                  >
                    <div className="flex items-center gap-3">
                      {isSelected ? (
                        <ChevronDown className="h-4 w-4 text-primary shrink-0" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                      )}
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-sm text-slate-900">{c.titleVi}</h3>
                          <Badge variant={c.languageCode === "de" ? "german" : "chinese"} className="text-[10px]">
                            {c.languageCode === "de" ? "Đức · CEFR" : c.frameworkId?.toUpperCase() || "Trung"}
                          </Badge>
                          <Badge variant="outline" className="text-[10px] font-semibold">
                            Cấp độ {c.levelCode || c.levelId}
                          </Badge>
                          <Badge
                            className={`text-[10px] font-medium ${
                              c.isPublished
                                ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                                : "bg-amber-100 text-amber-800 border-amber-200"
                            }`}
                          >
                            {c.isPublished ? "Đã xuất bản" : c.editorialStatus || "Chờ biên tập"}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-1">{c.descriptionVi}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <Link href={`/courses/${c.id}`} target="_blank">
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-slate-600 gap-1 hover:bg-slate-100">
                          <ExternalLink className="h-3 w-3" />
                          <span>Xem học viên</span>
                        </Button>
                      </Link>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleTogglePublish(c)}
                        className={`h-7 text-xs font-semibold ${
                          c.isPublished
                            ? "text-rose-700 hover:bg-rose-50 border-rose-200"
                            : "text-emerald-700 hover:bg-emerald-50 border-emerald-200"
                        }`}
                      >
                        {c.isPublished ? "Hạ xuất bản" : "Phê duyệt & Xuất bản"}
                      </Button>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingCourse(c)}
                        className="h-7 text-xs text-primary hover:bg-primary/10"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* EXPANDED CURRICULUM TREE */}
                  {isSelected && activeCourseData && (
                    <div className="p-6 bg-slate-50/60 border-t border-slate-100 space-y-6 animate-in fade-in">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider">
                            Cấu Trúc Giáo Trình: {activeCourseData.course.titleVi}
                          </h4>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {activeCourseData.units.length} Modules / Units ·{" "}
                            {activeCourseData.units.reduce((acc, u) => acc + (u.lessons?.length || 0), 0)} Bài học
                          </p>
                        </div>

                        <Button
                          size="sm"
                          onClick={() => setShowAddUnitModal(true)}
                          className="h-8 text-xs font-semibold bg-white border border-slate-300 text-slate-800 hover:bg-slate-100"
                        >
                          <Plus className="h-3.5 w-3.5 mr-1 text-primary" />
                          <span>Thêm Module</span>
                        </Button>
                      </div>

                      {activeCourseData.units.length === 0 ? (
                        <div className="p-8 text-center bg-white rounded-xl border border-slate-200 text-xs text-slate-400">
                          Khóa học chưa có module nào. Hãy thêm module đầu tiên!
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {activeCourseData.units.map((unit, unitIdx) => (
                            <Card key={unit.id} className="border-slate-200 bg-white shadow-sm">
                              <CardHeader className="p-4 bg-slate-50/70 border-b border-slate-100 flex flex-row items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="h-6 w-6 rounded-md bg-indigo-100 text-indigo-800 font-bold text-xs flex items-center justify-center">
                                    {unitIdx + 1}
                                  </span>
                                  <h5 className="font-bold text-xs text-slate-900">{unit.titleVi}</h5>
                                  <span className="text-[11px] text-slate-400">
                                    ({unit.lessons?.length || 0} bài học)
                                  </span>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    disabled={unitIdx === 0}
                                    onClick={() => handleMoveUnit(unitIdx, "up")}
                                    className="h-6 w-6 p-0 text-slate-500 hover:text-slate-800"
                                    title="Di chuyển lên"
                                  >
                                    <ArrowUp className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    disabled={unitIdx === activeCourseData.units.length - 1}
                                    onClick={() => handleMoveUnit(unitIdx, "down")}
                                    className="h-6 w-6 p-0 text-slate-500 hover:text-slate-800"
                                    title="Di chuyển xuống"
                                  >
                                    <ArrowDown className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setShowAddLessonModal(unit.id)}
                                    className="h-6 text-[10px] px-2 font-semibold text-primary border-primary/20 hover:bg-primary/5 ml-2"
                                  >
                                    <Plus className="h-3 w-3 mr-0.5" />
                                    <span>Thêm bài</span>
                                  </Button>
                                </div>
                              </CardHeader>

                              <CardContent className="p-3">
                                {(!unit.lessons || unit.lessons.length === 0) ? (
                                  <div className="p-4 text-center text-[11px] text-slate-400">
                                    Module này chưa có bài học nào.
                                  </div>
                                ) : (
                                  <div className="divide-y divide-slate-100 text-xs">
                                    {unit.lessons.map((lesson, lessonIdx) => (
                                      <div
                                        key={lesson.id}
                                        className="py-2.5 px-3 flex items-center justify-between hover:bg-slate-50 rounded-lg group transition-all"
                                      >
                                        <div className="flex items-center gap-2.5">
                                          <FileText className="h-3.5 w-3.5 text-slate-400 group-hover:text-primary transition-colors" />
                                          <span className="font-semibold text-slate-800">{lesson.titleVi}</span>
                                          <span className="text-[10px] text-slate-400 flex items-center gap-1">
                                            <Clock className="h-2.5 w-2.5" />
                                            <span>{lesson.estimatedMinutes}p</span>
                                          </span>
                                          <Badge variant="outline" className="text-[9px] py-0">
                                            {lesson.blocks?.length || 0} blocks
                                          </Badge>
                                          {!lesson.isPublished && (
                                            <Badge variant="warning" className="text-[9px] py-0">
                                              Chưa duyệt
                                            </Badge>
                                          )}
                                        </div>

                                        <div className="flex items-center gap-1">
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            disabled={lessonIdx === 0}
                                            onClick={() => handleMoveLesson(unit.id, lessonIdx, "up")}
                                            className="h-6 w-6 p-0 text-slate-400 hover:text-slate-800"
                                          >
                                            <ArrowUp className="h-3 w-3" />
                                          </Button>
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            disabled={lessonIdx === (unit.lessons?.length || 1) - 1}
                                            onClick={() => handleMoveLesson(unit.id, lessonIdx, "down")}
                                            className="h-6 w-6 p-0 text-slate-400 hover:text-slate-800"
                                          >
                                            <ArrowDown className="h-3 w-3" />
                                          </Button>
                                          <Link href={`/admin/lessons/${lesson.id}`}>
                                            <Button
                                              variant="ghost"
                                              size="sm"
                                              className="h-6 text-[10px] text-primary hover:bg-primary/10 px-2 font-semibold"
                                            >
                                              Sửa bài
                                            </Button>
                                          </Link>
                                          <Link href={`/lessons/${lesson.id}`} target="_blank">
                                            <Button
                                              variant="ghost"
                                              size="sm"
                                              className="h-6 text-[10px] text-slate-600 hover:text-primary px-2"
                                            >
                                              Xem học viên
                                            </Button>
                                          </Link>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* CREATE COURSE MODAL */}
      {showAddCourseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <Card className="w-full max-w-lg border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-base text-slate-900">Tạo Khóa Học Mới</h3>
            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Tên khóa học (Tiếng Việt)
                </label>
                <Input
                  required
                  placeholder="Ví dụ: Tiếng Đức B1 · Phản xạ giao tiếp thực tế..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Mô tả khóa học
                </label>
                <textarea
                  rows={3}
                  placeholder="Mô tả mục tiêu, đối tượng người học..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full rounded-md border border-input p-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Ngôn ngữ</label>
                  <select
                    value={newLang}
                    onChange={(e) => {
                      const l = e.target.value as LanguageCode;
                      setNewLang(l);
                      if (l === "de") {
                        setNewFramework("cefr");
                        setNewLevel("A1");
                      } else {
                        setNewFramework("hsk_3_0");
                        setNewLevel("1");
                      }
                    }}
                    className="w-full rounded-md border border-input bg-background p-2 text-xs"
                  >
                    <option value="de">Tiếng Đức (DE)</option>
                    <option value="zh">Tiếng Trung (ZH)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Khung chuẩn</label>
                  <select
                    value={newFramework}
                    onChange={(e) => setNewFramework(e.target.value)}
                    className="w-full rounded-md border border-input bg-background p-2 text-xs"
                  >
                    {newLang === "de" ? (
                      <option value="cefr">CEFR (Châu Âu)</option>
                    ) : (
                      <>
                        <option value="hsk_3_0">HSK 3.0</option>
                        <option value="hsk_legacy">HSK Legacy 2.0</option>
                        <option value="tocfl">TOCFL (Đài Loan)</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Cấp độ</label>
                <Input
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value)}
                  placeholder="Ví dụ: A1, A2, 1, 2..."
                  className="text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddCourseModal(false)}
                  className="text-xs"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="text-xs font-semibold bg-primary hover:bg-primary/90 text-white"
                >
                  Tạo khóa học
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* EDIT COURSE MODAL */}
      {editingCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <Card className="w-full max-w-lg border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-base text-slate-900">Chỉnh Sửa Khóa Học</h3>
            <form onSubmit={handleUpdateCourse} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Tên khóa học
                </label>
                <Input
                  required
                  value={editingCourse.titleVi}
                  onChange={(e) => setEditingCourse({ ...editingCourse, titleVi: e.target.value })}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Mô tả khóa học
                </label>
                <textarea
                  rows={3}
                  value={editingCourse.descriptionVi || ""}
                  onChange={(e) => setEditingCourse({ ...editingCourse, descriptionVi: e.target.value })}
                  className="w-full rounded-md border border-input p-2 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingCourse(null)}
                  className="text-xs"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="text-xs font-semibold bg-primary hover:bg-primary/90 text-white"
                >
                  Lưu thay đổi
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* ADD UNIT MODAL */}
      {showAddUnitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <Card className="w-full max-w-md border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-sm text-slate-900">Thêm Module / Chuyên Đề Mới</h3>
            <form onSubmit={handleCreateUnit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Tiêu đề Module (Tiếng Việt)
                </label>
                <Input
                  required
                  placeholder="Ví dụ: Làm quen & Giới thiệu bản thân..."
                  value={unitTitle}
                  onChange={(e) => setUnitTitle(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddUnitModal(false)}
                  className="text-xs"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="text-xs font-semibold bg-primary hover:bg-primary/90 text-white"
                >
                  Thêm Module
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* ADD LESSON MODAL */}
      {showAddLessonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <Card className="w-full max-w-md border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-sm text-slate-900">Thêm Bài Học Mới Vào Module</h3>
            <form onSubmit={handleCreateLesson} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Tên bài học (Tiếng Việt)
                </label>
                <Input
                  required
                  placeholder="Ví dụ: Chào hỏi và trao đổi thông tin..."
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Thời lượng ước tính (phút)
                </label>
                <Input
                  type="number"
                  min={5}
                  max={120}
                  value={lessonMinutes}
                  onChange={(e) => setLessonMinutes(Number(e.target.value))}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Mục tiêu bài học (mỗi dòng một mục tiêu)
                </label>
                <textarea
                  rows={3}
                  placeholder="Ví dụ:&#10;Học cách chào hỏi xã giao&#10;Phân biệt ngôi xưng du và Sie"
                  value={lessonObjectives}
                  onChange={(e) => setLessonObjectives(e.target.value)}
                  className="w-full rounded-md border border-input p-2 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddLessonModal(null)}
                  className="text-xs"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="text-xs font-semibold bg-primary hover:bg-primary/90 text-white"
                >
                  Tạo bài học
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
