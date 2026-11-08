"use client";

import { useEffect, useState } from "react";
import { CurriculumHeader } from "@/components/admin/curriculum/CurriculumHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Settings,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  Sliders,
  AlertTriangle,
} from "lucide-react";
import { CurriculumIntelligenceSettings } from "@/types";

export default function CurriculumSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [settings, setSettings] = useState<CurriculumIntelligenceSettings>({
    analysisSchedule: "weekly",
    autoResearchOnConfirmedGap: true,
    minQualityThreshold: 85,
    minConfidenceThreshold: 75,
    weights: {
      importanceWeight: 0.35,
      coverageWeight: 0.30,
      failureRateWeight: 0.20,
      examRelevanceWeight: 0.15,
    },
  });

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/curriculum/settings");
      const data = await res.json();
      if (data.success && data.settings) {
        setSettings(data.settings);
      }
    } catch (e) {
      console.error("Failed to load settings:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/curriculum/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback("Cập nhật cấu hình thành công!");
        setTimeout(() => setFeedback(null), 4000);
      } else {
        setFeedback("Lỗi: " + (data.error || "Không thể lưu"));
      }
    } catch (e: any) {
      setFeedback("Lỗi mạng khi lưu cấu hình");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <CurriculumHeader />

      <Card className="p-6 bg-white border-slate-200/80 shadow-xs space-y-6 max-w-4xl">
        <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Settings className="h-5 w-5 text-indigo-600" />
              Cấu Hình Hệ Thống Kiểm Định Giáo Trình (Engine Settings)
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Điều chỉnh tần suất tự động rà soát, trọng số công thức tính mức ưu tiên và điều kiện khởi tạo tác vụ AI Research.
            </p>
          </div>

          <Button
            onClick={handleSave}
            disabled={saving}
            className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            {saving ? "Đang lưu..." : "Lưu cấu hình"}
          </Button>
        </div>

        {feedback && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>{feedback}</span>
          </div>
        )}

        {/* 1. Automated Analysis Schedule (Section 11) */}
        <div className="space-y-3">
          <span className="text-xs font-bold text-slate-900 uppercase tracking-wide block">
            1. Tần suất rà soát tự động (Analysis Schedule)
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: "manual", title: "Thủ công (Manual)", desc: "Chỉ chạy khi quản trị viên bấm 'Chạy kiểm định ngay'" },
              { id: "weekly", title: "Hàng tuần (Weekly)", desc: "Tự động rà soát định kỳ vào thứ Hai hàng tuần" },
              { id: "monthly", title: "Hàng tháng (Monthly Audit)", desc: "Kiểm định toàn diện hàng tháng và lập báo cáo" },
            ].map((item) => (
              <label
                key={item.id}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                  settings.analysisSchedule === item.id
                    ? "border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-500"
                    : "border-slate-200 hover:border-slate-300 bg-white"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-900">{item.title}</span>
                    <input
                      type="radio"
                      name="schedule"
                      checked={settings.analysisSchedule === item.id}
                      onChange={() => setSettings({ ...settings, analysisSchedule: item.id as any })}
                      className="text-indigo-600 focus:ring-indigo-500"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">{item.desc}</p>
                </div>
              </label>
            ))}
          </div>

          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Nguyên tắc an toàn:</strong> Phiên kiểm định tự động theo lịch định kỳ chỉ thực hiện phân tích và ghi nhận lỗ hổng,
              <em> tuyệt đối không tự động xuất bản nội dung</em> mà luôn yêu cầu quản trị viên phê duyệt.
            </span>
          </div>
        </div>

        {/* 2. AI Research Integration Trigger (Section 9) */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <span className="text-xs font-bold text-slate-900 uppercase tracking-wide block">
            2. Kết nối tự động với AI Learning Research Engine
          </span>

          <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer">
            <div>
              <span className="text-xs font-bold text-slate-900 block">
                Tự động khởi tạo tác vụ AI Research khi xác nhận lỗ hổng
              </span>
              <span className="text-[11px] text-slate-500">
                Khi quản trị viên chuyển trạng thái lỗ hổng sang "Confirmed", hệ thống tự động tìm kiếm nguồn học liệu xác thực (Goethe/DW/Hanban/TOCFL).
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.autoResearchOnConfirmedGap}
              onChange={(e) => setSettings({ ...settings, autoResearchOnConfirmedGap: e.target.checked })}
              className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500"
            />
          </label>
        </div>

        {/* 3. Priority Calculation Weights (Section 6) */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <span className="text-xs font-bold text-slate-900 uppercase tracking-wide block">
            3. Trọng số tính toán mức ưu tiên lỗ hổng (Priority Weights)
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1.5 p-3 rounded-xl border border-slate-100 bg-slate-50">
              <div className="flex justify-between items-center">
                <span className="text-slate-700 font-semibold">Tầm quan trọng mục tiêu (Importance):</span>
                <span className="font-bold text-indigo-600">{settings.weights.importanceWeight * 100}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.6"
                step="0.05"
                value={settings.weights.importanceWeight}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    weights: { ...settings.weights, importanceWeight: parseFloat(e.target.value) },
                  })
                }
                className="w-full"
              />
            </div>

            <div className="space-y-1.5 p-3 rounded-xl border border-slate-100 bg-slate-50">
              <div className="flex justify-between items-center">
                <span className="text-slate-700 font-semibold">Độ thiếu hụt giáo trình (Coverage Deficit):</span>
                <span className="font-bold text-indigo-600">{settings.weights.coverageWeight * 100}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.6"
                step="0.05"
                value={settings.weights.coverageWeight}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    weights: { ...settings.weights, coverageWeight: parseFloat(e.target.value) },
                  })
                }
                className="w-full"
              />
            </div>

            <div className="space-y-1.5 p-3 rounded-xl border border-slate-100 bg-slate-50">
              <div className="flex justify-between items-center">
                <span className="text-slate-700 font-semibold">Tỷ lệ sai sót của học viên (Failure Rate):</span>
                <span className="font-bold text-indigo-600">{settings.weights.failureRateWeight * 100}%</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.5"
                step="0.05"
                value={settings.weights.failureRateWeight}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    weights: { ...settings.weights, failureRateWeight: parseFloat(e.target.value) },
                  })
                }
                className="w-full"
              />
            </div>

            <div className="space-y-1.5 p-3 rounded-xl border border-slate-100 bg-slate-50">
              <div className="flex justify-between items-center">
                <span className="text-slate-700 font-semibold">Trọng tâm thi cử quốc tế (Exam Relevance):</span>
                <span className="font-bold text-indigo-600">{settings.weights.examRelevanceWeight * 100}%</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.4"
                step="0.05"
                value={settings.weights.examRelevanceWeight}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    weights: { ...settings.weights, examRelevanceWeight: parseFloat(e.target.value) },
                  })
                }
                className="w-full"
              />
            </div>
          </div>
        </div>

        {/* 4. Minimum Quality & Confidence Thresholds */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <span className="text-xs font-bold text-slate-900 uppercase tracking-wide block">
            4. Ngưỡng chất lượng & Độ tin cậy tối thiểu
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <label className="text-slate-700 font-semibold block">
                Ngưỡng điểm kiểm định chất lượng để nghiệm thu (&ge;):
              </label>
              <input
                type="number"
                min="70"
                max="100"
                value={settings.minQualityThreshold}
                onChange={(e) => setSettings({ ...settings, minQualityThreshold: parseInt(e.target.value) || 85 })}
                className="w-full p-2 rounded-lg border border-slate-300 text-xs"
              />
              <span className="text-[10px] text-slate-400">
                Nội dung phải đạt tối thiểu mức điểm này mới được nghiệm thu giải quyết lỗ hổng.
              </span>
            </div>

            <div className="space-y-1">
              <label className="text-slate-700 font-semibold block">
                Độ tin cậy chứng cứ tối thiểu để phân loại Critical/High (&ge;):
              </label>
              <input
                type="number"
                min="50"
                max="100"
                value={settings.minConfidenceThreshold}
                onChange={(e) => setSettings({ ...settings, minConfidenceThreshold: parseInt(e.target.value) || 75 })}
                className="w-full p-2 rounded-lg border border-slate-300 text-xs"
              />
              <span className="text-[10px] text-slate-400">
                Độ tin cậy của thuật toán phát hiện lỗ hổng trước khi cảnh báo cấp bách.
              </span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

