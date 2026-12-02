"use client";

import { useEffect, useState } from "react";
import { browserAdminClient } from "@/lib/db/browser-admin-client";
import { QuestionBankItem, QuestionType, QuestionSkill } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Search, Eye, Trash2 } from "lucide-react";

export default function AdminExercisesPage() {
  const [questions, setQuestions] = useState<QuestionBankItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingQ, setEditingQ] = useState<QuestionBankItem | null>(null);
  const [previewQ, setPreviewQ] = useState<QuestionBankItem | null>(null);
  const [selectedLang, setSelectedLang] = useState<string>("all");
  const [selectedSkill, setSelectedSkill] = useState<string>("all");

  const [formPrompt, setFormPrompt] = useState("");
  const [formType, setFormType] = useState<QuestionType>("single_choice");
  const [formSkill, setFormSkill] = useState<QuestionSkill>("grammar");
  const [formLang, setFormLang] = useState<"de" | "zh">("de");
  const [formLevel, setFormLevel] = useState("A1");
  const [formOptions, setFormOptions] = useState("Đáp án A, Đáp án B, Đáp án C, Đáp án D");
  const [formCorrect, setFormCorrect] = useState("Đáp án A");
  const [formExpl, setFormExpl] = useState("");

  useEffect(() => {
    async function load() {
      const { questions: data } = await browserAdminClient.getQuestions();
      setQuestions(data);
    }
    void load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formPrompt) return;

    const optionsArray = formOptions.split(",").map((s) => s.trim()).filter(Boolean);

    const newQ: QuestionBankItem = {
      id: `q_${Date.now()}`,
      languageCode: formLang,
      levelCode: formLevel,
      skill: formSkill,
      questionType: formType,
      difficulty: "medium",
      promptVi: formPrompt,
      options: optionsArray.length > 0 ? optionsArray : undefined,
      correctAnswer: formCorrect,
      explanationVi: formExpl,
      defaultPoints: 1.0,
      isPublished: true,
    };

    await browserAdminClient.addQuestion(newQ);
    setQuestions([newQ, ...questions]);
    setShowAddModal(false);
    setFormPrompt("");
    setFormExpl("");
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQ) return;

    const { question: updated } = await browserAdminClient.updateQuestion(editingQ.id, editingQ);
    if (updated) {
      setQuestions(questions.map((q) => (q.id === updated.id ? updated : q)));
      setEditingQ(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa câu hỏi này khỏi ngân hàng câu hỏi?")) {
      await browserAdminClient.deleteResource("question", id);
      setQuestions(questions.filter((q) => q.id !== id));
    }
  };

  const filtered = questions.filter((q) => {
    if (selectedLang !== "all" && q.languageCode !== selectedLang) return false;
    if (selectedSkill !== "all" && q.skill !== selectedSkill) return false;
    if (searchTerm) {
      return (
        q.promptVi.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.questionType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.levelCode.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Ngân Hàng Câu Hỏi & Bài Tập (15 Dạng)
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Kho câu hỏi tái sử dụng linh hoạt giữa các bài học, bài luyện tập và đề thi thử quốc tế.
          </p>
        </div>

        <Button
          onClick={() => setShowAddModal(true)}
          className="gap-2 text-xs font-semibold bg-purple-700 hover:bg-purple-800 text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm câu hỏi mới</span>
        </Button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap gap-2">
        <select
          value={selectedLang}
          onChange={(e) => setSelectedLang(e.target.value)}
          className="rounded-lg border border-input bg-background px-3 py-1.5 text-xs text-slate-700 font-medium"
        >
          <option value="all">Tất cả ngôn ngữ</option>
          <option value="de">Tiếng Đức (CEFR)</option>
          <option value="zh">Tiếng Trung (HSK/TOCFL)</option>
        </select>

        <select
          value={selectedSkill}
          onChange={(e) => setSelectedSkill(e.target.value)}
          className="rounded-lg border border-input bg-background px-3 py-1.5 text-xs text-slate-700 font-medium"
        >
          <option value="all">Tất cả kỹ năng</option>
          <option value="listening">Nghe hiểu (Listening)</option>
          <option value="reading">Đọc hiểu (Reading)</option>
          <option value="writing">Viết (Writing)</option>
          <option value="speaking">Nói (Speaking)</option>
          <option value="grammar">Ngữ pháp (Grammar)</option>
          <option value="vocabulary">Từ vựng (Vocabulary)</option>
        </select>
      </div>

      {/* Questions Table */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="p-4 px-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <CardTitle className="text-sm font-bold text-slate-900">
            Tổng cộng: {filtered.length} câu hỏi
          </CardTitle>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <Input
              placeholder="Tìm theo nội dung..."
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
                  <th className="p-3.5 px-6 font-semibold">Nội dung câu hỏi</th>
                  <th className="p-3.5 font-semibold">Dạng bài</th>
                  <th className="p-3.5 font-semibold">Kỹ năng</th>
                  <th className="p-3.5 font-semibold">Ngôn ngữ</th>
                  <th className="p-3.5 font-semibold">Cấp độ</th>
                  <th className="p-3.5 px-6 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50/50">
                    <td className="p-3.5 px-6 font-bold text-slate-900 max-w-sm truncate">
                      {q.promptVi}
                    </td>
                    <td className="p-3.5 font-mono text-[11px] text-slate-600">
                      {q.questionType}
                    </td>
                    <td className="p-3.5 capitalize font-medium text-slate-700">
                      {q.skill}
                    </td>
                    <td className="p-3.5">
                      <Badge variant={q.languageCode === "de" ? "german" : "chinese"} className="text-[10px]">
                        {q.languageCode === "de" ? "Tiếng Đức" : "Tiếng Trung"}
                      </Badge>
                    </td>
                    <td className="p-3.5 font-medium text-slate-600">{q.levelCode}</td>
                    <td className="p-3.5 px-6 text-right space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setPreviewQ(q)}
                        className="h-7 text-xs text-purple-700 hover:bg-purple-50 gap-1"
                      >
                        <Eye className="h-3 w-3" />
                        <span>Xem</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingQ(q)}
                        className="h-7 text-xs text-slate-700 hover:bg-slate-100"
                      >
                        Sửa
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(q.id)}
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

      {/* QUESTION PREVIEW MODAL */}
      {previewQ && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <Card className="w-full max-w-md border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-purple-700 uppercase">Xem trước câu hỏi</span>
              <Badge variant="outline" className="text-[10px]">{previewQ.levelCode}</Badge>
            </div>

            <h4 className="font-bold text-sm text-slate-900">{previewQ.promptVi}</h4>

            {previewQ.options && (
              <div className="space-y-1.5 text-xs">
                <span className="font-semibold text-slate-400 block">Các lựa chọn:</span>
                {Array.isArray(previewQ.options) ? (
                  previewQ.options.map((opt: string, i: number) => (
                    <div
                      key={i}
                      className={`p-2.5 rounded-lg border text-xs ${
                        opt === previewQ.correctAnswer
                          ? "border-emerald-500 bg-emerald-50 font-bold text-emerald-800"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      {opt} {opt === previewQ.correctAnswer && "✓ (Đáp án đúng)"}
                    </div>
                  ))
                ) : (
                  <pre className="p-2 bg-slate-50 text-[11px] rounded">{JSON.stringify(previewQ.options, null, 2)}</pre>
                )}
              </div>
            )}

            {previewQ.explanationVi && (
              <div className="rounded-lg bg-indigo-50/60 p-3 text-xs text-slate-700 border border-indigo-100">
                <span className="font-bold text-primary block mb-0.5">Lời giải thích:</span>
                <p>{previewQ.explanationVi}</p>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <Button size="sm" variant="outline" onClick={() => setPreviewQ(null)} className="text-xs">
                Đóng
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* ADD QUESTION MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <Card className="w-full max-w-lg border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-base text-slate-900">Thêm Câu Hỏi Mới</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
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
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Cấp độ</label>
                  <Input
                    value={formLevel}
                    onChange={(e) => setFormLevel(e.target.value)}
                    className="text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Kỹ năng</label>
                  <select
                    value={formSkill}
                    onChange={(e) => setFormSkill(e.target.value as any)}
                    className="w-full rounded-md border border-input bg-background p-2 text-xs"
                  >
                    <option value="grammar">Ngữ pháp (Grammar)</option>
                    <option value="vocabulary">Từ vựng (Vocabulary)</option>
                    <option value="reading">Đọc hiểu (Reading)</option>
                    <option value="listening">Nghe hiểu (Listening)</option>
                    <option value="writing">Viết (Writing)</option>
                    <option value="speaking">Nói (Speaking)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Dạng câu hỏi</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as any)}
                    className="w-full rounded-md border border-input bg-background p-2 text-xs"
                  >
                    <option value="single_choice">Trắc nghiệm đơn (Single choice)</option>
                    <option value="multiple_choice">Nhiều đáp án (Multiple choice)</option>
                    <option value="fill_in_blank">Điền vào chỗ trống</option>
                    <option value="true_false">Đúng / Sai (Richtig/Falsch)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Nội dung câu hỏi</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Nhập nội dung câu hỏi hoặc chỗ trống cần điền..."
                  value={formPrompt}
                  onChange={(e) => setFormPrompt(e.target.value)}
                  className="w-full rounded-md border border-input p-2 text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Các lựa chọn (phân cách bằng dấu phẩy)</label>
                <Input
                  value={formOptions}
                  onChange={(e) => setFormOptions(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Đáp án đúng</label>
                <Input
                  required
                  value={formCorrect}
                  onChange={(e) => setFormCorrect(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Giải thích chi tiết</label>
                <textarea
                  rows={2}
                  placeholder="Giải thích vì sao đáp án này đúng..."
                  value={formExpl}
                  onChange={(e) => setFormExpl(e.target.value)}
                  className="w-full rounded-md border border-input p-2 text-xs"
                />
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
                  Thêm câu hỏi
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* EDIT QUESTION MODAL */}
      {editingQ && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <Card className="w-full max-w-lg border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-base text-slate-900">Chỉnh Sửa Câu Hỏi</h3>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Nội dung câu hỏi</label>
                <textarea
                  rows={2}
                  required
                  value={editingQ.promptVi}
                  onChange={(e) => setEditingQ({ ...editingQ, promptVi: e.target.value })}
                  className="w-full rounded-md border border-input p-2 text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Đáp án đúng</label>
                <Input
                  required
                  value={String(editingQ.correctAnswer || "")}
                  onChange={(e) => setEditingQ({ ...editingQ, correctAnswer: e.target.value })}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Giải thích chi tiết</label>
                <textarea
                  rows={2}
                  value={editingQ.explanationVi || ""}
                  onChange={(e) => setEditingQ({ ...editingQ, explanationVi: e.target.value })}
                  className="w-full rounded-md border border-input p-2 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingQ(null)}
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
