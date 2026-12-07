"use client";

import Link from "next/link";
import { Target } from "lucide-react";
import {
  GOAL_MINUTES_OPTIONS,
  type StudyPlanState,
} from "@/lib/dashboard/dashboard-selectors";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StudyGoalCardProps {
  studyPlan: StudyPlanState;
  savingGoal: boolean;
  onChangeDailyGoal: (minutes: number) => void;
}

export function StudyGoalCard({
  studyPlan,
  savingGoal,
  onChangeDailyGoal,
}: StudyGoalCardProps) {
  return (
    <section aria-labelledby="dashboard-goal-heading">
      <Card className="border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <CardHeader className="p-5 pb-3 border-b border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <CardTitle
              id="dashboard-goal-heading"
              className="text-sm font-bold text-slate-900 flex items-center gap-2"
            >
              <Target className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
              <span>Mục tiêu mỗi ngày</span>
            </CardTitle>
            <Link
              href="/study-plan"
              className="text-xs font-semibold text-primary hover:underline shrink-0"
            >
              Kế hoạch học →
            </Link>
          </div>
        </CardHeader>

        <CardContent className="p-5 space-y-4">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block mb-2">
              Thời lượng cam kết {savingGoal ? "(Đang lưu...)" : ""}:
            </span>
            <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Chọn mục tiêu phút mỗi ngày">
              {GOAL_MINUTES_OPTIONS.map((mins) => {
                const selected = studyPlan.dailyMinutes === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    aria-pressed={selected}
                    disabled={savingGoal}
                    onClick={() => onChangeDailyGoal(mins)}
                    className={`rounded-lg py-2 text-xs font-bold border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                      selected
                        ? "bg-primary text-white border-primary shadow-2xs"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {mins}p
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 text-xs pt-2.5 border-t border-slate-100">
            <div className="flex items-center justify-between text-slate-600">
              <span>Bài học đề xuất</span>
              <span className="font-bold text-slate-900">
                {studyPlan.dailyMinutes >= 20 ? "2 bài / ngày" : "1 bài / ngày"}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Ôn từ vựng SRS</span>
              <span className="font-bold text-slate-900">
                {studyPlan.dailyMinutes >= 20 ? "20 từ / ngày" : "10 từ / ngày"}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Luyện Nghe / Thực hành</span>
              <span className="font-bold text-slate-900">1 phiên / ngày</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
