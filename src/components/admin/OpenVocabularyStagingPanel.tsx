"use client";

import { useCallback, useEffect, useState } from "react";
import type { VocabularyStagingItem } from "@/types";
import { enrichmentLabels, flagLabel } from "@/lib/vocabulary/enrichment";
import { reviewLabels } from "@/lib/vocabulary/review-queue";
import { detectChineseTraditionalVariantWarning } from "@/lib/vocabulary/open-staging-governance";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Database,
  ExternalLink,
  Eye,
  Filter,
  Scale,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";

export interface OpenSourceSummaryItem {
  id: string;
  languageCode: "de" | "zh";
  title: string;
  homepage: string;
  licenseName: string;
  licenseCategory: string;
  licenseUrl: string;
  commercialUseAllowed: boolean;
  shareAlikeRequired: boolean;
  attributionText: string;
  levelPolicy: string;
  sha256: string | null;
  downloadedCount: number;
  translatedCount: number;
  verifiedCount: number;
}

interface StagingSummary {
  openTotal: number;
  openZhCount: number;
  openDeCount: number;
  legacyTotal: number;
  reviewedCount: number;
}

interface OpenVocabularyStagingPanelProps {
  onPublished?: () => void;
  onOpenSourcesLoaded?: (sources: OpenSourceSummaryItem[]) => void;
}

const DE_LEVEL_OPTIONS = ["UNASSIGNED", "A1", "A2", "B1", "B2", "C1", "C2"];
const ZH_LEVEL_OPTIONS = ["1", "2", "3", "4", "5", "6", "7-9", "Band A", "Band B", "Band C"];
const POS_OPTIONS = [
  "",
  "noun",
  "verb",
  "adjective",
  "adverb",
  "pronoun",
  "preposition",
  "conjunction",
  "particle",
  "numeral",
  "classifier",
  "other",
];

function LicenseBadge({ item }: { item: VocabularyStagingItem }) {
  if (item.sourceLicenseCategory === "cc_by") {
    return (
      <Badge className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold gap-1">
        <ShieldCheck className="h-3 w-3" />
        <span>CC BY 4.0</span>
      </Badge>
    );
  }
  if (item.shareAlikeRequired || item.sourceLicenseCategory === "cc_by_sa") {
    return (
      <Badge className="bg-amber-50 text-amber-900 border border-amber-300 text-[10px] font-bold gap-1">
        <Scale className="h-3 w-3" />
        <span>CC BY-SA 4.0</span>
      </Badge>
    );
  }
  return (
    <Badge className="bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-semibold">
      {item.licenseName || "Legacy Staging"}
    </Badge>
  );
}

function TranslationStatusBadge({ status }: { status?: VocabularyStagingItem["translationStatus"] }) {
  const s = status || "pending";
  const styles: Record<string, string> = {
    pending: "border-slate-300 text-slate-600 bg-slate-50",
    machine_translated: "border-violet-300 text-violet-800 bg-violet-50",
    human_reviewed: "border-sky-300 text-sky-800 bg-sky-50",
    approved: "border-emerald-300 text-emerald-800 bg-emerald-50",
    rejected: "border-rose-300 text-rose-800 bg-rose-50",
  };
  const labels: Record<string, string> = {
    pending: "Chờ dịch",
    machine_translated: "Dịch máy (cần soát)",
    human_reviewed: "Đã soát",
    approved: "Đã duyệt",
    rejected: "Từ chối",
  };
  return (
    <Badge variant="outline" className={`text-[10px] font-semibold ${styles[s] || styles.pending}`}>
      {labels[s] || s}
    </Badge>
  );
}

