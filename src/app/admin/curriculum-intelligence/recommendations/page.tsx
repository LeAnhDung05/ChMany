"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CurriculumHeader } from "@/components/admin/curriculum/CurriculumHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Lightbulb,
  Sparkles,
  ArrowRight,
  Clock,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  Brain,
  Layers,
} from "lucide-react";
import { CurriculumGap, LanguageCode } from "@/types";

export default function CurriculumRecommendationsPage() {
  const [loading, setLoading] = useState(true);
  const [gaps, setGaps] = useState<CurriculumGap[]>([]);
  const [language, setLanguage] = useState<LanguageCode | "all">("all");

  const fetchRecommendations = async () => {
    setLoading(true);
    try {
      const url = `/api/curriculum/gaps?status=new,confirmed,proposed${language !== "all" ? `&language=${language}` : ""}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setGaps(data.gaps || []);
      }
    } catch (e) {
      console.error("Failed to load recommendations:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [language]);

  return (
    <div className="space-y-6">
      <CurriculumHeader onRefresh={fetchRecommendations} isRefreshing={loading} />

      {/* Overview Banner */}
      <Card className="p-4 bg-gradient-to-r from-indigo-50 via-white to-indigo-50/50 border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Khuyến Nghị Chiến Lược Cải Thiện Giáo Trình (Strategic AI Recommendations)
            </h2>
          </div>
          <p className="text-xs text-slate-600">
            Dựa trên mô hình đối soát chuẩn CEFR/HSK và dữ liệu tiếp thu thực tế của học viên, AI đề xuất các hành động ưu tiên cao nhất.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            size="sm"
            variant={language === "all" ? "default" : "outline"}
            onClick={() => setLanguage("all")}
            className="text-xs h-7"
          >
            Tất cả
          </Button>
          <Button
            size="sm"
            variant={language === "de" ? "default" : "outline"}
            onClick={() => setLanguage("de")}
            className="text-xs h-7"
          >
            🇩🇪 Đức
          </Button>
          <Button
            size="sm"
            variant={language === "zh" ? "default" : "outline"}
            onClick={() => setLanguage("zh")}
            className="text-xs h-7"
          >
            🇨🇳 Trung
          </Button>
        </div>
      </Card>

      {/* Recommendations Cards Grid */}
      <div className="space-y-4">
        {gaps.map((gap) => (
          <Card
            key={gap.id}
            className="p-5 bg-white border-slate-200/80 shadow-xs hover:border-indigo-300 transition-all space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge
                    className={`text-[10px] uppercase font-bold ${
                      gap.priority === "critical"
                        ? "bg-red-600 text-white"
                        : gap.priority === "high"
                        ? "bg-amber-500 text-white"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    Ưu tiên {gap.priority}
                  </Badge>
                  <span className="text-sm font-bold text-slate-900">{gap.topic}</span>
                  <Badge variant="outline" className="text-[10px]">
                    {gap.language === "de" ? "🇩🇪" : "🇨🇳"} {gap.level}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500">
                  Phân loại: <strong>{gap.classification === "learner_performance_gap" ? "Khó khăn tiếp thu học viên" : "Thiếu hụt giáo trình chuẩn"}</strong> • Độ bao phủ: <strong>{gap.evidence.currentCoverageScore}%</strong>
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link href={`/admin/curriculum-intelligence/content-plans?gapId=${gap.id}`}>
                  <Button size="sm" className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5 h-8">
                    <Sparkles className="h-3.5 w-3.5" />
                    Kế hoạch biên soạn
                  </Button>
                </Link>
                <Link href={`/admin/curriculum-intelligence/gaps?selected=${gap.id}`}>
                  <Button size="sm" variant="outline" className="text-xs h-8">
                    Quản lý lỗ hổng
                  </Button>
                </Link>
              </div>
            </div>

            {/* Recommendation Content */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wide">
                  Đề xuất phương án thực hiện:
                </span>
                <p className="text-slate-600 leading-relaxed">
                  {gap.recommendedNewContentVi}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-indigo-50/40 border border-indigo-100 space-y-1.5">
                <span className="font-bold text-indigo-900 block text-[11px] uppercase tracking-wide">
                  Bằng chứng & Động cơ sư phạm:
                </span>
                <p className="text-slate-600 leading-relaxed font-mono text-[11px]">
                  {gap.priorityJustification}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

