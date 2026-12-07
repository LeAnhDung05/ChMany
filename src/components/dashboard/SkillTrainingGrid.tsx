"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookOpenText,
  Headphones,
  Mic,
  PenTool,
  type LucideIcon,
} from "lucide-react";
import type { LanguageCode } from "@/types";
import type { SkillReadinessMetric } from "@/lib/analytics/learner-analytics-engine";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

interface SkillTrainingGridProps {
  activeLanguage: LanguageCode;
  currentLevel: string;
  skillMetrics: SkillReadinessMetric[];
  weakestSkill: SkillReadinessMetric | null;
  isLoading: boolean;
}

interface SkillCardDef {
  key: SkillReadinessMetric["skill"];
  titleVi: string;
  descriptionDe: string;
  descriptionZh: string;
  hrefBase: string;
  icon: LucideIcon;
  iconTone: string;
}

const FOUR_SKILLS: SkillCardDef[] = [
  {
    key: "listening",
    titleVi: "Luyện Nghe",
    descriptionDe: "Nghe hiểu hội thoại & thông báo chuẩn CEFR",
    descriptionZh: "Nghe hội thoại, thanh điệu & đề nghe HSK",
    hrefBase: "/listening",
    icon: Headphones,
    iconTone: "bg-blue-50 text-blue-600",
  },
  {
    key: "speaking",
    titleVi: "Luyện Nói",
    descriptionDe: "Luyện phát âm, phản xạ câu & thu âm đánh giá",
    descriptionZh: "Luyện phát âm Pinyin, thanh điệu & hội thoại",
    hrefBase: "/speaking",
    icon: Mic,
    iconTone: "bg-purple-50 text-purple-600",
  },
  {
    key: "reading",
    titleVi: "Luyện Đọc",
    descriptionDe: "Đọc hiểu văn bản, email & dạng bài Goethe/telc",
    descriptionZh: "Đọc hiểu đoạn văn Hán tự & câu hỏi trắc nghiệm",
    hrefBase: "/reading",
    icon: BookOpenText,
    iconTone: "bg-amber-50 text-amber-700",
  },
  {
    key: "writing",
    titleVi: "Luyện Viết",
    descriptionDe: "Viết câu, email & bài luận có chấm theo Rubric",
    descriptionZh: "Sắp xếp câu, viết đoạn ngắn & chấm theo tiêu chí",
    hrefBase: "/writing",
    icon: PenTool,
    iconTone: "bg-rose-50 text-rose-600",
  },
];

export function SkillTrainingGrid({
  activeLanguage,
  currentLevel,
  skillMetrics,
  weakestSkill,
  isLoading,
}: SkillTrainingGridProps) {
  const isGerman = activeLanguage === "de";
  const metricBySkill = new Map(skillMetrics.map((m) => [m.skill, m]));

  return (
    <section aria-labelledby="dashboard-skills-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div>
          <h2
            id="dashboard-skills-heading"
            className="text-sm font-bold text-slate-900 tracking-tight"
          >
            Luyện tập 4 kỹ năng ({currentLevel})
          </h2>
          <p className="text-xs text-slate-500">
            Rèn đều Nghe · Nói · Đọc · Viết theo khung chuẩn{" "}
            {isGerman ? "CEFR" : "HSK / TOCFL"}.
          </p>
        </div>

        {!isLoading && weakestSkill && (
          <Badge variant="warning" className="text-[11px] gap-1">
            <AlertCircle className="h-3 w-3" aria-hidden="true" />
            <span>
              Nên ưu tiên: {weakestSkill.labelVi} ({weakestSkill.averagePercentage}%)
            </span>
          </Badge>
        )}
      </div>

      {isLoading ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          aria-busy="true"
          aria-label="Đang tải tiến độ 4 kỹ năng"
        >
          {FOUR_SKILLS.map((sk) => (
            <div
              key={sk.key}
              className="rounded-2xl border border-slate-200/90 bg-white p-4 space-y-3"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-44" />
                </div>
              </div>
              <Skeleton className="h-1.5 w-full rounded-full" />
              <Skeleton className="h-4 w-28" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {FOUR_SKILLS.map((skill) => {
            const Icon = skill.icon;
            const metric = metricBySkill.get(skill.key);
            const hasScore = metric != null && metric.averagePercentage !== null;
            const isPriority = weakestSkill?.skill === skill.key;

            return (
              <Link
                key={skill.key}
                href={`${skill.hrefBase}?lang=${activeLanguage}`}
                className={`group rounded-2xl border bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:shadow-xs transition-all flex flex-col justify-between gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                  isPriority
                    ? "border-amber-300 ring-1 ring-amber-200/70"
                    : "border-slate-200/90 hover:border-primary/40"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${skill.iconTone}`}
                    aria-hidden="true"
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-primary transition-colors">
                        {skill.titleVi}
                      </h3>
                      {isPriority && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-800 shrink-0">
                          Ưu tiên
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                      {isGerman ? skill.descriptionDe : skill.descriptionZh}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  {hasScore ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">
                          {metric.sampleCount} lượt đánh giá
                        </span>
                        <span
                          className={`font-bold tabular-nums ${
                            metric.status === "strong"
                              ? "text-emerald-700"
                              : metric.status === "developing"
                                ? "text-amber-700"
                                : "text-rose-700"
                          }`}
                        >
                          TB {metric.averagePercentage}%
                        </span>
                      </div>
                      <Progress
                        value={metric.averagePercentage ?? 0}
                        aria-label={`Điểm trung bình ${skill.titleVi}: ${metric.averagePercentage}%`}
                        className="h-1.5"
                      />
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-400">
                      Chưa có lượt đánh giá ở kỹ năng này
                    </p>
                  )}

                  <div className="flex items-center justify-between text-xs font-semibold text-primary">
                    <span>Bắt đầu luyện tập</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
