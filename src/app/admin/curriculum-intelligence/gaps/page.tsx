"use client";

import { useEffect, useState } from "react";
import { CurriculumHeader } from "@/components/admin/curriculum/CurriculumHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sparkles,
  Search,
  Filter,
  UserCheck,
  Eye,
  History,
  FileSpreadsheet,
  Clock,
  ShieldCheck,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import {
  CurriculumGap,
  GapWorkflowStatus,
  GapPriority,
  GapClassification,
  LanguageCode,
} from "@/types";

export default function CurriculumGapsPage() {
  const [loading, setLoading] = useState(true);
  const [gaps, setGaps] = useState<CurriculumGap[]>([]);
  const [language, setLanguage] = useState<LanguageCode | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [classificationFilter, setClassificationFilter] = useState<string>("all");
  const [searchKeyword, setSearchKeyword] = useState<string>("");

  const [selectedGap, setSelectedGap] = useState<CurriculumGap | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const fetchGaps = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (language !== "all") params.append("language", language);
      if (priorityFilter !== "all") params.append("priority", priorityFilter);
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (classificationFilter !== "all") params.append("classification", classificationFilter);

      const res = await fetch(`/api/curriculum/gaps?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setGaps(data.gaps || []);
        if (selectedGap) {
          const updated = data.gaps.find((g: CurriculumGap) => g.id === selectedGap.id);
          if (updated) setSelectedGap(updated);
        }
      }
    } catch (e) {
      console.error("Failed to load gaps:", e);
    } finally {
      setLoading(false);
    }
  };

  const loadGapDetails = async (gap: CurriculumGap) => {
    setSelectedGap(gap);
    setActionFeedback(null);
    try {
      const res = await fetch(`/api/curriculum/gaps/${gap.id}`);
      const data = await res.json();
      if (data.success) {
        setHistory(data.history || []);
      }
    } catch (e) {
      console.error("Failed to load gap details:", e);
    }
  };

  useEffect(() => {
    fetchGaps();
  }, [language, priorityFilter, statusFilter, classificationFilter]);

  // Execute Workflow Action
  const handleWorkflowAction = async (action: string, payload: any = {}) => {
    if (!selectedGap) return;
    setActionLoading(true);
    setActionFeedback(null);

    try {
      const res = await fetch(`/api/curriculum/gaps/${selectedGap.id}/workflow`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...payload }),
      });
      const data = await res.json();

      if (data.success) {
        setActionFeedback({ success: true, message: data.message || "Thao tác thành công" });
        await fetchGaps();
        if (data.gap) setSelectedGap(data.gap);
      } else {
        setActionFeedback({
          success: false,
          message: data.message || data.error || "Thao tác không thành công",
        });
        if (data.details) {
          setActionFeedback({
            success: false,
            message: `${data.message}: ${data.details}`,
          });
        }
      }
    } catch (e: any) {
      setActionFeedback({ success: false, message: e.message || "Lỗi mạng" });
    } finally {
      setActionLoading(false);
    }
  };

  const filteredGaps = gaps.filter((gap) => {
    if (!searchKeyword) return true;
    const lower = searchKeyword.toLowerCase();
    return (
      gap.title.toLowerCase().includes(lower) ||
      gap.topic.toLowerCase().includes(lower) ||
      gap.gapCode.toLowerCase().includes(lower) ||
      gap.level.toLowerCase().includes(lower)
    );
  });

  return (
    <div className="space-y-6">
      <CurriculumHeader onRefresh={fetchGaps} isRefreshing={loading} />

      {/* Filter Toolbar */}
      <Card className="p-4 bg-white border-slate-200/80 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm kiếm lỗ hổng theo tiêu đề, chuyên đề, mã định danh..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as any)}
              className="text-xs rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 focus:outline-none"
            >
              <option value="all">Tất cả ngôn ngữ</option>
              <option value="de">🇩🇪 Tiếng Đức</option>
              <option value="zh">🇨🇳 Tiếng Trung</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="text-xs rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 focus:outline-none"
            >
              <option value="all">Mọi mức độ ưu tiên</option>
              <option value="critical">Critical (Cấp bách)</option>
              <option value="high">High (Cao)</option>
              <option value="medium">Medium (Trung bình)</option>
              <option value="low">Low (Thấp)</option>
            </select>

            <select
              value={classificationFilter}
              onChange={(e) => setClassificationFilter(e.target.value)}
              className="text-xs rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 focus:outline-none"
            >
              <option value="all">Mọi phân loại</option>
              <option value="curriculum_gap">Lỗ hổng giáo trình (Thiếu học liệu)</option>
              <option value="learner_performance_gap">Lỗ hổng tiếp thu học viên (Sai sót cao)</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 focus:outline-none"
            >
              <option value="all">Mọi trạng thái quy trình</option>
              <option value="new">Mới phát hiện (New)</option>
              <option value="confirmed">Đã xác nhận (Confirmed)</option>
              <option value="proposed">Đã đề xuất kế hoạch (Proposed)</option>
              <option value="approved">Đã phê duyệt (Approved)</option>
              <option value="in_development">Đang biên soạn (In Development)</option>
              <option value="resolved">Đã nghiệm thu (Resolved)</option>
              <option value="rejected">Đã từ chối (Rejected)</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Main Grid: Gaps List & Detailed Action Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Gaps List */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>
              Tìm thấy <strong>{filteredGaps.length}</strong> lỗ hổng được ghi nhận
            </span>
          </div>

          <div className="space-y-3">
            {filteredGaps.map((gap) => {
              const isSelected = selectedGap?.id === gap.id;
              const isCritical = gap.priority === "critical";
              const isHigh = gap.priority === "high";

              return (
                <div
                  key={gap.id}
                  onClick={() => loadGapDetails(gap)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer bg-white ${
                    isSelected
                      ? "border-indigo-500 ring-2 ring-indigo-500/10 shadow-sm"
                      : "border-slate-200/80 hover:border-indigo-200 shadow-xs"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{gap.title}</span>
                        <Badge
                          className={`text-[10px] uppercase font-bold ${
                            isCritical
                              ? "bg-red-600 text-white"
                              : isHigh
                              ? "bg-amber-500 text-white"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {gap.priority}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={`text-[10px] ${
                            gap.classification === "learner_performance_gap"
                              ? "border-amber-400 text-amber-800 bg-amber-50"
                              : "border-indigo-300 text-indigo-800 bg-indigo-50"
                          }`}
                        >
                          {gap.classification === "learner_performance_gap"
                            ? "Tiếp thu học viên"
                            : "Thiếu học liệu"}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-slate-500">
                        <span>{gap.language === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}</span>
                        <span>•</span>
                        <span className="font-semibold text-slate-700">
                          {gap.framework.toUpperCase()} {gap.level}
                        </span>
                        <span>•</span>
                        <span className="capitalize">{gap.skill}</span>
                        <span>•</span>
                        <span className="font-mono text-slate-400">{gap.gapCode}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <Badge className="bg-slate-100 text-slate-700 text-[10px] font-semibold">
                        {gap.status}
                      </Badge>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-3">
                    {gap.descriptionVi}
                  </p>

                  <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100 text-slate-500">
                    <div className="flex items-center gap-3">
                      <span>
                        Độ phủ hiện tại:{" "}
                        <strong
                          className={
                            gap.evidence.currentCoverageScore >= 80 ? "text-emerald-600" : "text-red-600"
                          }
                        >
                          {gap.evidence.currentCoverageScore}%
                        </strong>
                      </span>
                      {gap.evidence.studentPerformanceMetrics && (
                        <span>
                          Tỷ lệ sai sót:{" "}
                          <strong className="text-amber-600">
                            {gap.evidence.studentPerformanceMetrics.failureRate}%
                          </strong>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-indigo-600 font-semibold hover:underline">
                      <span>Chi tiết & Thao tác</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column (1 Col): Detail & Workflow Action Center */}
        <div>
          {selectedGap ? (
            <Card className="p-5 bg-white border-slate-200/80 shadow-xs space-y-4 sticky top-6">
              {/* Header */}
              <div className="pb-3 border-b border-slate-100 space-y-1">
                <div className="flex items-center justify-between">
                  <Badge className="text-[10px] uppercase font-bold bg-indigo-100 text-indigo-800">
                    {selectedGap.gapCode}
                  </Badge>
                  <Badge className="bg-slate-800 text-white text-[10px] capitalize">
                    {selectedGap.status}
                  </Badge>
                </div>
                <h3 className="text-sm font-bold text-slate-900 leading-snug">
                  {selectedGap.title}
                </h3>
              </div>

              {/* Feedback Alert */}
              {actionFeedback && (
                <div
                  className={`p-3 rounded-lg text-xs leading-relaxed ${
                    actionFeedback.success
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : "bg-red-50 text-red-800 border border-red-200"
                  }`}
                >
                  {actionFeedback.message}
                </div>
              )}

              {/* Priority Calculation Breakdown */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1.5">
                <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wide">
                  Công thức tính điểm ưu tiên (Priority Justification)
                </span>
                <p className="text-[11px] text-slate-600 leading-relaxed font-mono">
                  {selectedGap.priorityJustification}
                </p>
                <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1">
                  <span>Độ tin cậy chứng cứ: <strong>{selectedGap.confidence}%</strong></span>
                  <span>Mức ưu tiên đề xuất: <strong className="text-red-600 uppercase">{selectedGap.calculatedPriority}</strong></span>
                </div>
              </div>

              {/* Acceptance Criteria Checklist (Section 10) */}
              <div className="space-y-2 text-xs">
                <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wide">
                  Tiêu chuẩn nghiệm thu giải quyết (Acceptance Criteria)
                </span>
                <div className="p-3 rounded-xl bg-indigo-50/40 border border-indigo-100 space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Bài giảng xuất bản:</span>
                    <span className="font-semibold text-slate-900">
                      {selectedGap.acceptanceCriteria.currentStatus.lessonsPublished} / {selectedGap.acceptanceCriteria.requiredLessonsPublished}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Bài tập luyện tập xuất bản:</span>
                    <span className="font-semibold text-slate-900">
                      {selectedGap.acceptanceCriteria.currentStatus.practicePublished} / {selectedGap.acceptanceCriteria.requiredPracticePublished}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Bài kiểm tra / Đề thi:</span>
                    <span className="font-semibold text-slate-900">
                      {selectedGap.acceptanceCriteria.currentStatus.assessmentPublished} / {selectedGap.acceptanceCriteria.requiredAssessmentPublished}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Điểm kiểm định chất lượng tối thiểu:</span>
                    <span className="font-semibold text-slate-900">
                      &ge; {selectedGap.acceptanceCriteria.minQualityScore} điểm
                    </span>
                  </div>
                </div>
              </div>

              {/* Recommended Content */}
              <div className="space-y-1 text-xs">
                <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wide">
                  Khuyến nghị phát triển nội dung
                </span>
                <p className="text-[11px] text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  {selectedGap.recommendedNewContentVi}
                </p>
              </div>

              {/* Workflow Actions Button Grid (Section 8) */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <span className="text-[11px] font-bold text-slate-700 block">Thao tác xử lý quản trị:</span>

                <div className="grid grid-cols-2 gap-2">
                  {selectedGap.status === "new" && (
                    <Button
                      size="sm"
                      onClick={() => handleWorkflowAction("status_change", { newStatus: "confirmed" })}
                      disabled={actionLoading}
                      className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white"
                    >
                      Xác nhận lỗ hổng
                    </Button>
                  )}

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleWorkflowAction("generate_content_plan")}
                    disabled={actionLoading}
                    className="text-xs border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                  >
                    <Sparkles className="h-3.5 w-3.5 mr-1 text-indigo-600" />
                    Tạo đề xuất AI
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleWorkflowAction("start_ai_research")}
                    disabled={actionLoading}
                    className="text-xs border-purple-200 text-purple-700 hover:bg-purple-50"
                  >
                    Khởi động Research
                  </Button>

                  {selectedGap.status !== "resolved" && (
                    <Button
                      size="sm"
                      onClick={() => handleWorkflowAction("verify_and_resolve", { qualityScore: 92 })}
                      disabled={actionLoading}
                      className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                      Nghiệm thu hoàn tất
                    </Button>
                  )}

                  {selectedGap.status !== "rejected" && selectedGap.status !== "resolved" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        handleWorkflowAction("status_change", {
                          newStatus: "rejected",
                          rejectionReason: "Quản trị viên đánh giá mục tiêu này không bắt buộc trong đợt này.",
                        })
                      }
                      disabled={actionLoading}
                      className="text-xs text-red-600 hover:bg-red-50"
                    >
                      Từ chối
                    </Button>
                  )}
                </div>
              </div>

              {/* History Timeline */}
              {history.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                    <History className="h-3.5 w-3.5 text-slate-400" />
                    Nhật ký xử lý (Audit History):
                  </span>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto text-[10px] text-slate-500">
                    {history.map((h: any) => (
                      <div key={h.id} className="p-2 bg-slate-50 rounded border border-slate-100">
                        <div className="flex justify-between items-center text-slate-700 font-semibold mb-0.5">
                          <span>{h.action}</span>
                          <span className="text-[9px] text-slate-400">
                            {new Date(h.timestamp).toLocaleTimeString("vi-VN")}
                          </span>
                        </div>
                        <p className="text-slate-600">{h.notes}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          ) : (
            <div className="p-8 rounded-xl border border-dashed border-slate-300 text-center text-slate-400 text-xs">
              <Eye className="h-6 w-6 mx-auto mb-2 text-slate-300" />
              Chọn một lỗ hổng trong danh sách bên trái để kiểm tra chứng cứ và thực hiện quy trình xử lý.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

