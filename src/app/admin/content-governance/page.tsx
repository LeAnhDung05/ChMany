"use client";

import { useCallback, useEffect, useState } from "react";
import type {
  CmsGovernanceAuditSummary,
  CmsRevisionRecord,
  CmsValidationReport,
} from "@/lib/cms/cms-governance-service";
import type { LanguageCode } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  History,
  RotateCcw,
  FileCheck2,
  RefreshCw,
  Database,
  Layers,
} from "lucide-react";

type CreatableType = "vocabulary" | "course" | "lesson" | "grammar" | "question" | "exam";

interface GovernanceResponse {
  audit: CmsGovernanceAuditSummary;
  revisions: CmsRevisionRecord[];
  persistedToDb: boolean;
  persistenceMode: string;
}

export default function AdminContentGovernancePage() {
  const [data, setData] = useState<GovernanceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Pre-publish Creator / Validator form state
  const [entityType, setEntityType] = useState<CreatableType>("vocabulary");
  const [languageCode, setLanguageCode] = useState<LanguageCode>("de");
  const [levelCode, setLevelCode] = useState("B1");
  const [titleOrWord, setTitleOrWord] = useState("");
  const [secondaryField, setSecondaryField] = useState("");
  const [extraField, setExtraField] = useState("");
  const [sourceOrigin, setSourceOrigin] = useState("chmany_editorial_v4");
  const [changeSummaryVi, setChangeSummaryVi] = useState("Cập nhật học liệu mới qua CMS Governance");
  const [validationReport, setValidationReport] = useState<CmsValidationReport | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadGovernance = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/cms/governance", { cache: "no-store" });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error || "Không thể tải dữ liệu quản trị nội dung CMS.");
      }
      const json = (await res.json()) as GovernanceResponse;
      setData(json);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Lỗi tải dữ liệu CMS.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadGovernance();
  }, [loadGovernance]);

  const buildPayload = (): Record<string, unknown> => {
    const frameworkId = languageCode === "de" ? "cefr" : "hsk_3_0";
    if (entityType === "vocabulary") {
      return {
        languageCode,
        levelCode,
        frameworkId,
        word: titleOrWord,
        translationVi: secondaryField,
        zhPinyin: languageCode === "zh" ? extraField : undefined,
        deArticle: languageCode === "de" ? extraField || undefined : undefined,
        partOfSpeech: languageCode === "de" && extraField ? "noun" : "phrase",
        sourceOrigin,
      };
    }
    if (entityType === "course") {
      return {
        languageCode,
        levelId: `${languageCode}_${levelCode.toLowerCase()}`,
        levelCode,
        frameworkId,
        titleVi: titleOrWord,
        descriptionVi: secondaryField || "Khóa học biên soạn chuẩn hóa qua CMS.",
        orderIndex: 10,
        sourceOrigin,
      };
    }
    if (entityType === "lesson") {
      return {
        languageCode,
        levelCode,
        frameworkId,
        unitId: extraField || (languageCode === "de" ? "unit_de_a1_1" : "unit_zh_hsk1_1"),
        titleVi: titleOrWord,
        estimatedMinutes: 20,
        orderIndex: 10,
        sourceOrigin,
      };
    }
    if (entityType === "grammar") {
      return {
        languageCode,
        levelCode,
        frameworkId,
        titleVi: titleOrWord,
        summaryVi: secondaryField,
        ruleExplanationVi: extraField || secondaryField,
        examples: [],
        orderIndex: 20,
        sourceOrigin,
      };
    }
    if (entityType === "question") {
      return {
        languageCode,
        levelCode,
        frameworkId,
        skill: "reading",
        questionType: "single_choice",
        difficulty: "medium",
        promptVi: titleOrWord,
        options: [secondaryField || "Đáp án A", "Đáp án B"],
        correctAnswer: secondaryField,
        explanationVi: extraField,
        defaultPoints: 10,
        sourceOrigin,
      };
    }
    return {
      languageCode,
      examFramework: languageCode === "de" ? "goethe" : "hsk_3_0",
      levelCode,
      examCode: extraField || `${languageCode.toUpperCase()}-CMS-${Date.now().toString().slice(-4)}`,
      title: titleOrWord,
      descriptionVi: secondaryField || "Đề thi biên soạn qua CMS Governance.",
      durationMinutes: 60,
      passingScore: 60,
      totalScore: 100,
      sourceOrigin,
    };
  };

  const handleDryRunValidate = async () => {
    setSubmitting(true);
    setStatusMessage(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/cms/governance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "validate_item",
          entityType,
          payload: buildPayload(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Kiểm tra thất bại.");
      setValidationReport(json.report as CmsValidationReport);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Lỗi kiểm duyệt.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveWithStatus = async (editorialStatus: "draft" | "published") => {
    setSubmitting(true);
    setStatusMessage(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/cms/governance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_and_version",
          entityType,
          payload: buildPayload(),
          editorialStatus,
          changeSummaryVi: changeSummaryVi || "Lưu từ CMS Governance",
          sourceOrigin,
        }),
      });
      const json = await res.json();
      if (json.report) {
        setValidationReport(json.report as CmsValidationReport);
      }
      if (!res.ok) {
        throw new Error(json.error || "Không thể lưu nội dung.");
      }
      setStatusMessage(
        editorialStatus === "published"
          ? `Đã kiểm duyệt & xuất bản thành công (phiên bản v${json.revision?.versionLabel ?? "1.0.0"}).`
          : `Đã lưu bản nháp thành công (phiên bản v${json.revision?.versionLabel ?? "1.0.0"}).`
      );
      setTitleOrWord("");
      setSecondaryField("");
      setExtraField("");
      await loadGovernance();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Lỗi lưu nội dung CMS.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestoreRevision = async (revisionId: string) => {
    setSubmitting(true);
    setStatusMessage(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/cms/governance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "restore_revision",
          revisionId,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Không thể khôi phục phiên bản.");
      setStatusMessage(
        `Đã khôi phục nội dung và tạo phiên bản mới v${json.revision?.versionLabel ?? ""}.`
      );
      await loadGovernance();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Lỗi khôi phục phiên bản.");
    } finally {
      setSubmitting(false);
    }
  };

  const secondaryLabel =
    entityType === "vocabulary"
      ? "Nghĩa tiếng Việt (bắt buộc)"
      : entityType === "question"
        ? "Đáp án đúng (correctAnswer)"
        : "Mô tả ngắn / Tóm tắt tiếng Việt";

  const extraLabel =
    entityType === "vocabulary"
      ? languageCode === "zh"
        ? "Pinyin có thanh điệu (bắt buộc với tiếng Trung)"
        : "Quán từ tiếng Đức (der / die / das — nếu là danh từ)"
      : entityType === "lesson"
        ? "Mã chương / chủ đề (unitId)"
        : entityType === "exam"
          ? "Mã đề chuẩn (examCode, ví dụ DE-GB1-2026-03)"
          : "Giải thích chi tiết / Ghi chú sư phạm";

  return (
    <div className="space-y-6 pb-10" data-testid="admin-content-governance-page">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Quản trị Nội dung, Phiên bản & Chống trùng lặp (CMS)
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Kiểm tra học liệu Đức (CEFR/Goethe) &amp; Trung (HSK/TOCFL) trước khi xuất bản, lưu nháp,
            quản lý nguồn nội dung và khôi phục lịch sử phiên bản.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs gap-1.5 bg-white">
            <Database className="h-3.5 w-3.5 text-primary" />
            <span>
              {data?.persistenceMode === "supabase_catalog"
                ? "Đồng bộ Supabase DB"
                : "Chế độ Local / Staging"}
            </span>
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadGovernance()}
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            Quét lại kho dữ liệu
          </Button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {statusMessage && (
        <div
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 flex items-center gap-2"
          data-testid="cms-governance-status"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* 1. Readiness KPIs & Inventory Table */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-slate-200">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500">Điểm chuẩn hóa dữ liệu</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-0.5">
                {data ? `${data.audit.readinessScore}/100` : "…"}
              </div>
            </div>
            <ShieldCheck className="h-8 w-8 text-emerald-600" />
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500">Cảnh báo trùng lặp</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-0.5">
                {data ? data.audit.duplicateSummary.totalDuplicates : "…"}
              </div>
            </div>
            <Layers className="h-8 w-8 text-amber-500" />
          </CardContent>
        </Card>

        <Card className="border-slate-200">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500">Vi phạm tách biệt Đức / Trung</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-0.5">
                {data ? data.audit.languageSeparationViolations.length : "…"}
              </div>
            </div>
            <FileCheck2 className="h-8 w-8 text-primary" />
          </CardContent>
        </Card>
      </div>

      {/* Normalized Catalog Inventory */}
      <Card className="border-slate-200" data-testid="cms-inventory-table">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold">
            Kiểm kê Chuẩn hóa Kho Học liệu (Tách biệt Tiếng Đức &amp; Tiếng Trung)
          </CardTitle>
          <CardDescription className="text-xs">
            Theo dõi số lượng bản ghi đã xuất bản và bản nháp theo từng nhóm dữ liệu cốt lõi.
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4 font-semibold">Nhóm dữ liệu</th>
                <th className="py-2 px-3 font-semibold text-right">Tổng</th>
                <th className="py-2 px-3 font-semibold text-right">🇩🇪 Tiếng Đức</th>
                <th className="py-2 px-3 font-semibold text-right">🇨🇳 Tiếng Trung</th>
                <th className="py-2 px-3 font-semibold text-right">Đã xuất bản</th>
                <th className="py-2 pl-3 font-semibold text-right">Nháp / Chờ duyệt</th>
              </tr>
            </thead>
            <tbody>
              {(data?.audit.inventory ?? []).map((row) => (
                <tr key={row.key} className="border-b border-slate-100 hover:bg-slate-50/70">
                  <td className="py-2.5 pr-4 font-medium text-slate-800">{row.labelVi}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-slate-900">{row.total}</td>
                  <td className="py-2.5 px-3 text-right text-slate-700">{row.deCount}</td>
                  <td className="py-2.5 px-3 text-right text-slate-700">{row.zhCount}</td>
                  <td className="py-2.5 px-3 text-right text-emerald-700 font-semibold">
                    {row.publishedCount}
                  </td>
                  <td className="py-2.5 pl-3 text-right text-amber-700">
                    {row.draftOrPendingCount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* 2. Pre-Publish Validation, Creation & Versioning Studio */}
      <Card className="border-slate-200" data-testid="cms-prepublish-studio">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold">
            Biên soạn, Kiểm duyệt &amp; Xuất bản Học liệu (Không cần sửa code)
          </CardTitle>
          <CardDescription className="text-xs">
            Mọi thao tác lưu nháp hoặc xuất bản đều tự động kiểm tra quy tắc Đức–Trung, chống trùng lặp và
            lưu phiên bản để có thể khôi phục bất kỳ lúc nào.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Loại học liệu
              </label>
              <select
                value={entityType}
                onChange={(e) => {
                  setEntityType(e.target.value as CreatableType);
                  setValidationReport(null);
                }}
                className="w-full h-9 rounded-md border border-slate-300 bg-white px-2.5 text-xs"
                data-testid="cms-entity-type-select"
              >
                <option value="vocabulary">Từ vựng (Vocabulary)</option>
                <option value="course">Khóa học (Course)</option>
                <option value="lesson">Bài học (Lesson)</option>
                <option value="grammar">Chuyên đề ngữ pháp (Grammar)</option>
                <option value="question">Câu hỏi &amp; Đáp án (Question)</option>
                <option value="exam">Đề thi thử &amp; Rubric (Exam)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Ngôn ngữ (Tách biệt)
              </label>
              <select
                value={languageCode}
                onChange={(e) => {
                  const lang = e.target.value as LanguageCode;
                  setLanguageCode(lang);
                  setLevelCode(lang === "de" ? "B1" : "HSK 3");
                }}
                className="w-full h-9 rounded-md border border-slate-300 bg-white px-2.5 text-xs"
                data-testid="cms-language-select"
              >
                <option value="de">🇩🇪 Tiếng Đức (CEFR / Goethe)</option>
                <option value="zh">🇨🇳 Tiếng Trung (HSK / TOCFL)</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Cấp độ</label>
              <Input
                value={levelCode}
                onChange={(e) => setLevelCode(e.target.value)}
                placeholder="A1, B2, HSK 3, 7-9..."
                className="h-9 text-xs"
                data-testid="cms-level-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                {entityType === "vocabulary"
                  ? "Từ vựng (hỗ trợ đầy đủ ä, ö, ü, ß và Chữ Hán)"
                  : entityType === "question"
                    ? "Nội dung câu hỏi (promptVi)"
                    : "Tiêu đề học liệu"}
              </label>
              <Input
                value={titleOrWord}
                onChange={(e) => setTitleOrWord(e.target.value)}
                placeholder={
                  entityType === "vocabulary"
                    ? languageCode === "de"
                      ? "Ví dụ: die Nachhaltigkeit"
                      : "Ví dụ: 可持续发展"
                    : "Nhập tiêu đề học liệu..."
                }
                className="h-9 text-xs"
                data-testid="cms-primary-input"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                {secondaryLabel}
              </label>
              <Input
                value={secondaryField}
                onChange={(e) => setSecondaryField(e.target.value)}
                placeholder="Nhập nội dung..."
                className="h-9 text-xs"
                data-testid="cms-secondary-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">{extraLabel}</label>
              <Input
                value={extraField}
                onChange={(e) => setExtraField(e.target.value)}
                className="h-9 text-xs"
                data-testid="cms-extra-input"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Nguồn nội dung (source_origin)
              </label>
              <Input
                value={sourceOrigin}
                onChange={(e) => setSourceOrigin(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Ghi chú phiên bản
              </label>
              <Input
                value={changeSummaryVi}
                onChange={(e) => setChangeSummaryVi(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleDryRunValidate()}
              disabled={submitting}
              data-testid="cms-validate-btn"
            >
              <FileCheck2 className="h-3.5 w-3.5 mr-1.5" />
              Kiểm tra trước khi xuất bản
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => void handleSaveWithStatus("draft")}
              disabled={submitting}
              data-testid="cms-save-draft-btn"
            >
              Lưu nháp (Draft)
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => void handleSaveWithStatus("published")}
              disabled={submitting}
              data-testid="cms-publish-btn"
            >
              Kiểm duyệt &amp; Xuất bản (Published)
            </Button>
          </div>

          {validationReport && (
            <div
              className={`rounded-xl border p-4 text-xs space-y-2 ${
                validationReport.canPublish
                  ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                  : "border-amber-200 bg-amber-50/70 text-amber-900"
              }`}
              data-testid="cms-validation-report"
            >
              <div className="font-bold flex items-center gap-2">
                {validationReport.canPublish ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                )}
                <span>
                  {validationReport.canPublish
                    ? "Đạt chuẩn xuất bản (0 lỗi cấu trúc, 0 trùng lặp)."
                    : `Chưa đạt chuẩn xuất bản: ${validationReport.errors.length} lỗi, ${validationReport.duplicates.length} trùng lặp.`}
                </span>
              </div>
              {validationReport.errors.map((e, idx) => (
                <div key={`err-${idx}`} className="text-rose-700">
                  • [Lỗi - {e.field}] {e.messageVi}
                </div>
              ))}
              {validationReport.duplicates.map((d, idx) => (
                <div key={`dup-${idx}`} className="text-amber-800 font-medium">
                  • [Trùng lặp] {d.messageVi}
                </div>
              ))}
              {validationReport.warnings.map((w, idx) => (
                <div key={`warn-${idx}`} className="text-slate-700">
                  • [Gợi ý - {w.field}] {w.messageVi}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 3. Deduplication & Language Separation Report */}
      <Card className="border-slate-200" data-testid="cms-dedup-audit">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold">
            Báo cáo Chống trùng lặp &amp; Tách biệt Đức – Trung
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          {data && data.audit.languageSeparationViolations.length === 0 && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Tách biệt ngôn ngữ an toàn: 0 vi phạm ranh giới Đức/Trung trên toàn bộ khóa học và đề thi.
              </span>
            </div>
          )}
          {data && data.audit.duplicateSummary.totalDuplicates === 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Chống trùng lặp: 0 mã đề / từ vựng trùng lặp trong kho dữ liệu.</span>
            </div>
          ) : (
            <div className="space-y-2">
              {(data?.audit.languageSeparationViolations ?? []).map((v, i) => (
                <div
                  key={`sep-${i}`}
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800"
                >
                  [{v.entityType}:{v.entityId}] {v.messageVi}
                </div>
              ))}
              {(data?.audit.duplicateSummary.items ?? []).slice(0, 10).map((d, i) => (
                <div
                  key={`dup-row-${i}`}
                  className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-amber-900"
                >
                  [{d.entityType} · {d.languageCode.toUpperCase()}] {d.messageVi}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 4. Version History & One-Click Restore */}
      <Card className="border-slate-200" data-testid="cms-revision-history">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <History className="h-4 w-4 text-primary" />
            <span>Lịch sử Phiên bản Nội dung ({data?.revisions.length ?? 0})</span>
          </CardTitle>
          <CardDescription className="text-xs">
            Mọi bản nháp và bản xuất bản đều được lưu snapshot bất biến để theo dõi nguồn gốc và khôi
            phục khi cần.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {!data || data.revisions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
              Chưa có phiên bản chỉnh sửa nào được ghi nhận trong phiên này. Hãy lưu nháp hoặc xuất bản
              một mục học liệu phía trên để xem lịch sử phiên bản.
            </div>
          ) : (
            data.revisions.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="font-mono text-[10px]">
                      v{rev.versionLabel} (#{rev.versionNumber})
                    </Badge>
                    <Badge variant="secondary" className="text-[10px] uppercase">
                      {rev.entityType} · {rev.languageCode}
                    </Badge>
                    <Badge
                      variant={rev.editorialStatus === "published" ? "success" : "warning"}
                      className="text-[10px]"
                    >
                      {rev.editorialStatus}
                    </Badge>
                    <span className="font-semibold text-slate-900">{rev.entityId}</span>
                  </div>
                  <p className="text-slate-700">{rev.changeSummaryVi}</p>
                  <div className="text-[11px] text-slate-500">
                    Nguồn: {rev.sourceOrigin} · Bởi: {rev.actorEmail || "biên tập viên"} ·{" "}
                    {new Date(rev.createdAt).toLocaleString("vi-VN")}
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void handleRestoreRevision(rev.id)}
                  disabled={submitting}
                  className="shrink-0 text-xs"
                  data-testid={`cms-restore-btn-${rev.versionNumber}`}
                >
                  <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                  Khôi phục
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
