"use client";

import { useEffect, useState, useRef } from "react";
import { repository } from "@/lib/db/repository";
import { VocabularyItem, LanguageCode, ContentEditorialStatus } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Layers,
  Plus,
  Search,
  Upload,
  Download,
  CheckCircle2,
  Trash2,
  Edit2,
  AlertCircle,
  AlertTriangle,
  FileCode,
  ShieldAlert,
  Copy,
  Filter,
} from "lucide-react";
import { ContentImportEngine, ImportReport } from "@/services/content/content-import-engine";
import { ContentQualityValidator } from "@/services/content/content-quality-validator";

export default function AdminVocabularyPage() {
  const [items, setItems] = useState<VocabularyItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLang, setSelectedLang] = useState<"all" | "de" | "zh">("all");
  const [selectedFramework, setSelectedFramework] = useState<string>("all");
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [selectedTopic, setSelectedTopic] = useState<string>("all");

  // Modals & Panels
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<VocabularyItem | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importReport, setImportReport] = useState<ImportReport | null>(null);
  const [importRawText, setImportRawText] = useState("");
  const [allowOverwrite, setAllowOverwrite] = useState(false);
  const [duplicateItems, setDuplicateItems] = useState<{ key: string; items: VocabularyItem[] }[]>([]);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [formWord, setFormWord] = useState("");
  const [formTranslation, setFormTranslation] = useState("");
  const [formLang, setFormLang] = useState<LanguageCode>("de");
  const [formLevel, setFormLevel] = useState("A1");
  const [formFramework, setFormFramework] = useState("cefr");
  const [formArticle, setFormArticle] = useState<"der" | "die" | "das" | "">("der");
  const [formPlural, setFormPlural] = useState("");
  const [formPinyin, setFormPinyin] = useState("");
  const [formTrad, setFormTrad] = useState("");
  const [formTopic, setFormTopic] = useState("Giao tiếp");
  const [formExample, setFormExample] = useState("");
  const [formExampleVi, setFormExampleVi] = useState("");

  const loadData = async () => {
    const data = await repository.getVocabulary();
    setItems(data);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Duplicate detection across current items
  const handleDetectDuplicates = () => {
    const map = new Map<string, VocabularyItem[]>();
    for (const item of items) {
      const key = `${item.languageCode}_${item.levelCode}_${item.word.trim().toLowerCase()}`;
      const group = map.get(key) || [];
      group.push(item);
      map.set(key, group);
    }

    const duplicates: { key: string; items: VocabularyItem[] }[] = [];
    map.forEach((group, key) => {
      if (group.length > 1) {
        duplicates.push({ key, items: group });
      }
    });

    setDuplicateItems(duplicates);
    setShowDuplicateModal(true);
  };

  // Create single item
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formWord || !formTranslation) return;

    const newItem: VocabularyItem = {
      id: `voc_${Date.now()}`,
      languageCode: formLang,
      frameworkId: formLang === "de" ? "cefr" : formFramework,
      levelCode: formLevel,
      word: formWord.trim(),
      translationVi: formTranslation.trim(),
      partOfSpeech: "noun",
      topic: formTopic.trim() || "Chung",
      deArticle: formLang === "de" && formArticle ? formArticle : undefined,
      dePlural: formLang === "de" ? formPlural.trim() : undefined,
      zhSimplified: formLang === "zh" ? formWord.trim() : undefined,
      zhTraditional: formLang === "zh" ? formTrad.trim() || formWord.trim() : undefined,
      zhPinyin: formLang === "zh" ? formPinyin.trim() : undefined,
      exampleSentence: formExample.trim() || undefined,
      exampleTranslationVi: formExampleVi.trim() || undefined,
      sourceOrigin: "original_chmany",
      editorialStatus: "pending_review",
    };

    const validation = ContentQualityValidator.validateVocabulary(newItem);
    if (!validation.canImport) {
      alert(`Không thể lưu từ vựng:\n${validation.issues.map((i) => `• ${i.messageVi}`).join("\n")}`);
      return;
    }

    await repository.addVocabularyItem(newItem);
    setNotice(`Đã thêm từ vựng mới '${newItem.word}' (trạng thái: pending_review).`);
    setShowAddModal(false);
    setFormWord("");
    setFormTranslation("");
    setFormExample("");
    setFormExampleVi("");
    await loadData();
  };

  // Update item
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const validation = ContentQualityValidator.validateVocabulary(editingItem);
    if (!validation.canImport) {
      alert(`Không thể lưu cập nhật:\n${validation.issues.map((i) => `• ${i.messageVi}`).join("\n")}`);
      return;
    }

    await repository.updateVocabularyItem(editingItem.id, editingItem);
    setNotice(`Đã cập nhật từ vựng '${editingItem.word}'.`);
    setEditingItem(null);
    await loadData();
  };

  // Delete item
  const handleDelete = async (id: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa mục từ vựng này?")) {
      await repository.deleteVocabularyItem(id);
      setNotice("Đã xóa mục từ vựng khỏi hệ thống.");
      await loadData();
    }
  };

  // Preview Import (CSV or JSON)
  const handlePreviewImport = () => {
    if (!importRawText.trim()) return;

    let incoming: any[] = [];
    const trimmed = importRawText.trim();
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        incoming = Array.isArray(parsed) ? parsed : parsed.vocabulary || [];
      } catch (e: any) {
        alert("Định dạng JSON không hợp lệ: " + e.message);
        return;
      }
    } else {
      incoming = ContentImportEngine.parseVocabularyCsv(trimmed);
    }

    const report = ContentImportEngine.previewVocabularyImport(incoming, items as any, {
      allowOverwrite,
      dryRun: true,
      defaultStatus: "pending_review",
    });

    setImportReport(report);
  };

  // Confirm Import Execution
  const handleExecuteImport = async () => {
    if (!importReport) return;

    let appliedCount = 0;
    for (const record of importReport.records) {
      if (record.action === "new") {
        await repository.addVocabularyItem(record.item as VocabularyItem);
        appliedCount++;
      } else if (record.action === "updated" && allowOverwrite) {
        await repository.updateVocabularyItem((record.item as any).id, record.item as any);
        appliedCount++;
      }
    }

    setNotice(`Đã nhập thành công ${appliedCount} bản ghi học liệu mới vào hệ thống!`);
    setShowImportModal(false);
    setImportReport(null);
    setImportRawText("");
    await loadData();
  };

  // File Upload directly to import preview
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (text) {
        setImportRawText(text);
        setShowImportModal(true);
      }
    };
    reader.readAsText(file);
  };

  // Export CSV
  const handleExportCSV = () => {
    const header = "Language,Framework,Level,Word,TranslationVi,Article,Plural,Pinyin,Traditional,Example,ExampleVi,Status";
    const rows = items.map((i) =>
      [
        i.languageCode,
        i.frameworkId || "",
        i.levelCode,
        `"${(i.word || "").replace(/"/g, '""')}"`,
        `"${(i.translationVi || "").replace(/"/g, '""')}"`,
        i.deArticle || "",
        `"${(i.dePlural || "").replace(/"/g, '""')}"`,
        `"${(i.zhPinyin || "").replace(/"/g, '""')}"`,
        `"${(i.zhTraditional || "").replace(/"/g, '""')}"`,
        `"${(i.exampleSentence || "").replace(/"/g, '""')}"`,
        `"${(i.exampleTranslationVi || "").replace(/"/g, '""')}"`,
        i.editorialStatus || "pending_review",
      ].join(",")
    );

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [header, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `chmany_vocabulary_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export JSON
  const handleExportJSON = () => {
    const jsonStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(items, null, 2));
    const link = document.createElement("a");
    link.setAttribute("href", jsonStr);
    link.setAttribute("download", `chmany_vocabulary_${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const topics = Array.from(new Set(items.map((i) => i.topic).filter(Boolean)));

  const filtered = items.filter((i) => {
    if (selectedLang !== "all" && i.languageCode !== selectedLang) return false;
    if (selectedFramework !== "all" && i.frameworkId !== selectedFramework) return false;
    if (selectedLevel !== "all" && i.levelCode !== selectedLevel) return false;
    if (selectedTopic !== "all" && i.topic !== selectedTopic) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchesWord = i.word.toLowerCase().includes(q);
      const matchesVi = i.translationVi.toLowerCase().includes(q);
      const matchesPinyin = i.zhPinyin?.toLowerCase().includes(q) || false;
      return matchesWord || matchesVi || matchesPinyin;
    }
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Quản Lý Kho Từ Vựng & Chuẩn Hóa Học Liệu (CMS)
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Kho từ vựng tập trung cho Bài học, Flashcards, SRS (SM-2) và GameZone. Hỗ trợ import/export, kiểm tra trùng lặp và xác thực chất lượng tự động.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="file"
            accept=".csv,.json"
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden"
          />

          <Button
            variant="outline"
            size="sm"
            onClick={handleDetectDuplicates}
            className="gap-1.5 text-xs font-semibold text-slate-700 border-slate-300"
          >
            <Copy className="h-3.5 w-3.5 text-amber-600" />
            <span>Phát hiện trùng ({duplicateItems.length})</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowImportModal(true)}
            className="gap-1.5 text-xs font-semibold text-slate-700 border-slate-300"
          >
            <Upload className="h-3.5 w-3.5 text-primary" />
            <span>Nhập Học Liệu</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            className="gap-1.5 text-xs font-semibold text-slate-700 border-slate-300"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Xuất CSV</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportJSON}
            className="gap-1.5 text-xs font-semibold text-slate-700 border-slate-300"
          >
            <FileCode className="h-3.5 w-3.5" />
            <span>Xuất JSON</span>
          </Button>

          <Button
            onClick={() => setShowAddModal(true)}
            size="sm"
            className="gap-1.5 text-xs font-semibold bg-primary hover:bg-primary/90 text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Thêm từ vựng</span>
          </Button>
        </div>
      </div>

      {notice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{notice}</span>
          </div>
          <button onClick={() => setNotice(null)} className="text-slate-400 hover:text-slate-600 text-xs">
            ✕
          </button>
        </div>
      )}

      {/* FILTER CONTROLS */}
      <div className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1 mr-1">
              <Filter className="h-3 w-3" /> Lọc:
            </span>

            {/* Language filter */}
            <select
              value={selectedLang}
              onChange={(e) => {
                setSelectedLang(e.target.value as any);
                setSelectedFramework("all");
                setSelectedLevel("all");
              }}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs"
            >
              <option value="all">Tất cả ngôn ngữ</option>
              <option value="de">🇩🇪 Tiếng Đức</option>
              <option value="zh">🇨🇳 Tiếng Trung</option>
            </select>

            {/* Framework filter */}
            <select
              value={selectedFramework}
              onChange={(e) => setSelectedFramework(e.target.value)}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs"
            >
              <option value="all">Tất cả khung chuẩn</option>
              {selectedLang !== "zh" && <option value="cefr">CEFR</option>}
              {selectedLang !== "de" && (
                <>
                  <option value="hsk_3_0">HSK 3.0</option>
                  <option value="hsk_legacy">HSK Legacy</option>
                  <option value="tocfl">TOCFL</option>
                </>
              )}
            </select>

            {/* Topic filter */}
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs"
            >
              <option value="all">Tất cả chủ đề ({topics.length})</option>
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <Input
              placeholder="Tìm theo từ, Pinyin hoặc nghĩa..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 text-xs h-8"
            />
          </div>
        </div>
      </div>

      {/* VOCABULARY TABLE */}
      <Card className="border-slate-200 shadow-2xs">
        <CardHeader className="p-4 px-6 border-b border-slate-100 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-bold text-slate-900">
            Danh sách từ vựng ({filtered.length} / {items.length})
          </CardTitle>
          <span className="text-[11px] text-slate-500">Dữ liệu dùng chung cho Flashcards & GameZone</span>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="p-3.5 px-6 font-semibold">Từ / Ký tự</th>
                  <th className="p-3.5 font-semibold">Ý nghĩa tiếng Việt</th>
                  <th className="p-3.5 font-semibold">Ngôn ngữ · Khung</th>
                  <th className="p-3.5 font-semibold">Cấp độ</th>
                  <th className="p-3.5 font-semibold">Phát âm / Biến thể</th>
                  <th className="p-3.5 font-semibold">Trạng thái duyệt</th>
                  <th className="p-3.5 px-6 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50">
                    <td className="p-3.5 px-6 font-bold text-slate-900">
                      <div className="flex items-center gap-1.5">
                        {item.deArticle && (
                          <Badge
                            className={`text-[10px] py-0 px-1.5 uppercase font-bold ${
                              item.deArticle === "der"
                                ? "bg-blue-100 text-blue-800 border-blue-200"
                                : item.deArticle === "die"
                                ? "bg-rose-100 text-rose-800 border-rose-200"
                                : "bg-emerald-100 text-emerald-800 border-emerald-200"
                            }`}
                          >
                            {item.deArticle}
                          </Badge>
                        )}
                        <span>{item.word}</span>
                      </div>
                    </td>
                    <td className="p-3.5 font-medium text-primary">{item.translationVi}</td>
                    <td className="p-3.5">
                      <Badge variant={item.languageCode === "de" ? "german" : "chinese"} className="text-[10px]">
                        {item.languageCode === "de" ? "Tiếng Đức" : item.frameworkId?.toUpperCase() || "Tiếng Trung"}
                      </Badge>
                    </td>
                    <td className="p-3.5 font-medium text-slate-600">{item.levelCode}</td>
                    <td className="p-3.5 text-slate-500 font-mono text-[11px]">
                      {item.languageCode === "de"
                        ? item.dePlural ? `Pl: ${item.dePlural}` : "-"
                        : item.zhPinyin || "-"}
                      {item.zhTraditional && item.zhTraditional !== item.word && (
                        <span className="block text-[10px] text-slate-400 font-sans">
                          Phồn: {item.zhTraditional}
                        </span>
                      )}
                    </td>
                    <td className="p-3.5">
                      <Badge
                        variant="outline"
                        className={`text-[10px] ${
                          item.editorialStatus === "approved" || item.editorialStatus === "published"
                            ? "border-emerald-300 text-emerald-800 bg-emerald-50/50"
                            : "border-amber-300 text-amber-800 bg-amber-50/50"
                        }`}
                      >
                        {item.editorialStatus || "needs_human_review"}
                      </Badge>
                    </td>
                    <td className="p-3.5 px-6 text-right space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingItem(item)}
                        className="h-7 text-xs text-primary hover:bg-primary/10"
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

      {/* IMPORT MODAL WITH PREVIEW & VALIDATION */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <Card className="w-full max-w-3xl border-slate-200 bg-white p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900">Nhập Học Liệu Mới (Import Engine)</h3>
                <p className="text-xs text-slate-500">
                  Hỗ trợ định dạng CSV hoặc JSON. Kiểm tra trùng lặp và tính toàn vẹn trước khi nạp vào hệ thống.
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowImportModal(false);
                  setImportReport(null);
                }}
              >
                ✕
              </Button>
            </div>

            {!importReport ? (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Dán nội dung CSV hoặc JSON học liệu vào đây:
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setImportRawText(
                          `Language,Level,Word,TranslationVi,Article,Plural,Pinyin,Traditional,Example,ExampleVi\nde,A1,Wasser,nước,das,-,,,Ich trinke Wasser,Tôi uống nước\nzh,1,朋友,bạn bè,,,,péngyou,朋友,他是我的好朋友,Anh ấy là bạn tốt của tôi`
                        )
                      }
                      className="text-[11px] text-primary hover:underline"
                    >
                      Nạp mẫu thử nghiệm
                    </button>
                  </div>
                  <textarea
                    rows={8}
                    value={importRawText}
                    onChange={(e) => setImportRawText(e.target.value)}
                    placeholder="Language,Level,Word,TranslationVi,Article,Plural,Pinyin..."
                    className="w-full font-mono text-xs rounded-md border border-input p-3"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="allow_overwrite"
                    checked={allowOverwrite}
                    onChange={(e) => setAllowOverwrite(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <label htmlFor="allow_overwrite" className="text-xs font-semibold text-slate-700">
                    Cho phép cập nhật đè lên các bản ghi từ vựng đã tồn tại (allowOverwrite)
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowImportModal(false)}
                    className="text-xs"
                  >
                    Hủy
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handlePreviewImport}
                    disabled={!importRawText.trim()}
                    className="text-xs font-semibold bg-primary text-white hover:bg-primary/90"
                  >
                    Kiểm tra & Xem trước báo cáo
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* PREVIEW REPORT SUMMARY */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider">
                      Báo Cáo Kiểm Tra Học Liệu (Import Report)
                    </h4>
                    <span className="text-[11px] text-slate-500 font-mono">
                      {new Date(importReport.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-700">{importReport.summaryMessageVi}</p>
                  <div className="grid grid-cols-5 gap-2 pt-2 text-center text-xs">
                    <div className="p-2 bg-emerald-100/70 text-emerald-800 rounded-lg">
                      <div className="font-black text-base">{importReport.newCount}</div>
                      <div className="text-[10px]">Mới</div>
                    </div>
                    <div className="p-2 bg-blue-100/70 text-blue-800 rounded-lg">
                      <div className="font-black text-base">{importReport.updatedCount}</div>
                      <div className="text-[10px]">Cập nhật</div>
                    </div>
                    <div className="p-2 bg-slate-200 text-slate-700 rounded-lg">
                      <div className="font-black text-base">{importReport.unchangedCount}</div>
                      <div className="text-[10px]">Không đổi</div>
                    </div>
                    <div className="p-2 bg-amber-100/70 text-amber-800 rounded-lg">
                      <div className="font-black text-base">{importReport.duplicateCount}</div>
                      <div className="text-[10px]">Trùng lặp</div>
                    </div>
                    <div className="p-2 bg-rose-100/70 text-rose-800 rounded-lg">
                      <div className="font-black text-base">{importReport.rejectedCount}</div>
                      <div className="text-[10px]">Từ chối</div>
                    </div>
                  </div>
                </div>

                {/* Granular records table */}
                <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100 text-xs">
                  {importReport.records.map((r, idx) => (
                    <div key={idx} className="p-2.5 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{(r.item as any).word}</span>
                          <span className="text-slate-500">→ {(r.item as any).translationVi}</span>
                          <Badge
                            className={`text-[9px] ${
                              r.action === "new"
                                ? "bg-emerald-100 text-emerald-800"
                                : r.action === "updated"
                                ? "bg-blue-100 text-blue-800"
                                : r.action === "unchanged"
                                ? "bg-slate-100 text-slate-700"
                                : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {r.action}
                          </Badge>
                        </div>
                        {r.rejectionReason && (
                          <p className="text-[11px] text-rose-600 font-medium">Lý do: {r.rejectionReason}</p>
                        )}
                        {r.warnings.length > 0 && (
                          <p className="text-[11px] text-amber-600 font-medium">Cảnh báo: {r.warnings.join("; ")}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setImportReport(null)}
                    className="text-xs"
                  >
                    Quay lại chỉnh sửa tệp
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    onClick={handleExecuteImport}
                    disabled={!importReport.canSafelyApply && importReport.newCount === 0 && importReport.updatedCount === 0}
                    className="text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white"
                  >
                    Xác nhận nạp học liệu ({importReport.newCount + (allowOverwrite ? importReport.updatedCount : 0)} bản ghi)
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* EDIT MODAL */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <Card className="w-full max-w-lg border-slate-200 bg-white p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-base text-slate-900">Chỉnh Sửa Mục Từ Vựng & Bản Quyền</h3>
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
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Nghĩa tiếng Việt</label>
                  <Input
                    required
                    value={editingItem.translationVi}
                    onChange={(e) => setEditingItem({ ...editingItem, translationVi: e.target.value })}
                    className="text-xs"
                  />
                </div>
              </div>

              {editingItem.languageCode === "de" ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Mạo từ (Article)</label>
                    <select
                      value={editingItem.deArticle || ""}
                      onChange={(e) => setEditingItem({ ...editingItem, deArticle: e.target.value as any })}
                      className="w-full rounded-md border border-input bg-background p-2 text-xs"
                    >
                      <option value="">Không có / Động từ</option>
                      <option value="der">der (Giống đực)</option>
                      <option value="die">die (Giống cái)</option>
                      <option value="das">das (Giống trung)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Dạng số nhiều</label>
                    <Input
                      value={editingItem.dePlural || ""}
                      onChange={(e) => setEditingItem({ ...editingItem, dePlural: e.target.value })}
                      placeholder="Ví dụ: Äpfel, Bücher..."
                      className="text-xs"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Pinyin có dấu</label>
                    <Input
                      value={editingItem.zhPinyin || ""}
                      onChange={(e) => setEditingItem({ ...editingItem, zhPinyin: e.target.value })}
                      placeholder="nǐ hǎo..."
                      className="text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Chữ Phồn thể</label>
                    <Input
                      value={editingItem.zhTraditional || ""}
                      onChange={(e) => setEditingItem({ ...editingItem, zhTraditional: e.target.value })}
                      placeholder="你好..."
                      className="text-xs"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Câu ví dụ</label>
                <Input
                  value={editingItem.exampleSentence || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, exampleSentence: e.target.value })}
                  placeholder="Ví dụ câu áp dụng..."
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Bản dịch câu ví dụ</label>
                <Input
                  value={editingItem.exampleTranslationVi || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, exampleTranslationVi: e.target.value })}
                  placeholder="Dịch nghĩa tiếng Việt câu ví dụ..."
                  className="text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Trạng thái kiểm duyệt</label>
                  <select
                    value={editingItem.editorialStatus || "pending_review"}
                    onChange={(e) => setEditingItem({ ...editingItem, editorialStatus: e.target.value as any })}
                    className="w-full rounded-md border border-input bg-background p-2 text-xs"
                  >
                    <option value="draft">Bản nháp (draft)</option>
                    <option value="pending_review">Chờ duyệt (pending_review)</option>
                    <option value="approved">Đã duyệt (approved)</option>
                    <option value="published">Xuất bản (published)</option>
                    <option value="rejected">Từ chối (rejected)</option>
                    <option value="archived">Lưu trữ (archived)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Nguồn gốc nội dung</label>
                  <select
                    value={editingItem.sourceOrigin || "original_chmany"}
                    onChange={(e) => setEditingItem({ ...editingItem, sourceOrigin: e.target.value as any })}
                    className="w-full rounded-md border border-input bg-background p-2 text-xs"
                  >
                    <option value="original_chmany">ChMany Tác Quyền Gốc</option>
                    <option value="official_syllabus_mapping">Đối Chiếu Đề Cương Chuẩn</option>
                    <option value="reference_mapping_pending_review">Ánh xạ nguồn cần đối soát</option>
                    <option value="licensed">Giấy Phép Mở / Được Cấp Phép</option>
                    <option value="unknown">Chưa Xác Minh</option>
                  </select>
                </div>
              </div>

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
                  className="text-xs font-semibold bg-primary hover:bg-primary/90 text-white"
                >
                  Lưu thay đổi
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* CREATE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <Card className="w-full max-w-lg border-slate-200 bg-white p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-base text-slate-900">Thêm Mục Từ Vựng Mới</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Ngôn ngữ</label>
                  <select
                    value={formLang}
                    onChange={(e) => {
                      const l = e.target.value as LanguageCode;
                      setFormLang(l);
                      if (l === "de") {
                        setFormFramework("cefr");
                        setFormLevel("A1");
                      } else {
                        setFormFramework("hsk_3_0");
                        setFormLevel("1");
                      }
                    }}
                    className="w-full rounded-md border border-input bg-background p-2 text-xs"
                  >
                    <option value="de">Tiếng Đức (DE)</option>
                    <option value="zh">Tiếng Trung (ZH)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Khung / Cấp độ</label>
                  <Input
                    value={formLevel}
                    onChange={(e) => setFormLevel(e.target.value)}
                    placeholder="A1, A2, 1, 2..."
                    className="text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Từ / Ký tự</label>
                  <Input
                    required
                    value={formWord}
                    onChange={(e) => setFormWord(e.target.value)}
                    placeholder={formLang === "de" ? "Apfel..." : "苹果..."}
                    className="text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Nghĩa tiếng Việt</label>
                  <Input
                    required
                    value={formTranslation}
                    onChange={(e) => setFormTranslation(e.target.value)}
                    placeholder="quả táo..."
                    className="text-xs"
                  />
                </div>
              </div>

              {formLang === "de" ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Mạo từ (Article)</label>
                    <select
                      value={formArticle}
                      onChange={(e) => setFormArticle(e.target.value as any)}
                      className="w-full rounded-md border border-input bg-background p-2 text-xs"
                    >
                      <option value="der">der (Giống đực)</option>
                      <option value="die">die (Giống cái)</option>
                      <option value="das">das (Giống trung)</option>
                      <option value="">Không áp dụng</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Dạng số nhiều</label>
                    <Input
                      value={formPlural}
                      onChange={(e) => setFormPlural(e.target.value)}
                      placeholder="Ví dụ: Äpfel"
                      className="text-xs"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Pinyin có dấu</label>
                    <Input
                      value={formPinyin}
                      onChange={(e) => setFormPinyin(e.target.value)}
                      placeholder="píngguǒ..."
                      className="text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">Chữ Phồn thể</label>
                    <Input
                      value={formTrad}
                      onChange={(e) => setFormTrad(e.target.value)}
                      placeholder="蘋果..."
                      className="text-xs"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Câu ví dụ</label>
                <Input
                  value={formExample}
                  onChange={(e) => setFormExample(e.target.value)}
                  placeholder="Ví dụ câu áp dụng..."
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Bản dịch câu ví dụ</label>
                <Input
                  value={formExampleVi}
                  onChange={(e) => setFormExampleVi(e.target.value)}
                  placeholder="Dịch tiếng Việt..."
                  className="text-xs"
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
                  className="text-xs font-semibold bg-primary hover:bg-primary/90 text-white"
                >
                  Tạo từ vựng
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* DUPLICATE DETECTOR MODAL */}
      {showDuplicateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
          <Card className="w-full max-w-2xl border-slate-200 bg-white p-6 shadow-xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <span>Kết Quả Kiểm Tra Trùng Lặp Từ Vựng</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Phát hiện {duplicateItems.length} nhóm từ vựng có cùng Ngôn ngữ, Cấp độ và Mặt chữ trong kho dữ liệu.
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setShowDuplicateModal(false)}>
                ✕
              </Button>
            </div>

            {duplicateItems.length === 0 ? (
              <div className="p-8 text-center bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800">
                Tuyệt vời! Không phát hiện bản ghi từ vựng nào bị trùng lặp trong hệ thống.
              </div>
            ) : (
              <div className="space-y-3">
                {duplicateItems.map((group, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                    <div className="font-bold text-slate-800">
                      Khóa trùng: <code className="bg-slate-200 px-1 py-0.5 rounded">{group.key}</code>
                    </div>
                    <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white">
                      {group.items.map((it) => (
                        <div key={it.id} className="p-2 flex items-center justify-between">
                          <div>
                            <span className="font-bold text-slate-900">{it.word}</span>
                            <span className="text-slate-500 ml-2">→ {it.translationVi}</span>
                            <span className="text-[10px] text-slate-400 font-mono ml-2">ID: {it.id}</span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(it.id)}
                            className="h-6 text-xs text-rose-600 hover:bg-rose-50"
                          >
                            Xóa bản ghi này
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <Button size="sm" onClick={() => setShowDuplicateModal(false)} className="text-xs">
                Đóng
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
