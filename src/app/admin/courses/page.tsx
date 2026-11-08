"use client";

import { useEffect, useState } from "react";
import { repository } from "@/lib/db/repository";
import { Course } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Plus, Search, Edit2, CheckCircle2, Eye, Trash2 } from "lucide-react";

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  // Form state
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newLang, setNewLang] = useState<"de" | "zh">("de");
  const [newLevel, setNewLevel] = useState("A1");

  useEffect(() => {
    async function load() {
      const data = await repository.getCourses();
      setCourses(data);
    }
    load();
  }, []);

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;

    const newC: Course = {
      id: `course_${Date.now()}`,
      levelId: newLang === "de" ? `de_${newLevel.toLowerCase()}` : `zh_${newLevel.toLowerCase().replace(" ", "")}`,
      languageCode: newLang,
      titleVi: newTitle,
      descriptionVi: newDesc,
      orderIndex: courses.length + 1,
      isPublished: true,
      totalLessons: 0,
      completedLessons: 0,
    };

    await repository.createCourse(newC);
    setCourses([...courses, newC]);
    setShowAddModal(false);
    setNewTitle("");
    setNewDesc("");
  };

  const handleUpdateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;

    const updated = await repository.updateCourse(editingCourse.id, editingCourse);
    if (updated) {
      setCourses(courses.map((c) => (c.id === updated.id ? updated : c)));
      setEditingCourse(null);
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa khóa học này khỏi hệ thống?")) {
      await repository.deleteCourse(courseId);
      setCourses(courses.filter((c) => c.id !== courseId));
    }
  };

  const filtered = courses.filter((c) =>
    c.titleVi.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Quản Lý Khóa Học & Giáo Trình
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Biên tập giáo trình tiếng Đức & tiếng Trung trực quan, cập nhật và xóa không cần sửa source code.
          </p>
        </div>

        <Button
          onClick={() => setShowAddModal(true)}
          className="gap-2 text-xs font-semibold bg-purple-700 hover:bg-purple-800 text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Tạo khóa học mới</span>
        </Button>
      </div>

      {/* Courses List */}
      <Card className="border-slate-200 shadow-2xs">
        <CardHeader className="p-4 px-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <CardTitle className="text-sm font-bold text-slate-900">
            Danh sách khóa học ({filtered.length})
          </CardTitle>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <Input
              placeholder="Tìm kiếm khóa học..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 text-xs h-8"
            />
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="p-3.5 px-6 font-semibold">Tên khóa học</th>
                  <th className="p-3.5 font-semibold">Ngôn ngữ</th>
                  <th className="p-3.5 font-semibold">Cấp độ</th>
                  <th className="p-3.5 font-semibold">Số bài</th>
                  <th className="p-3.5 font-semibold">Trạng thái</th>
                  <th className="p-3.5 px-6 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/50">
                    <td className="p-3.5 px-6 font-bold text-slate-900">{c.titleVi}</td>
                    <td className="p-3.5">
                      <Badge variant={c.languageCode === "de" ? "german" : "chinese"} className="text-[10px]">
                        {c.languageCode === "de" ? "Tiếng Đức" : "Tiếng Trung"}
                      </Badge>
                    </td>
                    <td className="p-3.5 font-medium text-slate-600">{c.levelId.toUpperCase()}</td>
                    <td className="p-3.5 text-slate-600">{c.totalLessons || 0} bài học</td>
                    <td className="p-3.5">
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>{c.isPublished ? "Xuất bản" : "Bản nháp"}</span>
                      </span>
                    </td>
                    <td className="p-3.5 px-6 text-right space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingCourse(c)}
                        className="h-7 text-xs text-purple-700 hover:bg-purple-50"
                      >
                        Sửa
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteCourse(c.id)}
                        className="h-7 text-xs text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* CREATE COURSE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <Card className="w-full max-w-lg border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-base text-slate-900">Thêm Khóa Học Mới</h3>
            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Tên khóa học
                </label>
                <Input
                  required
                  placeholder="Ví dụ: Tiếng Đức A2.1 Luyện Phản Xạ..."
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
                  placeholder="Mô tả nội dung bài học..."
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
                    onChange={(e) => setNewLang(e.target.value as "de" | "zh")}
                    className="w-full rounded-md border border-input bg-background p-2 text-xs"
                  >
                    <option value="de">Tiếng Đức (DE)</option>
                    <option value="zh">Tiếng Trung (ZH)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Trình độ</label>
                  <Input
                    value={newLevel}
                    onChange={(e) => setNewLevel(e.target.value)}
                    placeholder="A1, A2, HSK 1..."
                    className="text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddModal(false)}
                  className="text-xs"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="text-xs font-semibold bg-purple-700 hover:bg-purple-800 text-white"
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

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="published_checkbox"
                  checked={editingCourse.isPublished}
                  onChange={(e) => setEditingCourse({ ...editingCourse, isPublished: e.target.checked })}
                  className="rounded border-slate-300"
                />
                <label htmlFor="published_checkbox" className="text-xs font-semibold text-slate-700">
                  Xuất bản ngay cho học viên truy cập
                </label>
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
                  className="text-xs font-semibold bg-purple-700 hover:bg-purple-800 text-white"
                >
                  Lưu thay đổi
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
