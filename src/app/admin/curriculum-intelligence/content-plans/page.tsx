"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { CurriculumHeader } from "@/components/admin/curriculum/CurriculumHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  ListOrdered,
} from "lucide-react";
import { CurriculumContentPlan } from "@/types";

function CurriculumContentPlansInner() {
  const searchParams = useSearchParams();
  const selectedParam = searchParams.get("selected");
  const gapIdParam = searchParams.get("gapId");

  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState<CurriculumContentPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<CurriculumContentPlan | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const fetchPlans = useCallback(async () => {
    setLoading(true);
    try {
      const url = `/api/curriculum/content-plans${gapIdParam ? `?gapId=${gapIdParam}` : ""}`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setPlans(data.plans || []);
        if (data.plans.length > 0) {
          if (selectedParam) {
            const match = data.plans.find((p: any) => p.id === selectedParam);
            setSelectedPlan(match || data.plans[0]);
          } else {
            setSelectedPlan(data.plans[0]);
          }
        }
      }
    } catch (e) {
      console.error("Failed to load content plans:", e);
    } finally {
      setLoading(false);
    }
  }, [gapIdParam, selectedParam]);

  useEffect(() => {
    void fetchPlans();
  }, [fetchPlans]);

  const handleUpdateStatus = async (planId: string, status: string) => {
    try {
      const res = await fetch(`/api/curriculum/content-plans/${planId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) {
        setActionFeedback(`Đã cập nhật trạng thái kế hoạch sang: ${status}`);
        await fetchPlans();
        if (selectedPlan && selectedPlan.id === planId) {
          setSelectedPlan({ ...selectedPlan, status: status as any });
        }
        setTimeout(() => setActionFeedback(null), 4000);
      }
    } catch {
      setActionFeedback("Lỗi khi cập nhật kế hoạch");
    }
  };

  return (
    <div className="space-y-6">
      <CurriculumHeader onRefresh={fetchPlans} isRefreshing={loading} />

      {/* Main Grid: Plan List (Left) and Detailed Step-by-Step Sequence (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (1 Col): Plan Cards List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>Danh sách <strong>{plans.length}</strong> kế hoạch biên soạn AI</span>
          </div>

          <div className="space-y-2.5">
            {plans.map((plan) => {
              const isSelected = selectedPlan?.id === plan.id;

              return (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer bg-white ${
                    isSelected
                      ? "border-indigo-500 ring-2 ring-indigo-500/10 shadow-sm"
                      : "border-slate-200/80 hover:border-indigo-200 shadow-sm"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <span className="text-xs font-bold text-slate-900 leading-snug">
                      {plan.title}
                    </span>
                    <Badge
                      className={`text-[10px] uppercase font-semibold shrink-0 ${
                        plan.status === "approved"
                          ? "bg-emerald-100 text-emerald-800"
                          : plan.status === "completed"
                          ? "bg-purple-100 text-purple-800"
                          : "bg-indigo-100 text-indigo-800"
                      }`}
                    >
                      {plan.status}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-slate-500 mb-2">
                    <span>{plan.language === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}</span>
                    <span>•</span>
                    <span className="font-semibold text-slate-700">{plan.level}</span>
                    <span>•</span>
                    <span>{plan.suggestedLearningSequence.length} bước triển khai</span>
                  </div>

                  <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                    {plan.reasonForRecommendation}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column (2 Cols): Detailed Content Plan Proposal */}
        <div className="lg:col-span-2">
          {selectedPlan ? (
            <Card className="p-6 bg-white border-slate-200/80 shadow-sm space-y-6">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-indigo-600 text-white text-[10px] font-bold uppercase">
                      {selectedPlan.framework.toUpperCase()} {selectedPlan.level}
                    </Badge>
                    <span className="text-xs font-semibold text-slate-500">
                      Ngôn ngữ: {selectedPlan.language === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}
                    </span>
                    <Badge variant="outline" className="text-[10px]">
                      Trạng thái: {selectedPlan.status}
                    </Badge>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">{selectedPlan.title}</h2>
                  <p className="text-xs text-slate-500">Chuyên đề: <strong>{selectedPlan.subject}</strong></p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {selectedPlan.status !== "approved" && (
                    <Button
                      size="sm"
                      onClick={() => handleUpdateStatus(selectedPlan.id, "approved")}
                      className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Phê duyệt kế hoạch
                    </Button>
                  )}
                  {selectedPlan.status === "approved" && (
                    <Button
                      size="sm"
                      onClick={() => handleUpdateStatus(selectedPlan.id, "in_development")}
                      className="text-xs bg-purple-600 hover:bg-purple-700 text-white font-semibold"
                    >
                      Bắt đầu biên soạn
                    </Button>
                  )}
                </div>
              </div>

              {actionFeedback && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800">
                  {actionFeedback}
                </div>
              )}

              {/* Rationale & Supporting Evidence */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                  <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wide">
                    Động cơ sư phạm (Pedagogical Rationale)
                  </span>
                  <p className="text-slate-600 leading-relaxed">
                    {selectedPlan.reasonForRecommendation}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-indigo-50/40 border border-indigo-100 space-y-1.5">
                  <span className="font-bold text-indigo-900 block text-[11px] uppercase tracking-wide">
                    Trọng tâm thi cử & Chuẩn khảo thí
                  </span>
                  <p className="text-slate-700 leading-relaxed">
                    {selectedPlan.suggestedExaminationRelevance}
                  </p>
                </div>
              </div>

              {/* Estimated Content Quantity Config */}
              <div className="space-y-2 text-xs">
                <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wide">
                  Định mức học liệu dự kiến (Content Quantity)
                </span>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-center">
                    <span className="text-base font-extrabold text-indigo-600 block">
                      {selectedPlan.estimatedContentQuantity.lessons}
                    </span>
                    <span className="text-[10px] text-slate-500">Bài giảng</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-center">
                    <span className="text-base font-extrabold text-indigo-600 block">
                      {selectedPlan.estimatedContentQuantity.explanations}
                    </span>
                    <span className="text-[10px] text-slate-500">Bài giải thích</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-center">
                    <span className="text-base font-extrabold text-indigo-600 block">
                      {selectedPlan.estimatedContentQuantity.practiceQuestions}
                    </span>
                    <span className="text-[10px] text-slate-500">Câu hỏi luyện</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-center">
                    <span className="text-base font-extrabold text-indigo-600 block">
                      {selectedPlan.estimatedContentQuantity.dialoguesOrPassages}
                    </span>
                    <span className="text-[10px] text-slate-500">Hội thoại/Đoạn văn</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-center">
                    <span className="text-base font-extrabold text-indigo-600 block">
                      {selectedPlan.estimatedContentQuantity.flashcards}
                    </span>
                    <span className="text-[10px] text-slate-500">Thẻ từ vựng SRS</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-center">
                    <span className="text-base font-extrabold text-indigo-600 block">
                      {selectedPlan.estimatedContentQuantity.assessments}
                    </span>
                    <span className="text-[10px] text-slate-500">Mini Test</span>
                  </div>
                </div>
              </div>

              {/* Step-by-Step Suggested Learning Sequence */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <ListOrdered className="h-4 w-4 text-indigo-600" />
                  <span className="text-sm font-bold text-slate-900">
                    Lộ trình học tập chi tiết (Suggested Learning Sequence)
                  </span>
                </div>

                <div className="space-y-2.5">
                  {selectedPlan.suggestedLearningSequence.map((step) => (
                    <div
                      key={step.stepOrder}
                      className="p-3.5 rounded-xl border border-slate-200/80 bg-white hover:border-indigo-200 transition-colors space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="h-5 w-5 rounded-full bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center">
                            {step.stepOrder}
                          </span>
                          <span className="text-xs font-bold text-slate-900">{step.title}</span>
                        </div>
                        <Badge variant="outline" className="text-[9px] uppercase font-mono text-slate-500">
                          {step.type}
                        </Badge>
                      </div>

                      <p className="text-xs text-slate-600 pl-7 leading-relaxed">
                        {step.descriptionVi}
                      </p>

                      {step.keyPoints && step.keyPoints.length > 0 && (
                        <div className="pl-7 flex flex-wrap gap-1.5 pt-1">
                          {step.keyPoints.map((kp, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium"
                            >
                              • {kp}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Verified Sources & Effort Estimation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100 text-xs">
                <div className="space-y-1.5">
                  <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wide">
                    Nguồn tham chiếu xác thực (Verified Authorities):
                  </span>
                  <div className="space-y-1">
                    {selectedPlan.recommendedSources.map((s, idx) => (
                      <div key={idx} className="p-2 rounded bg-slate-50 border border-slate-100 flex items-center justify-between text-[11px]">
                        <div>
                          <span className="font-semibold text-slate-900 block">{s.sourceName}</span>
                          <span className="text-[10px] text-slate-500">{s.institution}</span>
                        </div>
                        <Badge className="bg-emerald-100 text-emerald-800 text-[9px]">{s.trustTier}</Badge>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wide">
                    Ước lượng công sức biên soạn (Development Effort):
                  </span>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px] space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Thời gian ước tính:</span>
                      <strong className="text-indigo-600">{selectedPlan.estimatedDevelopmentEffort.hours} giờ biên soạn</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Độ phức tạp:</span>
                      <strong className="capitalize text-slate-800">{selectedPlan.estimatedDevelopmentEffort.complexity}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Nhân sự cần thiết:</span>
                      <span className="text-slate-700">{selectedPlan.estimatedDevelopmentEffort.requiredRoles.join(", ")}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ) : (
            <div className="p-12 rounded-xl border border-dashed border-slate-300 text-center text-slate-400 text-xs">
              Chọn một kế hoạch bên trái để xem toàn bộ 10 bước sư phạm và đề xuất chi tiết.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CurriculumContentPlansPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-slate-500">
          Đang tải kế hoạch biên soạn học liệu...
        </div>
      }
    >
      <CurriculumContentPlansInner />
    </Suspense>
  );
}

