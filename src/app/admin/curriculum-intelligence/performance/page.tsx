"use client";

import { useEffect, useState } from "react";
import { CurriculumHeader } from "@/components/admin/curriculum/CurriculumHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Brain,
  Layers,
  ArrowRight,
  ShieldCheck,
  Info,
  Flame,
  FileQuestion,
} from "lucide-react";
import { SkillPerformanceMetric, LanguageCode } from "@/types";

export default function StudentPerformanceIntelligencePage() {
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState<LanguageCode | "all">("all");
  const [metrics, setMetrics] = useState<SkillPerformanceMetric[]>([]);

  const fetchPerformance = async () => {
    setLoading(true);
    try {
      const url = `/api/curriculum/performance${language !== "all" ? `?language=${language}` : ""}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setMetrics(data.metrics || []);
      }
    } catch (e) {
      console.error("Failed to load performance metrics:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPerformance();
  }, [language]);

  return (
    <div className="space-y-6">
      <CurriculumHeader onRefresh={fetchPerformance} isRefreshing={loading} />

      {/* Distinction Guide Box */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* A. Curriculum Gap */}
        <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/60 text-xs space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
              A
            </div>
            <span className="font-bold text-indigo-950 text-sm">
              Lỗ Hổng Giáo Trình (Curriculum Gap)
            </span>
          </div>
          <p className="text-slate-600 leading-relaxed">
            Hệ thống <strong>chưa cung cấp đủ học liệu chuẩn</strong> (thiếu bài giảng lý thuyết, thiếu bài tập thực hành theo chuẩn CEFR/HSK/TOCFL).
          </p>
          <div className="p-2 bg-white/80 rounded-lg text-indigo-900 font-medium text-[11px]">
            ➜ Hướng giải quyết: Biên soạn bài học mới, bổ sung bài đọc/nghe chuẩn hóa.
          </div>
        </div>

        {/* B. Learner Performance Gap */}
        <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/60 text-xs space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-lg bg-amber-600 text-white flex items-center justify-center font-bold">
              B
            </div>
            <span className="font-bold text-amber-950 text-sm">
              Lỗ Hổng Tiếp Thu Học Viên (Learner Performance Gap)
            </span>
          </div>
          <p className="text-slate-600 leading-relaxed">
            Học liệu <strong>đã được xuất bản đầy đủ</strong> nhưng học viên vẫn liên tục làm sai (&gt; 35% tỷ lệ trượt, từ vựng SRS báo quên liên tục).
          </p>
          <div className="p-2 bg-white/80 rounded-lg text-amber-900 font-medium text-[11px]">
            ➜ Hướng giải quyết: Đơn giản hóa giải thích, thêm cẩm nang phân tích lỗi sai và bài tập phân hóa.
          </div>
        </div>
      </div>

      {/* Language Filter */}
      <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200/80 shadow-xs">
        <span className="text-xs font-semibold text-slate-700">Lọc theo chương trình ngôn ngữ:</span>
        <div className="flex items-center gap-2">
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
            🇩🇪 Tiếng Đức
          </Button>
          <Button
            size="sm"
            variant={language === "zh" ? "default" : "outline"}
            onClick={() => setLanguage("zh")}
            className="text-xs h-7"
          >
            🇨🇳 Tiếng Trung
          </Button>
        </div>
      </div>

      {/* Performance Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((m) => {
          const isHighFailure = m.failureRate >= 35;

          return (
            <Card
              key={`${m.language}_${m.level}_${m.skill}`}
              className={`p-4 bg-white border transition-all ${
                isHighFailure ? "border-amber-300 hover:border-amber-400" : "border-slate-200 hover:border-indigo-300"
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-slate-900 capitalize">{m.skill}</span>
                    <Badge variant="outline" className="text-[10px] font-bold">
                      {m.language === "de" ? "🇩🇪" : "🇨🇳"} {m.level}
                    </Badge>
                  </div>
                  <span className="text-[11px] text-slate-500">{m.attemptsCount} lượt làm bài thi/kiểm tra</span>
                </div>

                <Badge
                  className={`text-[10px] font-bold ${
                    isHighFailure ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  Sai sót: {m.failureRate}%
                </Badge>
              </div>

              {/* Average Score & Abandonment */}
              <div className="space-y-2 mb-3">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-600 mb-1">
                    <span>Điểm trung bình học viên</span>
                    <strong className="text-slate-900">{m.averageScore}/100</strong>
                  </div>
                  <Progress value={m.averageScore} className="h-1.5" />
                </div>

                <div className="flex justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                  <span>Tỷ lệ bỏ dở bài thi:</span>
                  <span className="font-semibold text-slate-700">{m.abandonmentRate}%</span>
                </div>
              </div>

              {/* Top Problem Topics with Diagnosis */}
              {m.topProblemTopics && m.topProblemTopics.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide block">
                    Chuyên đề gặp khó khăn nhất:
                  </span>
                  {m.topProblemTopics.map((p, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded bg-slate-50 border border-slate-100 text-[11px] space-y-1"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-slate-900">{p.topic}</span>
                        <span className="text-red-600 font-semibold">{p.failureRate}% lỗi</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Badge
                          className={`text-[9px] px-1 py-0 ${
                            p.diagnosis === "learner_performance_gap"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-indigo-100 text-indigo-800"
                          }`}
                        >
                          {p.diagnosis === "learner_performance_gap"
                            ? "Khó khăn tiếp thu"
                            : "Thiếu bài giảng chuẩn"}
                        </Badge>
                        <span className="text-[10px] text-slate-500">
                          {p.hasCurriculumContent ? "Đã có đủ bài tập" : "Chưa đủ bài tập"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

