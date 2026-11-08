"use client";

import { useEffect, useState, useRef } from "react";
import { repository } from "@/lib/db/repository";
import { VocabularyItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Layers, Plus, Search, Upload, Download, CheckCircle2, Trash2, Edit2, AlertCircle } from "lucide-react";

export default function AdminVocabularyPage() {
  const [items, setItems] = useState<VocabularyItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<VocabularyItem | null>(null);
  const [importNotice, setImportNotice] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [formWord, setFormWord] = useState("");
  const [formTranslation, setFormTranslation] = useState("");
  const [formLang, setFormLang] = useState<"de" | "zh">("de");
  const [formLevel, setFormLevel] = useState("A1");
  const [formArticle, setFormArticle] = useState<"der" | "die" | "das" | "">("der");
  const [formPlural, setFormPlural] = useState("");
  const [formPinyin, setFormPinyin] = useState("");
  const [formTrad, setFormTrad] = useState("");

  useEffect(() => {
    async function load() {
      const data = await repository.getVocabulary();
      setItems(data);
    }
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formWord || !formTranslation) return;

    const newItem: VocabularyItem = {
      id: `voc_${Date.now()}`,
      languageCode: formLang,
      levelCode: formLevel,
      word: formWord,
      translationVi: formTranslation,
      partOfSpeech: "noun",
      topic: "Đời sống",
      deArticle: formLang === "de" && formArticle ? formArticle : undefined,
      dePlural: formLang === "de" ? formPlural : undefined,
      zhSimplified: formLang === "zh" ? formWord : undefined,
      zhTraditional: formLang === "zh" ? formTrad || formWord : undefined,
      zhPinyin: formLang === "zh" ? formPinyin : undefined,
    };

    await repository.addVocabularyItem(newItem);
    setItems([newItem, ...items]);
    setShowAddModal(false);
    setFormWord("");
    setFormTranslation("");
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const updated = await repository.updateVocabularyItem(editingItem.id, editingItem);
    if (updated) {
      setItems(items.map((i) => (i.id === updated.id ? updated : i)));
      setEditingItem(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa mục từ vựng này?")) {
      await repository.deleteVocabularyItem(id);
      setItems(items.filter((i) => i.id !== id));
    }
  };

  // Real CSV File Import Parser
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result as string;
      if (!text) return;

      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length <= 1) {
        setImportNotice("Tệp CSV không có dữ liệu hợp lệ.");
        return;
      }

      const newItems: VocabularyItem[] = [];
      // Skip header line (Language,Level,Word,Translation,Article,Plural,Pinyin)
      for (let i = 1; i < lines.length; i++) {
        const row = lines[i];
        // Parse CSV line taking quotes into account
        const regex = /(?:^|,)(?:"([^"]*(?:""[^"]*)*)"|([^",]*))/g;
        const matches: string[] = [];
        let match;
        while ((match = regex.exec(row)) !== null) {
          let val = match[1] !== undefined ? match[1].replace(/""/g, '"') : match[2];
          matches.push(val.trim());
          if (regex.lastIndex === row.length) break;
        }

        if (matches.length >= 4) {
          const lang = matches[0].toLowerCase() === "zh" ? "zh" : "de";
          const level = matches[1] || (lang === "de" ? "A1" : "HSK 1");
          const word = matches[2];
          const translationVi = matches[3];
          const article = (matches[4] as "der" | "die" | "das") || undefined;
          const plural = matches[5] || undefined;
          const pinyin = matches[6] || undefined;

          if (word && translationVi) {
            const item: VocabularyItem = {
              id: `voc_import_${Date.now()}_${i}`,
              languageCode: lang,
              levelCode: level,
              word,
              translationVi,
              partOfSpeech: "noun",
              topic: "Nhập CSV",
              deArticle: lang === "de" ? article : undefined,
              dePlural: lang === "de" ? plural : undefined,
              zhSimplified: lang === "zh" ? word : undefined,
              zhTraditional: lang === "zh" ? word : undefined,
              zhPinyin: lang === "zh" ? pinyin : undefined,
            };
            await repository.addVocabularyItem(item);
            newItems.push(item);
          }
        }
      }

      setItems((prev) => [...newItems, ...prev]);
      setImportNotice(`Đã nhập thành công ${newItems.length} mục từ vựng mới từ file CSV!`);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setTimeout(() => setImportNotice(""), 5000);
    };

    reader.readAsText(file);
  };

  const handleExportCSV = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      ["Language,Level,Word,Translation,Article,Plural,Pinyin", ...items.map((i) =>
        `${i.languageCode},${i.levelCode},"${i.word}","${i.translationVi}",${i.deArticle || ""},"${i.dePlural || ""}","${i.zhPinyin || ""}"`
      )].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "chmany_vocabulary.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filtered = items.filter((i) =>
    i.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.translationVi.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Quản Lý Kho Từ Vựng & Thuật Toán SRS
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Biên tập từ vựng, giống ngữ pháp Đức der/die/das, Hán tự Giản/Phồn, nhập xuất CSV trực tiếp vào database.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="file"
            accept=".csv"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            className="gap-1.5 text-xs font-semibold text-slate-700"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Nhập CSV</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            className="gap-1.5 text-xs font-semibold text-slate-700"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Xuất CSV</span>
          </Button>

          <Button
            onClick={() => setShowAddModal(true)}
            size="sm"
            className="gap-2 text-xs font-semibold bg-purple-700 hover:bg-purple-800 text-white"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm từ vựng</span>
          </Button>
        </div>
      </div>

      {importNotice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{importNotice}</span>
        </div>
      )}

      {/* Lexicon List Table */}
      <Card className="border-slate-200 shadow-2xs">
        <CardHeader className="p-4 px-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <CardTitle className="text-sm font-bold text-slate-900">
            Tổng cộng: {filtered.length} từ vựng
          </CardTitle>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <Input
              placeholder="Tìm theo từ hoặc nghĩa..."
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
                  <th className="p-3.5 px-6 font-semibold">Từ / Ký tự</th>
                  <th className="p-3.5 font-semibold">Ý nghĩa tiếng Việt</th>
                  <th className="p-3.5 font-semibold">Ngôn ngữ</th>
                  <th className="p-3.5 font-semibold">Trình độ</th>
                  <th className="p-3.5 font-semibold">Thông tin mở rộng</th>
                  <th className="p-3.5 px-6 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50">
                    <td className="p-3.5 px-6 font-bold text-slate-900">
                      <div className="flex items-center gap-1.5">
                        {item.deArticle && (
                          <Badge className="text-[10px] py-0 px-1.5 uppercase" variant="outline">
                            {item.deArticle}
                          </Badge>
                        )}
                        <span>{item.word}</span>
                      </div>
                    </td>
                    <td className="p-3.5 font-medium text-primary">{item.translationVi}</td>
                    <td className="p-3.5">
                      <Badge variant={item.languageCode === "de" ? "german" : "chinese"} className="text-[10px]">
                        {item.languageCode === "de" ? "Tiếng Đức" : "Tiếng Trung"}
                      </Badge>
                    </td>
                    <td className="p-3.5 font-medium text-slate-600">{item.levelCode}</td>
                    <td className="p-3.5 text-slate-500 font-mono text-[11px]">
                      {item.languageCode === "de" ? item.dePlural || "-" : item.zhPinyin || "-"}
                    </td>
                    <td className="p-3.5 px-6 text-right space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingItem(item)}
                        className="h-7 text-xs text-purple-700 hover:bg-purple-50"
                      >
                        Sửa
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(item.id)}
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

      {/* ADD VOCABULARY MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <Card className="w-full max-w-lg border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-base text-slate-900">Thêm Từ Vựng Mới</h3>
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
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Trình độ</label>
                  <Input
                    value={formLevel}
                    onChange={(e) => setFormLevel(e.target.value)}
                    className="text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Từ / Chữ Hán</label>
                <Input
                  required
                  placeholder={formLang === "de" ? "Tisch, Buch, Frau..." : "你好, 苹果..."}
                  value={formWord}
                  onChange={(e) => setFormWord(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Nghĩa tiếng Việt</label>
                <Input
                  required
                  placeholder="cái bàn, cuốn sách, quả táo..."
                  value={formTranslation}
                  onChange={(e) => setFormTranslation(e.target.value)}
                  className="text-xs"
                />
              </div>

              {formLang === "de" ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Quán từ giống</label>
                    <select
                      value={formArticle}
                      onChange={(e) => setFormArticle(e.target.value as any)}
                      className="w-full rounded-md border border-input bg-background p-2 text-xs"
                    >
                      <option value="der">der (Đực - Maskulin)</option>
                      <option value="die">die (Cái - Feminin)</option>
                      <option value="das">das (Trung - Neutral)</option>
                      <option value="">Không có quán từ</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Dạng số nhiều</label>
                    <Input
                      placeholder="die Tische, die Bücher..."
                      value={formPlural}
                      onChange={(e) => setFormPlural(e.target.value)}
                      className="text-xs"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Pinyin kèm thanh điệu</label>
                    <Input
                      placeholder="nǐ hǎo, píngguǒ..."
                      value={formPinyin}
                      onChange={(e) => setFormPinyin(e.target.value)}
                      className="text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Chữ Phồn thể (nếu có)</label>
                    <Input
                      placeholder="蘋果, 謝謝..."
                      value={formTrad}
                      onChange={(e) => setFormTrad(e.target.value)}
                      className="text-xs"
                    />
                  </div>
                </div>
              )}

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
                  Thêm từ vựng
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* EDIT VOCABULARY MODAL */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <Card className="w-full max-w-lg border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-base text-slate-900">Chỉnh Sửa Từ Vựng</h3>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Từ / Ký tự</label>
                  <Input
                    required
                    value={editingItem.word}
                    onChange={(e) => setEditingItem({ ...editingItem, word: e.target.value })}
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Cấp độ</label>
                  <Input
                    value={editingItem.levelCode}
                    onChange={(e) => setEditingItem({ ...editingItem, levelCode: e.target.value })}
                    className="text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Nghĩa tiếng Việt</label>
                <Input
                  required
                  value={editingItem.translationVi}
                  onChange={(e) => setEditingItem({ ...editingItem, translationVi: e.target.value })}
                  className="text-xs"
                />
              </div>

              {editingItem.languageCode === "de" ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Quán từ giống</label>
                    <select
                      value={editingItem.deArticle || ""}
                      onChange={(e) => setEditingItem({ ...editingItem, deArticle: e.target.value as any })}
                      className="w-full rounded-md border border-input bg-background p-2 text-xs"
                    >
                      <option value="der">der</option>
                      <option value="die">die</option>
                      <option value="das">das</option>
                      <option value="">-</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Dạng số nhiều</label>
                    <Input
                      value={editingItem.dePlural || ""}
                      onChange={(e) => setEditingItem({ ...editingItem, dePlural: e.target.value })}
                      className="text-xs"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Pinyin</label>
                    <Input
                      value={editingItem.zhPinyin || ""}
                      onChange={(e) => setEditingItem({ ...editingItem, zhPinyin: e.target.value })}
                      className="text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Phồn thể</label>
                    <Input
                      value={editingItem.zhTraditional || ""}
                      onChange={(e) => setEditingItem({ ...editingItem, zhTraditional: e.target.value })}
                      className="text-xs"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingItem(null)}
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