export function OpenVocabularySourcesStrip({ sources }: { sources: OpenSourceSummaryItem[] }) {
  if (!sources.length) return null;
  return (
    <div className="space-y-3" data-testid="open-vocab-sources-strip">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-extrabold text-[#1F1D1A] flex items-center gap-2">
          <Scale className="h-4 w-4 text-[#2F665D]" />
          <span>Nguồn Từ Vựng Mở Đã Xác Minh Bản Quyền (Open Vocabulary Pipeline · Migration 032)</span>
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sources.map((src) => (
          <Card
            key={src.id}
            className="border-[#E6E0D6] bg-[#FCFBF8] shadow-2xs rounded-2xl overflow-hidden"
          >
            <CardHeader className="p-4 border-b border-[#E6E0D6]/80 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <Badge variant={src.languageCode === "de" ? "german" : "chinese"} className="text-[10px]">
                  {src.languageCode === "de" ? "🇩🇪 Tiếng Đức · Tần suất" : "🇨🇳 Tiếng Trung · HSK 3.0"}
                </Badge>
                <div className="flex items-center gap-1.5">
                  <Badge
                    className={
                      src.shareAlikeRequired
                        ? "bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold"
                        : "bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-bold"
                    }
                  >
                    {src.licenseName}
                  </Badge>
                  {src.commercialUseAllowed && (
                    <Badge className="bg-[#2F665D]/10 text-[#2F665D] border border-[#2F665D]/20 text-[10px]">
                      Thương mại OK
                    </Badge>
                  )}
                </div>
              </div>
              <CardTitle className="text-sm font-extrabold text-[#1F1D1A]">{src.title}</CardTitle>
              <a
                href={src.homepage}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-[#2F665D] hover:underline font-medium"
              >
                <span>{src.homepage}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </CardHeader>

            <CardContent className="p-4 space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F4F1EA] p-3 text-center">
                <div>
                  <div className="text-base font-black text-[#1F1D1A]">
                    {src.downloadedCount.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-[#6F6A61]">Đã chuẩn hóa</div>
                </div>
                <div>
                  <div className="text-base font-black text-[#6D5CAE]">
                    {src.translatedCount.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-[#6F6A61]">Có nghĩa Việt</div>
                </div>
                <div>
                  <div className="text-base font-black text-[#2F665D]">
                    {src.verifiedCount.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-[#6F6A61]">Đã duyệt/Xuất bản</div>
                </div>
              </div>

              <p className="text-[11px] text-[#6F6A61] leading-relaxed">
                <strong className="text-[#1F1D1A]">Ghi công bắt buộc: </strong>
                {src.attributionText}
              </p>

              {src.shareAlikeRequired ? (
                <div className="rounded-xl border border-amber-300 bg-amber-50/90 p-2.5 text-[11px] text-amber-900 flex items-start gap-2">
                  <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>
                    <strong>Lưu ý ShareAlike (CC BY-SA 4.0):</strong> Tách thành lớp dữ liệu riêng và giữ giấy phép tương thích. Không tự gán CEFR từ thứ hạng tần suất — cần biên tập viên gán A1–C2 thủ công trước khi publish.
                  </span>
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-2.5 text-[11px] text-emerald-900 flex items-start gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>
                    <strong>Ưu tiên khai thác trước:</strong> CC BY 4.0 không có điều khoản ShareAlike, đủ HSK 1–9 + Pinyin + nghĩa tiếng Anh nguồn. Chú ý rà dị thể Phồn thể cổ trước khi xuất bản.
                  </span>
                </div>
              )}

              {src.sha256 && (
                <div className="text-[10px] font-mono text-[#6F6A61] truncate" title={src.sha256}>
                  SHA-256: {src.sha256}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function OpenVocabularyStagingPanel({
  onPublished,
  onOpenSourcesLoaded,
}: OpenVocabularyStagingPanelProps) {
  const [items, setItems] = useState<VocabularyStagingItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const [sourcePool, setSourcePool] = useState<"open_vocabulary" | "legacy_staging" | "all">(
    "open_vocabulary"
  );
  const [lang, setLang] = useState<"all" | "de" | "zh">("all");
  const [license, setLicense] = useState<"all" | "cc_by" | "cc_by_sa">("all");
  const [status, setStatus] = useState("all");
  const [enrichment, setEnrichment] = useState("all");
  const [reviewGroup, setReviewGroup] = useState("all");
  const [translationStatus, setTranslationStatus] = useState("all");
  const [level, setLevel] = useState("all");
  const [search, setSearch] = useState("");

  const [summary, setSummary] = useState<StagingSummary>({
    openTotal: 0,
    openZhCount: 0,
    openDeCount: 0,
    legacyTotal: 0,
    reviewedCount: 0,
  });
  const [openSources, setOpenSources] = useState<OpenSourceSummaryItem[]>([]);

  // Inline editorial review modal state
  const [selectedItem, setSelectedItem] = useState<VocabularyStagingItem | null>(null);
  const [editTranslationVi, setEditTranslationVi] = useState("");
  const [editLevelCode, setEditLevelCode] = useState("");
  const [editPartOfSpeech, setEditPartOfSpeech] = useState("");
  const [editDeArticle, setEditDeArticle] = useState<"der" | "die" | "das" | "">("");
  const [editIpa, setEditIpa] = useState("");
  const [editDePlural, setEditDePlural] = useState("");
  const [editZhTraditional, setEditZhTraditional] = useState("");
  const [editZhPinyin, setEditZhPinyin] = useState("");
  const [editExampleSentence, setEditExampleSentence] = useState("");
  const [editExampleSentenceVi, setEditExampleSentenceVi] = useState("");
  const [editZhExamplePinyin, setEditZhExamplePinyin] = useState("");
  const [editReviewNotes, setEditReviewNotes] = useState("");
  const [ackShareAlike, setAckShareAlike] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const fetchStaging = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        sourcePool,
        page: String(page),
        pageSize: "25",
        lang,
        license,
        status,
        translationStatus,
        reviewGroup,
        enrichment,
        level,
        search,
      });
      const res = await fetch(`/api/admin/vocabulary/staging?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        if (data.summary) setSummary(data.summary);
        if (Array.isArray(data.openSources)) {
          setOpenSources(data.openSources);
          onOpenSourcesLoaded?.(data.openSources);
        }
      }
    } catch (err) {
      console.error("Failed to fetch open vocabulary staging:", err);
    } finally {
      setLoading(false);
    }
  }, [
    sourcePool,
    page,
    lang,
    license,
    status,
    translationStatus,
    reviewGroup,
    enrichment,
    level,
    search,
    onOpenSourcesLoaded,
  ]);

  useEffect(() => {
    void fetchStaging();
  }, [fetchStaging]);

  const openEditor = (item: VocabularyStagingItem) => {
    setSelectedItem(item);
    setEditTranslationVi(item.translationVi || "");
    setEditLevelCode(item.levelCode || "");
    setEditPartOfSpeech(item.partOfSpeech || "");
    setEditDeArticle(item.deArticle || "");
    setEditDePlural(item.dePlural || "");
    setEditIpa(item.pronunciationIpa || "");
    setEditZhTraditional(item.zhTraditional || item.word || "");
    setEditZhPinyin(item.zhPinyin || "");
    setEditExampleSentence(item.exampleSentence || "");
    setEditExampleSentenceVi(item.exampleSentenceVi || "");
    setEditZhExamplePinyin(item.zhExamplePinyin || "");
    setEditReviewNotes(item.reviewNotes || "");
    setAckShareAlike(false);
    setFeedback(null);
  };

  const handleSaveReview = async (
    nextVerification: "needs_review" | "verified" | "rejected",
    nextTranslation: "pending" | "machine_translated" | "human_reviewed" | "approved" | "rejected"
  ) => {
    if (!selectedItem) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/vocabulary/staging", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedItem.id,
          pronunciationIpa: selectedItem.languageCode === "de" ? editIpa : undefined,
          translationVi: editTranslationVi,
          levelCode: editLevelCode,
          partOfSpeech: editPartOfSpeech,
          deArticle: selectedItem.languageCode === "de" ? editDeArticle : undefined,
          dePlural: selectedItem.languageCode === "de" ? editDePlural : undefined,
          zhTraditional: selectedItem.languageCode === "zh" ? editZhTraditional : undefined,
          zhPinyin: selectedItem.languageCode === "zh" ? editZhPinyin : undefined,
          exampleSentence: editExampleSentence,
          exampleSentenceVi: editExampleSentenceVi,
          zhExamplePinyin: selectedItem.languageCode === "zh" ? editZhExamplePinyin : undefined,
          verificationStatus: nextVerification,
          translationStatus: nextTranslation,
          reviewNotes: editReviewNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", text: data.error || "Không thể lưu bản kiểm duyệt." });
      } else {
        setSelectedItem(data.item);
        setFeedback({
          type: "success",
          text:
            nextVerification === "verified"
              ? "Đã lưu kiểm duyệt & đánh dấu Đã thẩm định (Verified)."
              : nextVerification === "rejected"
                ? "Đã đánh dấu Từ chối (Rejected) mục từ này."
                : "Đã lưu thay đổi biên tập.",
        });
        await fetchStaging();
      }
    } catch {
      setFeedback({ type: "error", text: "Lỗi kết nối khi lưu kiểm duyệt." });
    } finally {
      setSaving(false);
    }
  };

  const handlePublishItem = async () => {
    if (!selectedItem) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/vocabulary/staging", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "publish_items",
          items: [
            {
              id: selectedItem.id,
              translationVi: editTranslationVi,
              levelCode: editLevelCode,
              partOfSpeech: editPartOfSpeech,
              deArticle: selectedItem.languageCode === "de" ? editDeArticle : undefined,
              dePlural: selectedItem.languageCode === "de" ? editDePlural : undefined,
              zhTraditional: selectedItem.languageCode === "zh" ? editZhTraditional : undefined,
              zhPinyin: selectedItem.languageCode === "zh" ? editZhPinyin : undefined,
              exampleSentence: editExampleSentence,
              exampleSentenceVi: editExampleSentenceVi,
              zhExamplePinyin:
                selectedItem.languageCode === "zh" ? editZhExamplePinyin : undefined,
              acknowledgeShareAlike: ackShareAlike,
            },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const detailReason = data.skipped?.[0]?.reason;
        setFeedback({
          type: "error",
          text: detailReason || data.error || "Mục từ chưa đủ điều kiện xuất bản.",
        });
      } else {
        setFeedback({
          type: "success",
          text: data.message || "Đã duyệt và xuất bản thành công mục từ này vào kho học chính thức!",
        });
        await fetchStaging();
        onPublished?.();
      }
    } catch {
      setFeedback({ type: "error", text: "Lỗi kết nối khi xuất bản mục từ." });
    } finally {
      setSaving(false);
    }
  };

  const tradWarning =
    selectedItem?.languageCode === "zh"
      ? detectChineseTraditionalVariantWarning(selectedItem.word, editZhTraditional)
      : null;

  return (
    <div className="space-y-5" data-testid="open-vocabulary-staging-panel">
      {/* KPI GOVERNANCE STRIP */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-[#E6E0D6] bg-[#FCFBF8] p-4">
          <div className="text-[11px] font-semibold text-[#6F6A61]">Lô Mở (Open Vocabulary)</div>
          <div className="text-2xl font-black text-[#1F1D1A] mt-0.5">
            {summary.openTotal.toLocaleString()}
          </div>
          <div className="text-[11px] text-[#2F665D] font-semibold mt-1">
            0 tự động xuất bản · chờ biên tập
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
          <div className="text-[11px] font-semibold text-emerald-900">🇨🇳 HearMandarin HSK 3.0</div>
          <div className="text-2xl font-black text-emerald-900 mt-0.5">
            {summary.openZhCount.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold mt-1">
            CC BY 4.0 · Ưu tiên duyệt trước
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4">
          <div className="text-[11px] font-semibold text-amber-900">🇩🇪 Shiberu Frequency</div>
          <div className="text-2xl font-black text-amber-900 mt-0.5">
            {summary.openDeCount.toLocaleString()}
          </div>
          <div className="text-[11px] text-amber-800 font-semibold mt-1">
            CC BY-SA 4.0 · Cần gán CEFR
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6E0D6] bg-[#FCFBF8] p-4">
          <div className="text-[11px] font-semibold text-[#6F6A61]">Đã soát / Legacy cách ly</div>
          <div className="text-2xl font-black text-[#6D5CAE] mt-0.5">
            {summary.reviewedCount.toLocaleString()}{" "}
            <span className="text-xs font-semibold text-[#6F6A61]">
              / {summary.legacyTotal.toLocaleString()} legacy
            </span>
          </div>
          <div className="text-[11px] text-[#6F6A61] mt-1">Dữ liệu cũ giữ nguyên cách ly</div>
        </div>
      </div>

      {/* FILTER WORKBENCH */}
      <div className="rounded-2xl border border-[#E6E0D6] bg-[#FCFBF8] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { id: "open_vocabulary", label: `Lô Mở (${summary.openTotal.toLocaleString()})` },
                { id: "legacy_staging", label: `Kho gốc (${summary.legacyTotal.toLocaleString()})` },
                { id: "all", label: "Tất cả Staging" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                data-testid={`staging-pool-${opt.id}`}
                onClick={() => {
                  setSourcePool(opt.id);
                  setEnrichment("all");
                  setReviewGroup("all");
                  setPage(1);
                }}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                  sourcePool === opt.id
                    ? "bg-[#2F665D] text-white"
                    : "bg-[#F4F1EA] text-[#6F6A61] hover:text-[#1F1D1A]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#6F6A61]" />
            <Input
              data-testid="staging-search-input"
              placeholder="Tìm từ, Pinyin, nghĩa Anh hoặc nghĩa Việt..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-8 text-xs h-8 bg-white border-[#E6E0D6]"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-[#6F6A61] flex items-center gap-1">
            <Filter className="h-3 w-3" /> Lọc chi tiết:
          </span>

          <select
            aria-label="Lọc ngôn ngữ staging"
            value={lang}
            onChange={(e) => {
              setLang(e.target.value as "all" | "de" | "zh");
              setLevel("all");
              setPage(1);
            }}
            className="h-8 rounded-lg border border-[#E6E0D6] bg-white px-2.5 text-xs"
          >
            <option value="all">Tất cả ngôn ngữ</option>
            <option value="zh">🇨🇳 Tiếng Trung (HSK 3.0)</option>
            <option value="de">🇩🇪 Tiếng Đức (CEFR / Tần suất)</option>
          </select>

          {sourcePool === "legacy_staging" && (
            <select aria-label="Lọc bản bổ sung" value={enrichment}
              className="h-9 max-w-full rounded-lg border bg-card px-2 text-xs"
              onChange={e => { setEnrichment(e.target.value); setPage(1); }}>
              <option value="all">Tất cả bản bổ sung</option>
              {Object.entries(enrichmentLabels).map(([value,label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          )}
          {sourcePool === "legacy_staging" && (
            <select aria-label="Lọc kết quả đối soát" value={reviewGroup}
              className="h-9 max-w-full rounded-lg border bg-card px-2 text-xs"
              onChange={e => { setReviewGroup(e.target.value); setPage(1); }}>
              <option value="all">Tất cả kết quả đối soát</option>
              {Object.entries(reviewLabels).map(([value,label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          )}
          <select
            aria-label="Lọc giấy phép staging"
            value={license}
            onChange={(e) => {
              setLicense(e.target.value as "all" | "cc_by" | "cc_by_sa");
              setPage(1);
            }}
            className="h-8 rounded-lg border border-[#E6E0D6] bg-white px-2.5 text-xs"
          >
            <option value="all">Mọi giấy phép</option>
            <option value="cc_by">CC BY 4.0 (Thương mại sạch)</option>
            <option value="cc_by_sa">CC BY-SA 4.0 (ShareAlike)</option>
          </select>

          <select
            aria-label="Lọc trạng thái dịch thuật"
            value={translationStatus}
            onChange={(e) => {
              setTranslationStatus(e.target.value);
              setPage(1);
            }}
            className="h-8 rounded-lg border border-[#E6E0D6] bg-white px-2.5 text-xs"
          >
            <option value="all">Mọi trạng thái dịch</option>
            <option value="pending">Chờ dịch (pending)</option>
            <option value="machine_translated">Dịch máy (cần soát)</option>
            <option value="human_reviewed">Biên tập viên đã soát</option>
            <option value="approved">Đã duyệt (approved)</option>
            <option value="rejected">Từ chối (rejected)</option>
          </select>

          <select
            aria-label="Lọc cấp độ staging"
            value={level}
            onChange={(e) => {
              setLevel(e.target.value);
              setPage(1);
            }}
            className="h-8 rounded-lg border border-[#E6E0D6] bg-white px-2.5 text-xs"
          >
            <option value="all">Tất cả cấp độ</option>
            {lang !== "zh" && (
              <>
                <option value="UNASSIGNED">UNASSIGNED (Chưa gán CEFR)</option>
                <option value="A1">CEFR A1</option>
                <option value="A2">CEFR A2</option>
                <option value="B1">CEFR B1</option>
                <option value="B2">CEFR B2</option>
              </>
            )}
            {lang !== "de" && (
              <>
                <option value="1">HSK 1</option>
                <option value="2">HSK 2</option>
                <option value="3">HSK 3</option>
                <option value="4">HSK 4</option>
                <option value="5">HSK 5</option>
                <option value="6">HSK 6</option>
                <option value="7-9">HSK 7–9</option>
              </>
            )}
          </select>

          <select
            aria-label="Lọc trạng thái kiểm duyệt"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="h-8 rounded-lg border border-[#E6E0D6] bg-white px-2.5 text-xs"
          >
            <option value="all">Mọi trạng thái duyệt</option>
            <option value="needs_review">needs_review</option>
            <option value="verified">verified</option>
            <option value="published">published</option>
            <option value="rejected">rejected</option>
          </select>
        </div>
      </div>

      {/* STAGING TABLE */}
      <Card className="border-[#E6E0D6] bg-[#FCFBF8] shadow-2xs rounded-2xl overflow-hidden">
        <CardHeader className="p-4 px-5 border-b border-[#E6E0D6]/80 flex flex-row items-center justify-between gap-2 flex-wrap">
          <div>
            <CardTitle className="text-sm font-extrabold text-[#1F1D1A]">
              Hàng Chờ Kiểm Duyệt Từ Vựng ({total.toLocaleString()} bản ghi)
            </CardTitle>
            <p className="text-[11px] text-[#6F6A61] mt-0.5">
              Hiển thị {total === 0 ? 0 : (page - 1) * 25 + 1} – {Math.min(page * 25, total)} trong{" "}
              {total.toLocaleString()} mục từ khớp bộ lọc
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-7 text-xs px-2 gap-1"
            >
              <ChevronLeft className="h-3 w-3" />
              <span>Trước</span>
            </Button>
            <span className="text-xs font-semibold text-[#6F6A61] px-1">
              Trang {page} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-7 text-xs px-2 gap-1"
            >
              <span>Sau</span>
              <ChevronRight className="h-3 w-3" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {loading ? (
            <div className="py-16 text-center text-xs text-[#6F6A61]">
              Đang nạp danh sách từ vựng Staging & thông tin bản quyền...
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center text-xs text-[#6F6A61] space-y-2 px-4">
              <p className="font-semibold text-[#1F1D1A]">
                Không tìm thấy bản ghi nào khớp với bộ lọc hiện tại.
              </p>
              {sourcePool === "open_vocabulary" && summary.openTotal === 0 && (
                <p>
                  Hãy chạy <code>pnpm vocab:open:download &amp;&amp; pnpm vocab:open:normalize</code>{" "}
                  hoặc nạp lô SQL Migration 032 lên Supabase.
                </p>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F4F1EA] text-[#4C4840] border-b border-[#E6E0D6]">
                  <tr>
                    <th className="p-3 px-5 font-bold">Từ / Mặt chữ</th>
                    <th className="p-3 font-bold">Pinyin / Tham chiếu gốc</th>
                    <th className="p-3 font-bold">Nghĩa tiếng Việt</th>
                    <th className="p-3 font-bold">Cấp độ · Hạng</th>
                    <th className="p-3 font-bold">Giấy phép</th>
                    <th className="p-3 font-bold">Dịch &amp; Duyệt</th>
                    <th className="p-3 px-5 text-right font-bold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E0D6]/70">
                  {items.map((item) => {
                    const variantWarn =
                      item.languageCode === "zh"
                        ? detectChineseTraditionalVariantWarning(item.word, item.zhTraditional)
                        : null;
                    return (
                      <tr key={item.id} className="hover:bg-[#F4F1EA]/50">
                        <td className="p-3 px-5 font-bold text-[#1F1D1A]">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {item.deArticle && (
                              <Badge className="text-[10px] py-0 px-1.5 uppercase bg-[#2F665D]/10 text-[#2F665D]">
                                {item.deArticle}
                              </Badge>
                            )}
                            <span className="text-sm">{item.word}</span>
                            {item.glossReview && <span className="w-full text-xs font-normal text-primary">{item.glossReview.suggested ? "AI đề xuất sửa nghĩa" : "AI đề xuất giữ nghĩa"}</span>}
                            {item.enrichment ? <span className="w-full text-xs font-normal text-primary">{enrichmentLabels[item.enrichment.stage]}</span> :
                item.reviewSuggestion && <span className="w-full text-xs font-normal text-primary">{reviewLabels[item.reviewSuggestion.group]}</span>}
                            {item.zhTraditional && item.zhTraditional !== item.word && (
                              <span
                                className={`text-[11px] font-normal ${
                                  variantWarn ? "text-amber-700 font-bold" : "text-[#6F6A61]"
                                }`}
                                title={variantWarn?.noteVi}
                              >
                                ({item.zhTraditional})
                              </span>
                            )}
                          </div>
                          {item.partOfSpeech && (
                            <div className="text-[10px] font-normal text-[#6F6A61] mt-0.5">
                              {item.partOfSpeech}
                            </div>
                          )}
                        </td>

                        <td className="p-3 max-w-[220px]">
                          {item.zhPinyin && (
                            <div className="font-mono text-[11px] text-[#2F665D] font-semibold">
                              {item.zhPinyin}
                            </div>
                          )}
                          {item.sourceGlossEn ? (
                            <div className="text-[11px] text-[#6F6A61] line-clamp-2">
                              EN: {item.sourceGlossEn}
                            </div>
                          ) : item.frequencyPerMillion ? (
                            <div className="text-[11px] text-[#6F6A61] font-mono">
                              {item.frequencyPerMillion.toFixed(1)} / triệu từ
                            </div>
                          ) : (
                            <span className="text-[11px] text-[#6F6A61]">—</span>
                          )}
                        </td>

                        <td className="p-3 font-medium text-[#1F1D1A] max-w-[200px]">
                          {item.translationVi ? (
                            <span className="line-clamp-2">{item.translationVi}</span>
                          ) : (
                            <span className="italic text-[#6F6A61] text-[11px]">
                              Chờ biên tập / dịch Việt
                            </span>
                          )}
                        </td>

                        <td className="p-3">
                          <div className="flex flex-col gap-1">
                            <Badge
                              variant={item.languageCode === "de" ? "german" : "chinese"}
                              className="text-[10px] w-fit"
                            >
                              {item.languageCode === "de" ? "DE" : "ZH"} · {item.levelCode}
                            </Badge>
                            {item.frequencyRank && (
                              <span className="text-[10px] font-mono text-[#6F6A61]">
                                Rank #{item.frequencyRank.toLocaleString()}
                              </span>
                            )}
                            {item.zhHskSequence && (
                              <span className="text-[10px] font-mono text-[#6F6A61]">
                                Seq #{item.zhHskSequence}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="p-3">
                          <LicenseBadge item={item} />
                        </td>

                        <td className="p-3">
                          <div className="flex flex-col gap-1 items-start">
                            <TranslationStatusBadge status={item.translationStatus} />
                            <span className="text-[10px] font-semibold text-[#6F6A61]">
                              {item.verificationStatus}
                            </span>
                          </div>
                        </td>

                        <td className="p-3 px-5 text-right">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            data-testid={`review-staging-btn-${item.id}`}
                            onClick={() => openEditor(item)}
                            className="h-7 text-xs gap-1 border-[#2F665D]/30 text-[#2F665D] hover:bg-[#2F665D] hover:text-white"
                          >
                            <Eye className="h-3 w-3" />
                            <span>Soát &amp; Duyệt</span>
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* VERIFIED OPEN SOURCES SUMMARY */}
      <OpenVocabularySourcesStrip sources={openSources} />

      {/* INLINE EDITORIAL REVIEW & PUBLISH MODAL */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          data-testid="staging-review-modal"
        >
          <Card className="w-full max-w-2xl border-[#E6E0D6] bg-[#FCFBF8] shadow-2xl max-h-[88vh] flex flex-col overflow-hidden rounded-3xl">
            <div className="flex items-start justify-between border-b border-[#E6E0D6] px-6 py-4 gap-3 shrink-0 bg-[#FCFBF8]">
              <div>
                <h3 className="font-extrabold text-base text-[#1F1D1A] flex items-center gap-2">
                  <Database className="h-4 w-4 text-[#2F665D]" />
                  <span>Biên Tập &amp; Duyệt Xuất Bản Từ Vựng Staging</span>
                </h3>
                <p className="text-[11px] text-[#6F6A61] font-mono mt-0.5">
                  ID: {selectedItem.id} · Nguồn: {selectedItem.sourceDocId || "staging"}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedItem(null)}>
                ✕
              </Button>
            </div>

            <div className="overflow-y-auto flex-1 px-6 py-4 space-y-4">

            {/* SOURCE HEADER & RIGHTS */}
            <div className="rounded-2xl bg-[#F4F1EA] border border-[#E6E0D6] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="text-xl font-black text-[#1F1D1A] flex items-center gap-2">
                  <span>{selectedItem.word}</span>
                  {selectedItem.zhPinyin && (
                    <span className="text-sm font-mono font-semibold text-[#2F665D]">
                      {selectedItem.zhPinyin}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <LicenseBadge item={selectedItem} />
                  <TranslationStatusBadge status={selectedItem.translationStatus} />
                </div>
              </div>

              {selectedItem.glossReview && (
                <div className="rounded-xl border bg-card p-3 text-sm">
                  <strong>Đối chiếu nghĩa bằng AI</strong>
                  {selectedItem.glossReview.suggested ? <>
                    <p>{selectedItem.glossReview.suggested}</p>
                    <Button type="button" size="sm" variant="outline" onClick={() => setEditTranslationVi(selectedItem.glossReview?.suggested ?? editTranslationVi)}>Dùng nghĩa đề xuất</Button>
                  </> : <p>Đề xuất giữ nghĩa cơ bản. Cần kiểm tra cách dùng trong ví dụ.</p>}
                </div>
              )}
              {selectedItem.enrichment && (
                <div className="space-y-1.5 rounded-xl border bg-muted/40 p-3 text-sm" data-testid="enrichment-detail">
                  <strong>{enrichmentLabels[selectedItem.enrichment.stage]}</strong>
                  {selectedItem.enrichment.catalogId && <p>Đối chiếu kho · {selectedItem.enrichment.catalogId}</p>}
                  {selectedItem.enrichment.proposal && <>
                    <p className="font-medium">{[selectedItem.enrichment.proposal, selectedItem.enrichment.traditional,
                      selectedItem.enrichment.pinyin || selectedItem.enrichment.ipa, selectedItem.enrichment.pos].filter(Boolean).join(" · ")}</p>
                    <p>{selectedItem.enrichment.vi}</p>
                    <p>{selectedItem.enrichment.example}</p>
                    <p className="text-xs text-muted-foreground">{selectedItem.enrichment.examplePinyin}</p>
                    <p>{selectedItem.enrichment.exampleVi}</p>
                    <p className="text-xs">{selectedItem.enrichment.exampleSource?.startsWith("hanzidrill")
                      ? "Ví dụ từ HanziDrill (Yujay, CC BY 4.0), bản dịch cần soát." : selectedItem.enrichment.exampleSource === "catalog"
                        ? "Ví dụ từ mục có sẵn trong kho." : "Ví dụ do AI soạn, cần soát."}</p>
                    {selectedItem.languageCode === "zh" && <p className="text-xs">
                      {selectedItem.enrichment.meaningSource === "cvdict" ? "Nghĩa dựa trên CVDICT của Phong Phan (CC BY-SA 4.0). " : "Nghĩa do AI đề xuất. "}
                      {selectedItem.enrichment.referenceId && "HSK University 2021 · " + selectedItem.enrichment.referenceId}
                    </p>}
                  </>}
                  {selectedItem.enrichment.flags.length > 0 && <p className="text-xs text-muted-foreground">{selectedItem.enrichment.flags.map(flagLabel).join(" · ")}</p>}
                  {selectedItem.enrichment.stage === "draft" && <Button type="button" size="sm" variant="outline" onClick={() => {
                    const d = selectedItem.enrichment;
                    if (!d) return;
                    setEditTranslationVi(d.vi ?? "");
                    setEditExampleSentence(d.example ?? "");
                    setEditExampleSentenceVi(d.exampleVi ?? "");
                    if (d.pinyin) setEditZhPinyin(d.pinyin);
                    if (d.traditional) setEditZhTraditional(d.traditional);
                    if (d.examplePinyin) setEditZhExamplePinyin(d.examplePinyin);
                    if (d.ipa) setEditIpa(d.ipa);
                    if (d.article) setEditDeArticle(d.article);
                    if (d.plural) setEditDePlural(d.plural);
                    const pos = d.pos?.split("|")[0];
                    if (pos && POS_OPTIONS.includes(pos)) setEditPartOfSpeech(pos);
                    if (d.level && !d.flags.includes("level") && !d.flags.includes("edition")) setEditLevelCode(d.level);
                    setFeedback(null);
                  }}>Điền bản nháp để soát</Button>}
                  <p className="text-xs">Chưa xác nhận quyền xuất bản từ bản quét.</p>
                </div>
              )}
              {!selectedItem.enrichment && selectedItem.reviewSuggestion && (
                <div className="space-y-2 rounded-xl border bg-card p-3 text-sm">
                  <strong>{reviewLabels[selectedItem.reviewSuggestion.group]}</strong>
                  <p>{selectedItem.reviewSuggestion.note}</p>
                  {selectedItem.reviewSuggestion.related && <p>Mục cần đối chiếu · {selectedItem.reviewSuggestion.related}</p>}
                  <p>{[selectedItem.reviewSuggestion.proposal, selectedItem.reviewSuggestion.traditional, selectedItem.reviewSuggestion.pinyin,
                    selectedItem.reviewSuggestion.pos, selectedItem.reviewSuggestion.level && "HSK " + selectedItem.reviewSuggestion.level].filter(Boolean).join(" · ")}</p>
                  <p>{selectedItem.reviewSuggestion.gloss}</p>
                  {selectedItem.reviewSuggestion.vi && <>
                    <p>Gợi ý chưa duyệt · {selectedItem.reviewSuggestion.vi}</p>
                    {selectedItem.reviewSuggestion.example && <p>{selectedItem.reviewSuggestion.example} — {selectedItem.reviewSuggestion.exampleVi}</p>}
                    <Button type="button" size="sm" variant="outline" onClick={() => {
                      const suggestion = selectedItem.reviewSuggestion;
                      if (!suggestion) return;
                      if (suggestion.vi) setEditTranslationVi(suggestion.vi);
                      if (suggestion.pinyin) setEditZhPinyin(suggestion.pinyin);
                      if (suggestion.traditional) setEditZhTraditional(suggestion.traditional);
                      if (suggestion.example && !editExampleSentence) setEditExampleSentence(suggestion.example);
                      if (suggestion.exampleVi && !editExampleSentenceVi) setEditExampleSentenceVi(suggestion.exampleVi);
                    }}>Điền gợi ý để soát</Button>
                  </>}
                  {selectedItem.reviewSuggestion.ref && <p className="text-xs text-muted-foreground">
                    Đối chiếu với <a href="https://hearmandarin.com/datasets/" className="underline">HearMandarin HSK 3.0</a> · <a href="https://creativecommons.org/licenses/by/4.0/" className="underline">CC BY 4.0</a> · {selectedItem.reviewSuggestion.ref}.
                    {selectedItem.reviewSuggestion.origin === "direct" ? " Nghĩa tiếng Việt do AI đề xuất trực tiếp từ chữ Hán." : ""}
                  </p>}
                  {!selectedItem.commercialUseAllowed && <p>Chưa xác nhận quyền sử dụng nguồn gốc để xuất bản.</p>}
                </div>
              )}
              {selectedItem.sourceGlossEn && (
                <p className="text-xs text-[#1F1D1A]">
                  <strong className="text-[#6F6A61]">Nghĩa tiếng Anh gốc (Source Gloss): </strong>
                  {selectedItem.sourceGlossEn}
                </p>
              )}
              {selectedItem.frequencyRank && (
                <p className="text-xs text-[#6F6A61]">
                  Thứ hạng tần suất Shiberu: <strong>#{selectedItem.frequencyRank}</strong> (
                  {selectedItem.frequencyPerMillion?.toFixed(2)} lần / triệu từ)
                </p>
              )}
              {selectedItem.attributionText && (
                <p className="text-[11px] text-[#6F6A61]">
                  <strong>Ghi công: </strong>
                  {selectedItem.attributionText}
                </p>
              )}
            </div>

            {/* ARCHAIC TRADITIONAL WARNING */}
            {tradWarning && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 flex items-center justify-between gap-3">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>{tradWarning.noteVi}</span>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setEditZhTraditional(tradWarning.suggestedTraditional)}
                  className="h-7 text-[11px] bg-amber-700 hover:bg-amber-800 text-white shrink-0"
                >
                  Đổi sang “{tradWarning.suggestedTraditional}”
                </Button>
              </div>
            )}

            {/* EDITABLE EDITORIAL FIELDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-[#1F1D1A]">
                  Nghĩa tiếng Việt chính thức (bắt buộc để xuất bản)
                </label>
                <Input
                  data-testid="review-input-translation-vi"
                  value={editTranslationVi}
                  onChange={(e) => setEditTranslationVi(e.target.value)}
                  placeholder="Nhập nghĩa tiếng Việt tự nhiên, ngắn gọn..."
                  className="h-9 text-xs bg-white border-[#E6E0D6]"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#1F1D1A]">
                  Cấp độ học thuật ({selectedItem.languageCode === "de" ? "CEFR" : "HSK / TOCFL"})
                </label>
                <select
                  data-testid="review-select-level"
                  value={editLevelCode}
                  onChange={(e) => setEditLevelCode(e.target.value)}
                  className="w-full h-9 rounded-md border border-[#E6E0D6] bg-white px-2.5 text-xs"
                >
                  {(selectedItem.languageCode === "de" ? DE_LEVEL_OPTIONS : ZH_LEVEL_OPTIONS).map(
                    (lv) => (
                      <option key={lv} value={lv}>
                        {lv}
                      </option>
                    )
                  )}
                </select>
                {editLevelCode === "UNASSIGNED" && (
                  <p className="text-[11px] text-amber-700 font-semibold">
                    Phải gán cấp A1–C2 thủ công trước khi xuất bản.
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#1F1D1A]">Từ loại (Part of Speech)</label>
                <select
                  value={editPartOfSpeech}
                  onChange={(e) => setEditPartOfSpeech(e.target.value)}
                  className="w-full h-9 rounded-md border border-[#E6E0D6] bg-white px-2.5 text-xs"
                >
                  {POS_OPTIONS.map((pos) => (
                    <option key={pos || "empty"} value={pos}>
                      {pos || "— Chưa xác định —"}
                    </option>
                  ))}
                </select>
              </div>

              {selectedItem.languageCode === "de" ? (
                <>
                  <div className="space-y-1">
                    <label htmlFor="review-ipa" className="font-bold text-[#1F1D1A]">Phiên âm IPA</label>
                    <Input id="review-ipa" value={editIpa} onChange={e => setEditIpa(e.target.value)} maxLength={160}/>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-[#1F1D1A]">Quán từ (der / die / das)</label>
                    <select
                      value={editDeArticle}
                      onChange={(e) =>
                        setEditDeArticle(e.target.value as "der" | "die" | "das" | "")
                      }
                      className="w-full h-9 rounded-md border border-[#E6E0D6] bg-white px-2.5 text-xs"
                    >
                      <option value="">— Không áp dụng —</option>
                      <option value="der">der</option>
                      <option value="die">die</option>
                      <option value="das">das</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-[#1F1D1A]">Số nhiều (Plural)</label>
                    <Input
                      value={editDePlural}
                      onChange={(e) => setEditDePlural(e.target.value)}
                      placeholder="vd: die Wohnungen"
                      className="h-9 text-xs bg-white border-[#E6E0D6]"
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-1">
                    <label className="font-bold text-[#1F1D1A]">Chữ Phồn thể (Traditional)</label>
                    <Input
                      data-testid="review-input-zh-traditional"
                      value={editZhTraditional}
                      onChange={(e) => setEditZhTraditional(e.target.value)}
                      className="h-9 text-xs bg-white border-[#E6E0D6]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-bold text-[#1F1D1A]">Pinyin có dấu thanh</label>
                    <Input
                      value={editZhPinyin}
                      onChange={(e) => setEditZhPinyin(e.target.value)}
                      className="h-9 text-xs bg-white border-[#E6E0D6]"
                    />
                  </div>
                </>
              )}

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-[#1F1D1A]">Câu ví dụ (nguyên bản ChMany)</label>
                <Input
                  value={editExampleSentence}
                  onChange={(e) => setEditExampleSentence(e.target.value)}
                  placeholder="Nhập câu ví dụ ngắn, tự nhiên..."
                  className="h-9 text-xs bg-white border-[#E6E0D6]"
                />
              </div>

              {selectedItem.languageCode === "zh" && (
                <div className="sm:col-span-2 space-y-1">
                  <label className="font-bold text-[#1F1D1A]">Pinyin câu ví dụ</label>
                  <Input
                    value={editZhExamplePinyin}
                    onChange={(e) => setEditZhExamplePinyin(e.target.value)}
                    placeholder="Pinyin đầy đủ dấu thanh cho câu ví dụ..."
                    className="h-9 text-xs bg-white border-[#E6E0D6]"
                  />
                </div>
              )}

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-[#1F1D1A]">Dịch câu ví dụ sang tiếng Việt</label>
                <Input
                  value={editExampleSentenceVi}
                  onChange={(e) => setEditExampleSentenceVi(e.target.value)}
                  placeholder="Nghĩa tiếng Việt của câu ví dụ..."
                  className="h-9 text-xs bg-white border-[#E6E0D6]"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-[#1F1D1A]">Ghi chú biên tập (nội bộ)</label>
                <Input
                  value={editReviewNotes}
                  onChange={(e) => setEditReviewNotes(e.target.value)}
                  placeholder="Lý do sửa / ghi chú bản quyền..."
                  className="h-9 text-xs bg-white border-[#E6E0D6]"
                />
              </div>
            </div>

            {/* SHARE-ALIKE LEGAL ACKNOWLEDGEMENT GATE */}
            {(selectedItem.shareAlikeRequired ||
              selectedItem.sourceLicenseCategory === "cc_by_sa") && (
              <label className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ackShareAlike}
                  onChange={(e) => setAckShareAlike(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  Tôi xác nhận mục từ này thuộc lớp dữ liệu <strong>CC BY-SA 4.0 (ShareAlike)</strong>, đã ghi công nguồn Shiberu và tuân thủ điều khoản chia sẻ tương thích.
                </span>
              </label>
            )}

            {/* FEEDBACK BANNER */}
            {feedback && (
              <div
                data-testid="staging-review-feedback"
                className={`rounded-xl border p-3 text-xs font-semibold flex items-center gap-2 ${
                  feedback.type === "success"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                    : "border-rose-300 bg-rose-50 text-rose-900"
                }`}
              >
                {feedback.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}
            </div>

            {/* HUMAN REVIEW PREREQUISITE BANNER */}
            {selectedItem.verificationStatus !== "verified" &&
              selectedItem.verificationStatus !== "published" && (
                <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-xs text-indigo-950 flex items-start gap-2">
                  <Sparkles className="h-4 w-4 text-indigo-700 shrink-0 mt-0.5" />
                  <span>
                    <strong>Quy trình 2 bước bắt buộc:</strong> Hãy kiểm tra nghĩa tiếng Việt, cấp độ và bấm{" "}
                    <strong>&ldquo;Lưu bản soát (Verified)&rdquo;</strong> trước khi xuất bản chính thức vào kho học viên.
                  </span>
                </div>
              )}

            {/* STICKY ACTION BAR */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-3.5 border-t border-[#E6E0D6] shrink-0 bg-[#FCFBF8]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={saving}
                onClick={() => handleSaveReview("rejected", "rejected")}
                className="text-xs text-rose-700 border-rose-200 hover:bg-rose-50 gap-1"
              >
                <XCircle className="h-3.5 w-3.5" />
                <span>Từ chối</span>
              </Button>

              <div className="flex flex-wrap items-center gap-2">
                {selectedItem.enrichment && (
                  <Button
                    type="button" variant="outline" size="sm" disabled={saving}
                    data-testid="staging-save-draft-btn"
                    onClick={() => handleSaveReview("needs_review", "pending")}
                  >
                    Lưu nháp
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  data-testid="staging-save-verified-btn"
                  disabled={saving}
                  onClick={() => handleSaveReview("verified", "human_reviewed")}
                  className="text-xs gap-1 border-[#2F665D]/40 text-[#2F665D]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Lưu bản soát (Verified)</span>
                </Button>

                <Button
                  type="button"
                  size="sm"
                  data-testid="staging-publish-now-btn"
                  disabled={
                    saving ||
                    (selectedItem.verificationStatus !== "verified" &&
                      selectedItem.verificationStatus !== "published") ||
                    (selectedItem.translationStatus !== "human_reviewed" &&
                      selectedItem.translationStatus !== "approved")
                  }
                  title={
                    selectedItem.verificationStatus !== "verified" &&
                    selectedItem.verificationStatus !== "published"
                      ? "Cần bấm 'Lưu bản soát (Verified)' trước khi xuất bản."
                      : undefined
                  }
                  onClick={handlePublishItem}
                  className="text-xs gap-1 bg-[#2F665D] hover:bg-[#26524A] text-white disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Duyệt &amp; Xuất bản</span>
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
