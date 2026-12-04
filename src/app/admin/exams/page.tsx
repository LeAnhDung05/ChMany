"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { browserAdminClient } from "@/lib/db/browser-admin-client";
import { Examination } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Search, CheckCircle2, Trash2 } from "lucide-react";

export default function AdminExamsPage() {
  const [exams, setExams] = useState<Examination[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingExam, setEditingExam] = useState<Examination | null>(null);

  const [formTitle, setFormTitle] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formLang, setFormLang] = useState<"de" | "zh">("de");
  const [formFramework, setFormFramework] = useState("goethe");
  const [formLevel, setFormLevel] = useState("A1");
  const [formDuration, setFormDuration] = useState(60);
  const [formPassing, setFormPassing] = useState(60);
  const [formTotal, setFormTotal] = useState(100);
  const [formOrigin] = useState<"official_specification" | "original_practice">("official_specification");
  const [formDisclaimer] = useState(
    `Đề thi mô phỏng chính xác cấu trúc, thời gian và thang điểm chuẩn khảo thí quốc tế. Nội dung bài làm là tài liệu độc quyền của ${siteConfig.name}.`
  );

  useEffect(() => {
    async function load() {
      const { exams: data } = await browserAdminClient.getExaminations();
      setExams(data);
    }
    void load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle) return;

    const nowTs = Date.now();
    const examId = `exam_${nowTs}`;
    const newExam: Examination = {
      id: examId,
      languageCode: formLang,
      examFramework: formFramework,
      levelCode: formLevel,
      title: formTitle,
      descriptionVi: formDesc,
      durationMinutes: Number(formDuration),
      passingScore: Number(formPassing),
      totalScore: Number(formTotal),
      isPublished: true,
      materialOrigin: formOrigin,
      disclaimerVi: formDisclaimer,
      sections: [
        {
          id: `sec_1_${nowTs}`,
          examinationId: examId,
          titleVi: "Phần 1: Nghe hiểu",
          skill: "listening",
          durationMinutes: 20,
          sectionOrder: 1,
          weightPercentage: 50.0,
        },
        {
          id: `sec_2_${nowTs}`,
          examinationId: examId,
          titleVi: "Phần 2: Đọc hiểu",
          skill: "reading",
          durationMinutes: 40,
          sectionOrder: 2,
          weightPercentage: 50.0,
        },
      ],
    };

    await browserAdminClient.createExamination(newExam);
    setExams([...exams, newExam]);
    setShowAddModal(false);
    setFormTitle("");
    setFormDesc("");
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExam) return;

    const { exam: updated } = await browserAdminClient.updateExamination(editingExam.id, editingExam);
    if (updated) {
      setExams(exams.map((e) => (e.id === updated.id ? updated : e)));
      setEditingExam(null);
    }
  };

  const handleTogglePublish = async (exam: Examination) => {
    const nextPublished = !exam.isPublished;
    const { exam: updated } = await browserAdminClient.updateExamination(exam.id, {
      ...exam,
      isPublished: nextPublished,
      editorialStatus: nextPublished ? "published" : "draft",
    });
    if (updated) {
      setExams(exams.map((e) => (e.id === updated.id ? updated : e)));
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa đề thi thử này khỏi hệ thống?")) {
      await browserAdminClient.deleteResource("exam", id);
      setExams(exams.filter((e) => e.id !== id));
    }
  };

  const filtered = exams.filter(
    (e) =>
      e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.examFramework.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Quản Lý & Thiết Kế Đề Thi Thử (Mock Exams)
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Cấu hình thời gian làm bài, cấu trúc các phần thi, phân bổ điểm và chuẩn đầu ra đỗ/trượt.
          </p>
        </div>

        <Button
          onClick={() => setShowAddModal(true)}
          className="gap-2 text-xs font-semibold bg-purple-700 hover:bg-purple-800 text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Tạo đề thi mới</span>
        </Button>
      </div>

      {/* Exams List */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="p-4 px-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <CardTitle className="text-sm font-bold text-slate-900">
            Danh sách đề thi hiện có ({filtered.length})
          </CardTitle>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <Input
              placeholder="Tìm theo tên hoặc khung thi..."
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
                  <th className="p-3.5 px-6 font-semibold">Tên đề thi</th>
                  <th className="p-3.5 font-semibold">Khung thi</th>
                  <th className="p-3.5 font-semibold">Trình độ</th>
                  <th className="p-3.5 font-semibold">Thời gian</th>
                  <th className="p-3.5 font-semibold">Điểm đạt / Tổng</th>
                  <th className="p-3.5 font-semibold">Trạng thái</th>
                  <th className="p-3.5 px-6 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((exam) => (
                  <tr key={exam.id} className="hover:bg-slate-50/50">
                    <td className="p-3.5 px-6 font-bold text-slate-900">{exam.title}</td>
                    <td className="p-3.5 font-bold uppercase text-purple-700">{exam.examFramework}</td>
                    <td className="p-3.5 font-medium text-slate-600">{exam.levelCode}</td>
                    <td className="p-3.5 text-slate-600 font-medium">{exam.durationMinutes} phút</td>
                    <td className="p-3.5 font-semibold">
                      <span className="text-emerald-700">{exam.passingScore}</span> / {exam.totalScore}
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => void handleTogglePublish(exam)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                          exam.isPublished
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                        }`}
                        title="Nhấn để chuyển đổi giữa Xuất bản và Bản nháp"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        <span>{exam.isPublished ? "Xuất bản" : "Bản nháp"}</span>
                      </button>
                    </td>
                    <td className="p-3.5 px-6 text-right space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingExam(exam)}
                        className="h-7 text-xs text-purple-700 hover:bg-purple-50"
                      >
                        Sửa
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(exam.id)}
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

      {/* CREATE EXAM MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <Card className="w-full max-w-lg border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-base text-slate-900">Thiết Kế Đề Thi Thử Mới</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Tên đề thi</label>
                <Input
                  required
                  placeholder="Ví dụ: Đề thi thử Goethe B1 Übungstest 2..."
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Mô tả đề thi</label>
                <textarea
                  rows={2}
                  placeholder="Mô tả cấu trúc và mục đích kỳ thi..."
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full rounded-md border border-input p-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Ngôn ngữ</label>
                  <select
                    value={formLang}
                    onChange={(e) => setFormLang(e.target.value as "de" | "zh")}
                    className="w-full rounded-md border border-input bg-background p-2 text-xs"
                  >
                    <option value="de">Tiếng Đức</option>
                    <option value="zh">Tiếng Trung</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Khung thi</label>
                  <Input
                    value={formFramework}
                    onChange={(e) => setFormFramework(e.target.value)}
                    placeholder="goethe, telc, hsk..."
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Trình độ</label>
                  <Input
                    value={formLevel}
                    onChange={(e) => setFormLevel(e.target.value)}
                    placeholder="A1, B1, HSK 1..."
                    className="text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Thời gian (phút)</label>
                  <Input
                    type="number"
                    value={formDuration}
                    onChange={(e) => setFormDuration(Number(e.target.value))}
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Điểm đạt</label>
                  <Input
                    type="number"
                    value={formPassing}
                    onChange={(e) => setFormPassing(Number(e.target.value))}
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Tổng điểm</label>
                  <Input
                    type="number"
                    value={formTotal}
                    onChange={(e) => setFormTotal(Number(e.target.value))}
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
                  Tạo đề thi
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* EDIT EXAM MODAL */}
      {editingExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <Card className="w-full max-w-lg border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-base text-slate-900">Chỉnh Sửa Đề Thi Thử</h3>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Tên đề thi</label>
                <Input
                  required
                  value={editingExam.title}
                  onChange={(e) => setEditingExam({ ...editingExam, title: e.target.value })}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Mô tả đề thi</label>
                <textarea
                  rows={2}
                  value={editingExam.descriptionVi || ""}
                  onChange={(e) => setEditingExam({ ...editingExam, descriptionVi: e.target.value })}
                  className="w-full rounded-md border border-input p-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Thời gian (phút)</label>
                  <Input
                    type="number"
                    value={editingExam.durationMinutes}
                    onChange={(e) => setEditingExam({ ...editingExam, durationMinutes: Number(e.target.value) })}
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Điểm đạt</label>
                  <Input
                    type="number"
                    value={editingExam.passingScore}
                    onChange={(e) => setEditingExam({ ...editingExam, passingScore: Number(e.target.value) })}
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Tổng điểm</label>
                  <Input
                    type="number"
                    value={editingExam.totalScore}
                    onChange={(e) => setEditingExam({ ...editingExam, totalScore: Number(e.target.value) })}
                    className="text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="exam_published"
                  checked={editingExam.isPublished}
                  onChange={(e) => setEditingExam({ ...editingExam, isPublished: e.target.checked })}
                  className="rounded border-slate-300"
                />
                <label htmlFor="exam_published" className="text-xs font-semibold text-slate-700">
                  Xuất bản đề thi cho học viên làm bài
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingExam(null)}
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
