"use client";

import { useEffect, useState } from "react";
import { browserAdminClient } from "@/lib/db/browser-admin-client";
import { GrammarTopic } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Search, Trash2 } from "lucide-react";

export default function AdminGrammarPage() {
  const [topics, setTopics] = useState<GrammarTopic[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTopic, setEditingTopic] = useState<GrammarTopic | null>(null);

  const [formTitle, setFormTitle] = useState("");
  const [formSummary, setFormSummary] = useState("");
  const [formRule, setFormRule] = useState("");
  const [formLang, setFormLang] = useState<"de" | "zh">("de");
  const [formLevel, setFormLevel] = useState("A1");

  useEffect(() => {
    async function load() {
      const { topics: data } = await browserAdminClient.getGrammarTopics();
      setTopics(data);
    }
    void load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle || !formRule) return;

    const newTopic: GrammarTopic = {
      id: `gram_${Date.now()}`,
      languageCode: formLang,
      levelCode: formLevel,
      titleVi: formTitle,
      summaryVi: formSummary,
      ruleExplanationVi: formRule,
      examples: [
        {
          source: formLang === "de" ? "Ich lerne Deutsch." : "我学习中文。",
          translationVi: formLang === "de" ? "Tôi học tiếng Đức." : "Tôi học tiếng Trung.",
        },
      ],
      orderIndex: topics.length + 1,
    };

    await browserAdminClient.addGrammarTopic(newTopic);
    setTopics([...topics, newTopic]);
    setShowAddModal(false);
    setFormTitle("");
    setFormRule("");
    setFormSummary("");
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTopic) return;

    const { topic: updated } = await browserAdminClient.updateGrammarTopic(editingTopic.id, editingTopic);
    if (updated) {
      setTopics(topics.map((t) => (t.id === updated.id ? updated : t)));
      setEditingTopic(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa chuyên đề ngữ pháp này?")) {
      await browserAdminClient.deleteResource("grammar", id);
      setTopics(topics.filter((t) => t.id !== id));
    }
  };

  const filtered = topics.filter((t) =>
    t.titleVi.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Quản Lý Chuyên Đề Ngữ Pháp
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Biên tập hệ thống quy tắc ngữ pháp, ví dụ đối chiếu và các trường hợp ngoại lệ.
          </p>
        </div>

        <Button
          onClick={() => setShowAddModal(true)}
          className="gap-2 text-xs font-semibold bg-purple-700 hover:bg-purple-800 text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm chuyên đề mới</span>
        </Button>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="p-4 px-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <CardTitle className="text-sm font-bold text-slate-900">
            Danh sách chuyên đề ({filtered.length})
          </CardTitle>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <Input
              placeholder="Tìm theo tiêu đề..."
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
                  <th className="p-3.5 px-6 font-semibold">Tên chuyên đề</th>
                  <th className="p-3.5 font-semibold">Tóm tắt</th>
                  <th className="p-3.5 font-semibold">Ngôn ngữ</th>
                  <th className="p-3.5 font-semibold">Cấp độ</th>
                  <th className="p-3.5 px-6 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/50">
                    <td className="p-3.5 px-6 font-bold text-slate-900">{t.titleVi}</td>
                    <td className="p-3.5 text-slate-600 max-w-xs truncate">{t.summaryVi}</td>
                    <td className="p-3.5">
                      <Badge variant={t.languageCode === "de" ? "german" : "chinese"} className="text-[10px]">
                        {t.languageCode === "de" ? "Tiếng Đức" : "Tiếng Trung"}
                      </Badge>
                    </td>
                    <td className="p-3.5 font-medium text-slate-600">{t.levelCode}</td>
                    <td className="p-3.5 px-6 text-right space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingTopic(t)}
                        className="h-7 text-xs text-purple-700 hover:bg-purple-50"
                      >
                        Sửa
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(t.id)}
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

      {/* CREATE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <Card className="w-full max-w-lg border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-base text-slate-900">Thêm Chuyên Đề Ngữ Pháp</h3>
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

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Tên chuyên đề</label>
                <Input
                  required
                  placeholder="Ví dụ: Cách Akkusativ trong tiếng Đức..."
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Tóm tắt ngắn</label>
                <Input
                  placeholder="Tóm tắt nội dung chính trong 1 dòng..."
                  value={formSummary}
                  onChange={(e) => setFormSummary(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Giải thích quy tắc</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Giải thích chi tiết công thức, bản chất..."
                  value={formRule}
                  onChange={(e) => setFormRule(e.target.value)}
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
                  Lưu chuyên đề
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* EDIT MODAL */}
      {editingTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <Card className="w-full max-w-lg border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-base text-slate-900">Chỉnh Sửa Chuyên Đề Ngữ Pháp</h3>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Tên chuyên đề</label>
                <Input
                  required
                  value={editingTopic.titleVi}
                  onChange={(e) => setEditingTopic({ ...editingTopic, titleVi: e.target.value })}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Tóm tắt ngắn</label>
                <Input
                  value={editingTopic.summaryVi || ""}
                  onChange={(e) => setEditingTopic({ ...editingTopic, summaryVi: e.target.value })}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Giải thích quy tắc</label>
                <textarea
                  rows={5}
                  required
                  value={editingTopic.ruleExplanationVi}
                  onChange={(e) => setEditingTopic({ ...editingTopic, ruleExplanationVi: e.target.value })}
                  className="w-full rounded-md border border-input p-2 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingTopic(null)}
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
