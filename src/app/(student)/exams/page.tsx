"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { browserCatalogClient } from "@/lib/db/browser-catalog-client";
import { Examination } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Clock,
  ArrowRight,
  ShieldCheck,
  History,
  Lock,
  Crown,
  BookOpen,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { formatVnd, isUserPro, LIFETIME_PRO_PRICE_VND } from "@/lib/subscription";
import { UpgradeModal } from "@/components/subscription/UpgradeModal";
import { studentDataReadiness } from "@/config/student-data-readiness";

const SKILL_LABELS: Record<string, string> = {
  listening: "Nghe",
  reading: "Đọc",
  writing: "Viết",
  speaking: "Nói",
  grammar: "Ngữ pháp",
  vocabulary: "Từ vựng",
};

export default function ExamsCatalogPage() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const searchParams = useSearchParams();
  const paramLevel = searchParams.get("level") ?? "";
  const paramTrack = searchParams.get("track") ?? "";
  const [selectedLevel, setSelectedLevel] = useState<string>(paramLevel || "all");
  const [selectedTrack, setSelectedTrack] = useState<string>(paramTrack || "all");
  const [exams, setExams] = useState<Examination[]>([]);
  const [showExamGuide, setShowExamGuide] = useState(false);
  const [upgradePrompt, setUpgradePrompt] = useState<{
    open: boolean;
    reason?: string;
    level?: string;
  }>({ open: false });

  const hasPro = isUserPro(user);

  useEffect(() => {
    async function load() {
      const data = await browserCatalogClient.getPublishedExaminations(activeLanguage);
      setExams(data);
    }
    void load();
  }, [activeLanguage]);

  // Sync selectedLevel & selectedTrack with URL query params without clobbering deep links on mount
  useEffect(() => {
    setSelectedLevel(paramLevel || "all");
    setSelectedTrack(paramTrack || "all");
  }, [activeLanguage, paramLevel, paramTrack]);

  // Available level filter tabs based on active language
  const levelFilterOptions = useMemo(() => {
    if (activeLanguage === "de") {
      return [
        { label: "Tất cả đề thi (A1 - B2)", value: "all" },
        { label: "Goethe A1", value: "A1" },
        { label: "telc A2", value: "A2" },
        { label: "Goethe B1", value: "B1" },
        { label: "telc B2", value: "B2" },
      ];
    }
    return [
      { label: "Tất cả đề thi (HSK & TOCFL)", value: "all" },
      { label: "HSK 1", value: "HSK 1" },
      { label: "HSK 2", value: "HSK 2" },
      { label: "HSK 3", value: "HSK 3" },
      { label: "HSK 4", value: "HSK 4" },
      { label: "TOCFL Band A", value: "Band A (Level 1-2)" },
      { label: "TOCFL Band B", value: "Band B (Level 3-4)" },
    ];
  }, [activeLanguage]);

  const filteredExams = useMemo(() => {
    return exams.filter((e) => {
      if (selectedTrack !== "all") {
        const trackNorm = selectedTrack.toLowerCase();
        const fwNorm = e.examFramework.toLowerCase();
        if (!fwNorm.includes(trackNorm)) return false;
      }
      if (selectedLevel !== "all") {
        const lvlNorm = selectedLevel.toLowerCase();
        const examLvlNorm = e.levelCode.toLowerCase();
        if (examLvlNorm !== lvlNorm && !examLvlNorm.includes(lvlNorm)) return false;
      }
      return true;
    });
  }, [exams, selectedLevel, selectedTrack]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {activeLanguage === "de"
              ? "Kho Đề Thi Thử Tiếng Đức (Goethe / telc)"
              : "Kho Đề Thi Thử Tiếng Trung (HSK / TOCFL)"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Hệ thống bài luyện theo định dạng khảo thí quốc tế, có phân bổ thời gian, chấm trắc nghiệm tự động và giải thích đáp án.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/exam-history">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs font-semibold">
              <History className="h-3.5 w-3.5" />
              <span>Lịch sử thi & Điểm số</span>
            </Button>
          </Link>

          <div className="flex lg:hidden rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
            <button
              onClick={() => setActiveLanguage("de")}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${
                activeLanguage === "de" ? "bg-amber-500 text-white" : "text-slate-600"
              }`}
            >
              🇩🇪 Tiếng Đức
            </button>
            <button
              onClick={() => setActiveLanguage("zh")}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${
                activeLanguage === "zh" ? "bg-red-600 text-white" : "text-slate-600"
              }`}
            >
              🇨🇳 Tiếng Trung
            </button>
          </div>
        </div>
      </div>

      {/* Persistence Readiness Banner */}
      <div role="status" className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 text-xs leading-relaxed text-indigo-950 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
          <span>{studentDataReadiness.message}</span>
        </div>
        <Badge variant="outline" className="text-[10px] bg-white text-indigo-800">
          Hiện có: {exams.length} đề thi
        </Badge>
      </div>

      {/* EDUCATIONAL GUIDE ACCORDION: Cẩm Nang Khung Đề Thi Qua Các Năm */}
      <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50/50 via-white to-amber-50/30 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-amber-600" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Cẩm Nang & So Sánh Khung Đề Thi Chuẩn Quốc Tế Qua Các Năm
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowExamGuide(!showExamGuide)}
            className="text-xs font-semibold text-amber-700 hover:text-amber-900 flex items-center gap-1"
          >
            <span>{showExamGuide ? "Thu gọn cẩm nang" : "Xem phân tích khung đề thi & cách chấm điểm"}</span>
            {showExamGuide ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>

        {showExamGuide && (
          <div className="space-y-4 pt-2 text-xs leading-relaxed text-slate-700 animate-in fade-in">
            {activeLanguage === "de" ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-1.5 shadow-sm">
                    <div className="flex items-center gap-2 text-slate-900 font-bold">
                      <span className="text-base">🏛️</span>
                      <span>Kỳ thi Goethe-Zertifikat (Viện Goethe)</span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      • <strong>Cấu trúc:</strong> Khung CEFR A1 - C2. Gồm 4 kỹ năng độc lập: Nghe (Hören), Đọc (Lesen), Viết (Schreiben), Nói (Sprechen).
                    </p>
                    <p className="text-[11px] text-slate-600">
                      • <strong>Cơ chế thi & Bảo lưu:</strong> Cho phép thi từng Module riêng lẻ. Học viên đỗ kỹ năng nào sẽ được cấp chứng chỉ hoặc bảo lưu kỹ năng đó trong vòng 1 năm.
                    </p>
                    <p className="text-[11px] text-slate-600">
                      • <strong>Tiêu chí đỗ:</strong> Đạt từ <strong>60 / 100 điểm</strong> cho mỗi kỹ năng (tương đương 60%).
                    </p>
                  </div>

                  <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-1.5 shadow-sm">
                    <div className="flex items-center gap-2 text-slate-900 font-bold">
                      <span className="text-base">📋</span>
                      <span>Kỳ thi telc Deutsch (telc gGmbH)</span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      • <strong>Cấu trúc:</strong> Chuẩn châu Âu ALTE. Chia thành 2 khối lớn: <em>Khối viết</em> (Schriftliche Prüfung: Nghe + Đọc + Từ ngữ ngữ pháp + Viết) và <em>Khối nói</em> (Mündliche Prüfung).
                    </p>
                    <p className="text-[11px] text-slate-600">
                      • <strong>Đặc điểm:</strong> telc chú trọng giao tiếp thực tế đời sống, công việc và thủ tục định cư tại Đức. Phổ biến cho du học sinh nghề điều dưỡng, cơ khí.
                    </p>
                    <p className="text-[11px] text-slate-600">
                      • <strong>Tiêu chí đỗ:</strong> Đạt tối thiểu <strong>60% điểm của khối viết</strong> VÀ <strong>60% điểm của khối nói</strong>.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-amber-100/50 p-3 text-[11px] text-amber-950 border border-amber-200">
                  💡 <strong>Khuyên dùng:</strong> Cả chứng chỉ Goethe và telc đều có giá trị pháp lý tương đương khi xin Visa Đại sứ quán Đức. Trên ChMany, bạn có thể luyện tập đề của cả hai hệ thống để làm quen với mọi dạng câu hỏi.
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-1.5 shadow-sm">
                    <div className="flex items-center gap-2 text-slate-900 font-bold">
                      <span className="text-base">🇨🇳</span>
                      <span>HSK 2.0 (Khung 6 cấp truyền thống)</span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      • <strong>Cấp độ:</strong> HSK 1 đến HSK 6.
                    </p>
                    <p className="text-[11px] text-slate-600">
                      • <strong>Thang điểm:</strong> HSK 1-2 thang điểm 200 (đỗ từ 120 điểm, chỉ thi Nghe và Đọc). HSK 3-6 thang điểm 300 (đỗ từ 180 điểm, gồm Nghe, Đọc, Viết).
                    </p>
                    <p className="text-[11px] text-slate-600">
                      • <strong>Từ vựng:</strong> HSK 1 (150 từ), HSK 2 (300 từ), HSK 3 (600 từ).
                    </p>
                  </div>

                  <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-1.5 shadow-sm">
                    <div className="flex items-center gap-2 text-slate-900 font-bold">
                      <span className="text-base">🚀</span>
                      <span>HSK 3.0 (Chuẩn mới 9 cấp)</span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      • <strong>Mô hình:</strong> "Tam đẳng cửu cấp" (Sơ đẳng 1-3, Trung đẳng 4-6, Cao đẳng 7-9).
                    </p>
                    <p className="text-[11px] text-slate-600">
                      • <strong>Độ khó tăng vọt:</strong> Lượng từ vựng tăng gấp gần 3 lần (HSK 1 mới yêu cầu 500 từ và 300 chữ Hán).
                    </p>
                    <p className="text-[11px] text-slate-600">
                      • <strong>Yêu cầu mới:</strong> Bổ sung kỹ năng dịch thuật và viết tay chữ Hán ngay từ cấp trung đẳng.
                    </p>
                  </div>

                  <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-1.5 shadow-sm">
                    <div className="flex items-center gap-2 text-slate-900 font-bold">
                      <span className="text-base">🇹🇼</span>
                      <span>TOCFL (Đài Loan - SC-TOP)</span>
                    </div>
                    <p className="text-[11px] text-slate-600">
                      • <strong>Cấu trúc:</strong> 3 Band (A, B, C) tương ứng 6 cấp độ (Level 1 đến Level 6).
                    </p>
                    <p className="text-[11px] text-slate-600">
                      • <strong>Chữ viết:</strong> Sử dụng chữ Hán <strong>Phồn thể</strong> (Traditional Chinese), từ vựng và ngữ cảnh đời sống Đài Loan.
                    </p>
                    <p className="text-[11px] text-slate-600">
                      • <strong>Mục đích:</strong> Bắt buộc khi xin học bổng chính phủ Đài Loan (MOE), du học hoặc xuất khẩu lao động Đài Loan.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-amber-100/50 p-3 text-[11px] text-amber-950 border border-amber-200">
                  💡 <strong>Phân biệt rõ ràng:</strong> ChMany tách biệt hoàn toàn đề thi HSK truyền thống (Chữ Giản thể) và TOCFL (Chữ Phồn thể Đài Loan) để đảm bảo bạn không bị lẫn lộn chữ viết và phong cách ngữ pháp!
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* LEVEL FILTER TABS */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
          Lọc Đề Thi Theo Cấp Độ / Khung Chuẩn:
        </label>
        <div className="flex items-center gap-2 overflow-x-auto py-1">
          {levelFilterOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setSelectedLevel(opt.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                selectedLevel === opt.value
                  ? "bg-primary text-white shadow-sm ring-1 ring-primary"
                  : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Exam Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredExams.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600 md:col-span-2" role="status">
            Không có đề thi phù hợp với bộ lọc đang chọn. Vui lòng bấm &ldquo;Tất cả đề thi&rdquo; để xem toàn bộ danh mục.
          </div>
        ) : null}

        {filteredExams.map((exam) => {
          const isLocked = exam.isPro && !hasPro;

          return (
            <Card
              key={exam.id}
              className={`border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
                isLocked ? "bg-slate-50/60" : "bg-white"
              }`}
            >
              <CardHeader className="p-6 pb-3">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant={exam.languageCode === "de" ? "german" : "chinese"}>
                      {exam.examFramework === "hsk_legacy" ? "HSK 2.0" : exam.examFramework.toUpperCase()} • {exam.levelCode}
                    </Badge>
                    {exam.isPro && (
                      <Badge className="bg-gradient-to-r from-amber-500 to-amber-600 text-white font-extrabold text-[10px] px-2 py-0.5 gap-1 shadow-sm border-amber-300">
                        <Crown className="h-3 w-3 fill-white" />
                        <span>Pro Vĩnh Viễn</span>
                      </Badge>
                    )}
                    {exam.materialOrigin === "official_specification" ? (
                      <Badge variant="outline" className="text-[10px] bg-blue-50 text-blue-700 border-blue-200 font-semibold">
                        Chuẩn Khảo Thí Quốc Tế
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700 border-amber-200 font-semibold">
                        Luyện Tập Độc Quyền
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-slate-500 font-medium whitespace-nowrap shrink-0">
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    <span>{exam.durationMinutes} phút</span>
                  </div>
                </div>

                <CardTitle className="text-base font-bold text-slate-900 leading-snug">
                  {exam.title}
                </CardTitle>
                <CardDescription className="text-xs mt-1.5 leading-relaxed">
                  {exam.descriptionVi}
                </CardDescription>
              </CardHeader>

              <CardContent className="p-6 pt-0">
                <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100 text-xs space-y-1 mb-3">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Thang điểm tối đa:</span>
                    <span className="font-bold text-slate-900">{exam.totalScore} điểm</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Ngưỡng điểm đạt (Pass):</span>
                    <span className="font-bold text-emerald-700">{exam.passingScore} điểm ({Math.round((exam.passingScore / exam.totalScore) * 100)}%)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Số phần thi:</span>
                    <span className="font-bold text-slate-900">
                      {exam.sections?.length || 2} phần ({exam.sections?.map((s) => SKILL_LABELS[s.skill] || s.skill).join(", ")})
                    </span>
                  </div>
                </div>

                {exam.disclaimerVi && (
                  <div className="text-[11px] text-slate-500 italic bg-amber-50/40 p-2.5 rounded-lg border border-amber-200/50 leading-relaxed mb-4">
                    <span className="font-semibold text-slate-700 not-italic">Lưu ý quy cách: </span>
                    {exam.disclaimerVi}
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Chấm điểm tự động</span>
                  </span>

                  {isLocked ? (
                    <Button
                      size="sm"
                      type="button"
                      variant="outline"
                      onClick={() =>
                        setUpgradePrompt({
                          open: true,
                          level: exam.levelCode,
                          reason: `Nâng cấp gói Pro Vĩnh Viễn (${formatVnd(LIFETIME_PRO_PRICE_VND)}) để mở khóa đề thi "${exam.title}" và toàn bộ kho đề thi nâng cao.`,
                        })
                      }
                      className="gap-1.5 text-xs font-bold border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      <span>Mở khóa Pro ({formatVnd(LIFETIME_PRO_PRICE_VND)})</span>
                    </Button>
                  ) : studentDataReadiness.durablePersistence ? (
                    <Link href={`/exams/${exam.id}`}>
                      <Button size="sm" className="gap-1.5 text-xs font-semibold">
                        <span>Bắt đầu thi thử</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  ) : (
                    <Link href={`/exams/${exam.id}`}>
                      <Button size="sm" className="gap-1.5 text-xs font-semibold">
                        <span>Luyện đề ngay</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <UpgradeModal
        open={upgradePrompt.open}
        onOpenChange={(open) => setUpgradePrompt((prev) => ({ ...prev, open }))}
        reasonMessage={upgradePrompt.reason}
        suggestedLevel={upgradePrompt.level}
      />
    </div>
  );
}
