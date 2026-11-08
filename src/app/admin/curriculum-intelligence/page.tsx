"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CurriculumHeader } from "@/components/admin/curriculum/CurriculumHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Brain,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  ArrowRight,
  BookOpen,
  HelpCircle,
  FileText,
  ShieldCheck,
  Compass,
  Layers,
  ChevronRight,
  BarChart3,
  Calendar,
} from "lucide-react";
import {
  CurriculumCoverage,
  CurriculumGap,
  CurriculumAnalysisRun,
  CurriculumContentPlan,
  SkillPerformanceMetric,
  LanguageCode,
} from "@/types";

export default function CurriculumIntelligenceOverviewPage() {
  const [loading, setLoading] = useState(true);
  const [selectedLang, setSelectedLang] = useState<LanguageCode | "all">("all");
  const [summary, setSummary] = useState<any>(null);
  const [gaps, setGaps] = useState<CurriculumGap[]>([]);
  const [contentPlans, setContentPlans] = useState<CurriculumContentPlan[]>([]);
  const [latestRun, setLatestRun] = useState<CurriculumAnalysisRun | null>(null);
  const [performanceMetrics, setPerformanceMetrics] = useState<SkillPerformanceMetric[]>([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [covRes, gapsRes, plansRes, runRes, perfRes] = await Promise.all([
        fetch(`/api/curriculum/coverage${selectedLang !== "all" ? `?language=${selectedLang}` : ""}`),
        fetch(`/api/curriculum/gaps${selectedLang !== "all" ? `?language=${selectedLang}` : ""}`),
        fetch("/api/curriculum/content-plans"),
        fetch("/api/curriculum/analysis/run"),
        fetch(`/api/curriculum/performance${selectedLang !== "all" ? `?language=${selectedLang}` : ""}`),
      ]);

      const [covData, gapsData, plansData, runData, perfData] = await Promise.all([
        covRes.json(),
        gapsRes.json(),
        plansRes.json(),
        runRes.json(),
        perfRes.json(),
      ]);

      if (covData.success) setSummary(covData.summary);
      if (gapsData.success) setGaps(gapsData.gaps);
      if (plansData.success) setContentPlans(plansData.plans);
      if (runData.success) setLatestRun(runData.latest);
      if (perfData.success) setPerformanceMetrics(perfData.metrics || []);
    } catch (e) {
      console.error("Error loading curriculum overview:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedLang]);

  const criticalGaps = gaps.filter((g) => g.priority === "critical" && g.status !== "resolved");
  const highGaps = gaps.filter((g) => g.priority === "high" && g.status !== "resolved");
  const resolvedGaps = gaps.filter((g) => g.status === "resolved");
  const learnerGaps = gaps.filter((g) => g.classification === "learner_performance_gap");

  const deCoverage = summary?.overallGermanCoverage || 0;
  const zhCoverage = summary?.overallChineseCoverage || 0;

  return (
    <div className="space-y-6">
      <CurriculumHeader onRefresh={fetchData} isRefreshing={loading} />

      {/* Language Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-700">Bộ lọc hệ thống:</span>
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setSelectedLang("all")}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                selectedLang === "all" ? "bg-white text-indigo-700 shadow-xs font-bold" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Tất cả (Đức & Trung)
            </button>
            <button
              onClick={() => setSelectedLang("de")}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                selectedLang === "de" ? "bg-white text-indigo-700 shadow-xs font-bold" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              🇩🇪 Tiếng Đức (CEFR)
            </button>
            <button
              onClick={() => setSelectedLang("zh")}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                selectedLang === "zh" ? "bg-white text-indigo-700 shadow-xs font-bold" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              🇨🇳 Tiếng Trung (HSK/TOCFL)
            </button>
          </div>
        </div>

        {latestRun && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>
              Kiểm định gần nhất: <strong>{new Date(latestRun.startedAt).toLocaleDateString("vi-VN")}</strong> (
              {latestRun.summary.totalObjectivesChecked} mục tiêu đã kiểm tra)
            </span>
          </div>
        )}
      </div>

      {/* Top 4 Core Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* German Coverage */}
        <Card className="p-4 bg-white border-slate-200/80 shadow-xs hover:border-indigo-300 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Độ phủ tiếng Đức (CEFR)</span>
            <span className="text-base">🇩🇪</span>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-3xl font-extrabold text-slate-900">{deCoverage}%</span>
            <span className="text-xs text-slate-500">A1 - C2</span>
          </div>
          <Progress value={deCoverage} className="h-2 bg-slate-100" />
          <p className="text-[11px] text-slate-500 mt-2">
            {deCoverage >= 75 ? "Độ phủ ổn định" : "Cần bổ sung bài tập & đề thi chuẩn"}
          </p>
        </Card>

        {/* Chinese Coverage */}
        <Card className="p-4 bg-white border-slate-200/80 shadow-xs hover:border-indigo-300 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Độ phủ tiếng Trung</span>
            <span className="text-base">🇨🇳</span>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-3xl font-extrabold text-slate-900">{zhCoverage}%</span>
            <span className="text-xs text-slate-500">HSK & TOCFL</span>
          </div>
          <Progress value={zhCoverage} className="h-2 bg-slate-100" />
          <p className="text-[11px] text-slate-500 mt-2">
            {zhCoverage >= 75 ? "Đầy đủ lộ trình" : "Thiếu học liệu nghe & chữ Phồn thể TOCFL"}
          </p>
        </Card>

        {/* Critical Gaps Count */}
        <Card className="p-4 bg-white border-red-200/80 shadow-xs hover:border-red-400 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-red-600 uppercase tracking-wider">Lỗ hổng cấp bách (Critical)</span>
            <div className="h-6 w-6 rounded-full bg-red-100 flex items-center justify-center text-red-600">
              <AlertTriangle className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-3xl font-extrabold text-red-600">{criticalGaps.length}</span>
            <span className="text-xs text-slate-500">/ {gaps.length} tổng lỗ hổng</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-red-700 font-medium">
            <span>+{highGaps.length} lỗ hổng ưu tiên Cao</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">Cần xử lý trước kỳ thi tiếp theo</p>
        </Card>

        {/* Learner Performance Deficit Gaps */}
        <Card className="p-4 bg-white border-amber-200/80 shadow-xs hover:border-amber-400 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-amber-700 uppercase tracking-wider">Lỗ hổng tiếp thu học viên</span>
            <div className="h-6 w-6 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
              <TrendingUp className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-3xl font-extrabold text-amber-700">{learnerGaps.length}</span>
            <span className="text-xs text-slate-500">chuyên đề sai sót cao</span>
          </div>
          <p className="text-[11px] text-slate-600">
            Học liệu có sẵn nhưng học viên gặp tỷ lệ trượt &gt; 35% (cần bổ sung bài tập phân hóa)
          </p>
        </Card>
      </div>

      {/* Main Grid: Coverage by Level & Critical Gaps List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Level Breakdown & Performance Trends */}
        <div className="lg:col-span-2 space-y-6">
          {/* Level Coverage Grid */}
          <Card className="p-5 bg-white border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-indigo-600" />
                <h2 className="text-sm font-bold text-slate-900">Tiến độ bao phủ theo cấp độ (Level Coverage Matrix)</h2>
              </div>
              <Link href="/admin/curriculum-intelligence/coverage">
                <Button variant="ghost" size="sm" className="text-xs text-indigo-600 hover:text-indigo-700">
                  Xem chi tiết <ChevronRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {summary?.byLevel?.map((lvl: any) => (
                <div
                  key={`${lvl.language}_${lvl.level}`}
                  className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-white hover:border-indigo-200 transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs">{lvl.language === "de" ? "🇩🇪" : "🇨🇳"}</span>
                      <span className="text-xs font-bold text-slate-900">{lvl.level}</span>
                      <span className="text-[10px] text-slate-400 uppercase">({lvl.framework})</span>
                    </div>
                    <Badge
                      className={`text-[10px] font-bold ${
                        lvl.coverageScore >= 80
                          ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                          : lvl.coverageScore >= 50
                          ? "bg-amber-100 text-amber-800 border-amber-200"
                          : "bg-red-100 text-red-800 border-red-200"
                      }`}
                    >
                      {lvl.coverageScore}%
                    </Badge>
                  </div>
                  <Progress value={lvl.coverageScore} className="h-1.5" />
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{lvl.objectivesCount} mục tiêu chuẩn</span>
                    <span className="text-red-500 font-medium">{lvl.gapsCount} lỗ hổng tồn tại</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Skill Performance Analytics Snapshot */}
          <Card className="p-5 bg-white border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-indigo-600" />
                <h2 className="text-sm font-bold text-slate-900">
                  Phân tích 10 miền kỹ năng & Lỗi sai học viên thực tế
                </h2>
              </div>
              <Link href="/admin/curriculum-intelligence/performance">
                <Button variant="ghost" size="sm" className="text-xs text-indigo-600 hover:text-indigo-700">
                  Xem chi tiết <ChevronRight className="h-3.5 w-3.5 ml-1" />
                </Button>
              </Link>
            </div>

            <div className="space-y-3">
              {performanceMetrics.slice(0, 4).map((metric) => (
                <div
                  key={`${metric.language}_${metric.level}_${metric.skill}`}
                  className="p-3 rounded-xl border border-slate-100 bg-white hover:bg-slate-50/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-900 capitalize">
                        {metric.skill} ({metric.level})
                      </span>
                      <span className="text-xs">{metric.language === "de" ? "🇩🇪" : "🇨🇳"}</span>
                      {metric.failureRate >= 35 && (
                        <Badge className="bg-red-100 text-red-700 border-red-200 text-[10px]">
                          Tỷ lệ sai {metric.failureRate}%
                        </Badge>
                      )}
                    </div>
                    {metric.topProblemTopics?.[0] && (
                      <p className="text-xs text-slate-500">
                        Chủ đề khó: <strong>{metric.topProblemTopics[0].topic}</strong> (
                        {metric.topProblemTopics[0].diagnosis === "learner_performance_gap"
                          ? "Học viên gặp khó khăn tiếp thu"
                          : "Thiếu bài tập giáo trình"}
                        )
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <div className="text-xs font-bold text-slate-800">{metric.averageScore}%</div>
                      <div className="text-[10px] text-slate-400">Điểm trung bình</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-slate-800">{metric.attemptsCount}</div>
                      <div className="text-[10px] text-slate-400">Lượt làm bài</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column (1 Col): Critical Gaps & Proposed Plans */}
        <div className="space-y-6">
          {/* Critical Gaps Action Box */}
          <Card className="p-5 bg-white border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <h2 className="text-sm font-bold text-slate-900">Lỗ hổng ưu tiên cần xử lý</h2>
              </div>
              <Link href="/admin/curriculum-intelligence/gaps">
                <span className="text-xs text-indigo-600 font-semibold hover:underline">Tất cả ({gaps.length})</span>
              </Link>
            </div>

            <div className="space-y-3">
              {criticalGaps.slice(0, 4).map((gap) => (
                <div
                  key={gap.id}
                  className="p-3 rounded-xl border border-red-100 bg-red-50/30 hover:bg-red-50/70 transition-all space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-slate-900 block leading-snug">
                        {gap.topic}
                      </span>
                      <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-500">
                        <span>{gap.language === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}</span>
                        <span>•</span>
                        <span className="font-semibold text-slate-700">{gap.level}</span>
                        <span>•</span>
                        <span className="capitalize">{gap.skill}</span>
                      </div>
                    </div>
                    <Badge className="bg-red-600 text-white text-[10px] uppercase font-bold shrink-0">
                      Critical
                    </Badge>
                  </div>

                  <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                    {gap.descriptionVi}
                  </p>

                  <div className="pt-1 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500">
                      Độ phủ: <strong className="text-red-600">{gap.evidence.currentCoverageScore}%</strong>
                    </span>
                    <Link href={`/admin/curriculum-intelligence/gaps?selected=${gap.id}`}>
                      <Button size="sm" variant="outline" className="h-6 px-2 text-[10px] border-slate-300">
                        Xử lý lỗ hổng
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Intelligent Content Plans Backlog */}
          <Card className="p-5 bg-white border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-600" />
                <h2 className="text-sm font-bold text-slate-900">Kế hoạch biên soạn AI (Content Plans)</h2>
              </div>
              <Link href="/admin/curriculum-intelligence/content-plans">
                <span className="text-xs text-indigo-600 font-semibold hover:underline">Xem thêm</span>
              </Link>
            </div>

            <div className="space-y-3">
              {contentPlans.slice(0, 3).map((plan) => (
                <div
                  key={plan.id}
                  className="p-3 rounded-xl border border-indigo-100 bg-indigo-50/20 hover:bg-indigo-50/50 transition-colors space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 block leading-snug">
                      {plan.title}
                    </span>
                    <Badge className="bg-indigo-100 text-indigo-800 border-indigo-200 text-[10px]">
                      {plan.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span>{plan.suggestedLearningSequence.length} bước sư phạm</span>
                    <span>•</span>
                    <span>Ước tính: {plan.estimatedDevelopmentEffort.hours} giờ</span>
                  </div>
                  <Link href={`/admin/curriculum-intelligence/content-plans?selected=${plan.id}`}>
                    <Button size="sm" className="w-full text-[11px] bg-indigo-600 hover:bg-indigo-700 text-white h-7">
                      Xem kế hoạch chi tiết
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </Card>

          {/* Recently Resolved Gaps */}
          <Card className="p-5 bg-white border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <h2 className="text-sm font-bold text-slate-900">Đã nghiệm thu gần đây</h2>
              </div>
              <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-[10px]">
                {resolvedGaps.length} hoàn tất
              </Badge>
            </div>

            {resolvedGaps.length === 0 ? (
              <p className="text-xs text-slate-400 py-2 italic text-center">
                Chưa có lỗ hổng nào được nghiệm thu hoàn tất trong chu kỳ này.
              </p>
            ) : (
              resolvedGaps.slice(0, 2).map((g) => (
                <div key={g.id} className="p-2.5 rounded-lg bg-emerald-50/30 border border-emerald-100 text-xs">
                  <span className="font-bold text-emerald-950 block">{g.topic}</span>
                  <span className="text-[10px] text-emerald-700">
                    Nghiệm thu ngày: {g.resolvedAt ? new Date(g.resolvedAt).toLocaleDateString("vi-VN") : "Hôm nay"}
                  </span>
                </div>
              ))
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

