"use client";

import Link from "next/link";
import {
  PRACTICE_MODES,
  type PracticeExerciseMode,
  type PracticeModeMeta,
  type PracticeSkillFilter,
} from "@/lib/practice/practice-types";
import {
  getPracticeSkillLabelVi,
  type PracticeAnalyticsSummary,
  type PracticeHistoryRow,
  type PracticeStatusFilter,
} from "@/lib/practice/practice-selectors";
import type { PracticeTopicCount } from "@/hooks/use-practice-center";
import type { LanguageCode, VocabularyDifficultyTier } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  CheckCircle2,
  History,
  Play,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Target,
} from "lucide-react";

interface PracticeSetupWorkspaceProps {
  activeLanguage: LanguageCode;
  isAuthenticated: boolean;
  levelOptions: Array<{ value: string; label: string }>;
  selectedLevel: string;
  onSelectLevel: (level: string) => void;
  selectedTopic: string;
  onSelectTopic: (topic: string) => void;
  selectedSkill: PracticeSkillFilter;
  onSelectSkill: (skill: PracticeSkillFilter) => void;
  selectedDifficulty: VocabularyDifficultyTier | "all";
  onSelectDifficulty: (diff: VocabularyDifficultyTier | "all") => void;
  statusFilter: PracticeStatusFilter;
  onSelectStatusFilter: (status: PracticeStatusFilter) => void;
  selectedMode: PracticeExerciseMode;
  onSelectMode: (mode: PracticeExerciseMode) => void;
  questionCount: number;
  onSelectQuestionCount: (count: number) => void;
  availableTopics: PracticeTopicCount[];
  isLoadingTopics: boolean;
  filteredModes: PracticeModeMeta[];
  analytics: PracticeAnalyticsSummary;
  history: PracticeHistoryRow[];
  isLoadingHistory: boolean;
  historyError: string | null;
  onReloadHistory: () => void;
  startingSession: boolean;
  startError: string | null;
  onStartSession: (override?: {
    topic?: string;
    mode?: PracticeExerciseMode;
    skill?: PracticeSkillFilter;
    prioritizeWeak?: boolean;
  }) => void;
}

const STATUS_TABS: Array<{ id: PracticeStatusFilter; label: string }> = [
  { id: "all", label: "Tất cả" },
  { id: "unfinished", label: "Chưa xong" },
  { id: "completed", label: "Đã đạt" },
  { id: "review", label: "Cần ôn" },
];

export function PracticeSetupWorkspace({
  isAuthenticated,
  levelOptions,
  selectedLevel,
  onSelectLevel,
  selectedTopic,
  onSelectTopic,
  selectedSkill,
  onSelectSkill,
  selectedDifficulty,
  onSelectDifficulty,
  statusFilter,
  onSelectStatusFilter,
  selectedMode,
  onSelectMode,
  questionCount,
  onSelectQuestionCount,
  availableTopics,
  isLoadingTopics,
  filteredModes,
  analytics,
  history,
  isLoadingHistory,
  historyError,
  onReloadHistory,
  startingSession,
  startError,
  onStartSession,
}: PracticeSetupWorkspaceProps) {
  const selectedModeMeta = PRACTICE_MODES.find((m) => m.id === selectedMode);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT COLUMN: Smart Focus + Topics + Mode Picker */}
      <div className="lg:col-span-8 space-y-5 min-w-0">
        {/* Weak Topic Smart Recommendation (strictly from real history) */}
        {isAuthenticated && analytics.weakTopics.length > 0 && (
          <div
            data-testid="practice-weak-topic-banner"
            className="rounded-2xl border border-amber-200/90 bg-amber-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                <Target className="h-4 w-4 text-amber-700 shrink-0" />
                <span>Gợi ý ưu tiên từ lịch sử luyện tập của bạn</span>
              </div>
              <p className="text-xs text-amber-900/90 leading-relaxed">
                Bạn đang cần củng cố chủ đề{" "}
                <strong className="font-bold">{analytics.weakTopics[0]}</strong>
                {analytics.weakTopics.length > 1
                  ? ` và ${analytics.weakTopics.length - 1} chủ đề khác`
                  : ""}
                . Hệ thống sẽ ưu tiên câu hỏi thuộc nhóm này.
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              disabled={startingSession}
              onClick={() =>
                onStartSession({
                  topic: analytics.weakTopics[0],
                  mode: analytics.recommendedMode ?? "mixed",
                  prioritizeWeak: true,
                })
              }
              className="shrink-0 h-9 gap-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Luyện chủ đề yếu ngay</span>
            </Button>
          </div>
        )}

        {/* Quick Topic Picker Strip */}
        <Card className="border-slate-200 shadow-2xs bg-white">
          <CardHeader className="p-4 pb-3 border-b border-slate-100 flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-sm font-bold text-slate-900">
              Chủ đề luyện nhanh{" "}
              <span className="font-normal text-slate-500">
                ({isLoadingTopics ? "đang tải..." : `${availableTopics.length} chủ đề`})
              </span>
            </CardTitle>
            {selectedTopic !== "all" && (
              <button
                type="button"
                onClick={() => onSelectTopic("all")}
                className="text-[11px] font-semibold text-primary hover:underline"
              >
                Đặt lại chủ đề
              </button>
            )}
          </CardHeader>
          <CardContent className="p-4">
            {isLoadingTopics && availableTopics.length === 0 ? (
              <div className="flex flex-wrap gap-2" aria-busy="true">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-7 w-24 rounded-full bg-slate-100 animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5" data-testid="practice-topic-chips">
                <button
                  type="button"
                  onClick={() => onSelectTopic("all")}
                  aria-pressed={selectedTopic === "all"}
                  className={cn(
                    "rounded-full px-3 py-1 text-[11px] font-semibold border transition-all",
                    selectedTopic === "all"
                      ? "bg-primary text-white border-primary shadow-2xs"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  )}
                >
                  Tất cả chủ đề
                </button>
                {availableTopics.slice(0, 14).map((t) => {
                  const isWeak = analytics.weakTopics.includes(t.topic);
                  const isSelected = selectedTopic === t.topic;
                  return (
                    <button
                      key={t.topic}
                      type="button"
                      onClick={() => onSelectTopic(t.topic)}
                      aria-pressed={isSelected}
                      className={cn(
                        "rounded-full px-3 py-1 text-[11px] font-semibold border transition-all inline-flex items-center gap-1",
                        isSelected
                          ? "bg-primary text-white border-primary shadow-2xs"
                          : isWeak
                            ? "bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      )}
                    >
                      <span>{t.topic}</span>
                      <span
                        className={cn(
                          "text-[10px] tabular-nums",
                          isSelected ? "text-indigo-100" : "text-slate-400"
                        )}
                      >
                        ({t.count})
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 13 Practice Mode Cards */}
        <Card className="border-slate-200 shadow-2xs bg-white">
          <CardHeader className="p-4 sm:p-5 pb-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <CardTitle className="text-sm font-bold text-slate-900">
              1. Chọn dạng bài luyện tập ({filteredModes.length}/{PRACTICE_MODES.length} dạng)
            </CardTitle>
            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Lọc trạng thái dạng bài">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={statusFilter === tab.id}
                  onClick={() => onSelectStatusFilter(tab.id)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all",
                    statusFilter === tab.id
                      ? "bg-primary text-white shadow-2xs"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {filteredModes.length === 0 ? (
              <div className="sm:col-span-2 py-8 text-center space-y-2">
                <p className="text-xs text-slate-500">
                  Chưa có dạng bài nào khớp bộ lọc trạng thái hiện tại.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    onSelectStatusFilter("all");
                    onSelectSkill("all");
                  }}
                  className="text-xs"
                >
                  Hiển thị toàn bộ 12 dạng bài
                </Button>
              </div>
            ) : (
              filteredModes.map((mode) => {
                const isActive = selectedMode === mode.id;
                const isDone = analytics.completedModeSet.has(mode.id);
                const needsReview = analytics.weakModeSet.has(mode.id);

                return (
                  <button
                    key={mode.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onSelectMode(mode.id)}
                    className={cn(
                      "text-left rounded-xl border p-3.5 transition-all flex flex-col justify-between gap-1.5",
                      isActive
                        ? "border-primary bg-indigo-50/70 ring-1 ring-primary shadow-2xs"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={cn(
                          "text-xs font-bold leading-snug",
                          isActive ? "text-primary" : "text-slate-900"
                        )}
                      >
                        {mode.titleVi}
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        {isDone && (
                          <Badge variant="success" className="text-[9px] px-1.5 py-0 gap-0.5">
                            <CheckCircle2 className="h-2.5 w-2.5" />
                            <span>Đã đạt</span>
                          </Badge>
                        )}
                        {!isDone && needsReview && (
                          <Badge variant="warning" className="text-[9px] px-1.5 py-0">
                            Cần ôn
                          </Badge>
                        )}
                        <Badge variant="outline" className="text-[10px] bg-white">
                          {getPracticeSkillLabelVi(mode.skill)}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {mode.descriptionVi}
                    </p>
                  </button>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* RIGHT COLUMN: Sticky Session Config + Per-skill Progress + History */}
      <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
        <Card className="border-slate-200 shadow-xs bg-white">
          <CardHeader className="p-4 sm:p-5 pb-3 border-b border-slate-100">
            <CardTitle className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <SlidersHorizontal className="h-4 w-4 text-primary" />
              <span>2. Thiết lập phiên luyện tập</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-3.5">
            {selectedModeMeta && (
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 px-3 py-2 text-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block">
                  Dạng bài đang chọn
                </span>
                <span className="font-bold text-slate-900">{selectedModeMeta.titleVi}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="practice-level-select"
                className="text-xs font-semibold text-slate-700 block mb-1"
              >
                Cấp độ kiến thức
              </label>
              <select
                id="practice-level-select"
                data-testid="practice-level-select"
                value={selectedLevel}
                onChange={(e) => {
                  onSelectLevel(e.target.value);
                  onSelectTopic("all");
                }}
                className="w-full h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                {levelOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="practice-topic-select"
                className="text-xs font-semibold text-slate-700 block mb-1"
              >
                Chủ đề trọng tâm
              </label>
              <select
                id="practice-topic-select"
                data-testid="practice-topic-select"
                value={selectedTopic}
                onChange={(e) => onSelectTopic(e.target.value)}
                className="w-full h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                <option value="all">Tất cả chủ đề ({availableTopics.length})</option>
                {availableTopics.map((t) => (
                  <option key={t.topic} value={t.topic}>
                    {t.topic} ({t.count} từ)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="practice-skill-select"
                  className="text-xs font-semibold text-slate-700 block mb-1"
                >
                  Kỹ năng
                </label>
                <select
                  id="practice-skill-select"
                  data-testid="practice-skill-select"
                  value={selectedSkill}
                  onChange={(e) => onSelectSkill(e.target.value as PracticeSkillFilter)}
                  className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                >
                  <option value="all">Tất cả kỹ năng</option>
                  <option value="vocabulary">Từ vựng</option>
                  <option value="grammar">Ngữ pháp</option>
                  <option value="reading">Đọc hiểu</option>
                  <option value="listening">Nghe hiểu</option>
                  <option value="writing">Viết & Dịch</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="practice-difficulty-select"
                  className="text-xs font-semibold text-slate-700 block mb-1"
                >
                  Độ khó
                </label>
                <select
                  id="practice-difficulty-select"
                  data-testid="practice-difficulty-select"
                  value={selectedDifficulty}
                  onChange={(e) =>
                    onSelectDifficulty(e.target.value as VocabularyDifficultyTier | "all")
                  }
                  className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                >
                  <option value="all">Mọi độ khó</option>
                  <option value="easy">Dễ</option>
                  <option value="medium">Trung bình</option>
                  <option value="hard">Khó</option>
                  <option value="advanced">Nâng cao</option>
                </select>
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-700 block mb-1.5">
                Số lượng câu &amp; Thời lượng ước tính
              </span>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { cnt: 5, mins: "~5p" },
                  { cnt: 10, mins: "~10p" },
                  { cnt: 15, mins: "~15p" },
                ].map(({ cnt, mins }) => (
                  <button
                    key={cnt}
                    type="button"
                    aria-pressed={questionCount === cnt}
                    onClick={() => onSelectQuestionCount(cnt)}
                    className={cn(
                      "py-2 rounded-lg text-xs font-bold border transition-all",
                      questionCount === cnt
                        ? "bg-primary text-white border-primary shadow-2xs"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    )}
                  >
                    {cnt} câu <span className="font-normal opacity-80">({mins})</span>
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="button"
              data-testid="practice-start-btn"
              disabled={startingSession}
              onClick={() => onStartSession()}
              className="w-full gap-2 text-xs font-bold py-5 shadow-xs"
            >
              <Play className="h-4 w-4" />
              <span>
                {startingSession ? "Đang tạo đề luyện tập..." : "Tạo đề mới & Bắt đầu luyện tập"}
              </span>
            </Button>

            {startError && (
              <div
                role="alert"
                className="flex items-start gap-2 text-[11px] font-semibold text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2"
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-rose-600" />
                <span>{startError}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* PER-SKILL PROGRESS SUMMARY */}
        {analytics.skillBreakdown.length > 0 && (
          <Card className="border-slate-200 shadow-2xs bg-white">
            <CardHeader className="p-4 border-b border-slate-100">
              <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Tiến độ theo kỹ năng
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {analytics.skillBreakdown.map((metric) => (
                <div key={metric.skill} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-800">{metric.labelVi}</span>
                    <span className="text-slate-500 tabular-nums">
                      {metric.avgScore}% ({metric.sessions} phiên)
                    </span>
                  </div>
                  <Progress value={metric.avgScore} className="h-1.5" />
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* RECENT PRACTICE HISTORY */}
        <Card className="border-slate-200 shadow-2xs bg-white">
          <CardHeader className="p-4 border-b border-slate-100 flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <History className="h-4 w-4 text-primary" />
              <span>Lịch sử luyện tập gần đây</span>
            </CardTitle>
            {historyError && (
              <button
                type="button"
                onClick={onReloadHistory}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Thử lại</span>
              </button>
            )}
          </CardHeader>
          <CardContent className="p-4 space-y-2.5">
            {!isAuthenticated ? (
              <p className="text-xs text-slate-500 leading-relaxed">
                <Link href="/login" className="text-primary font-semibold hover:underline">
                  Đăng nhập
                </Link>{" "}
                để lưu lịch sử bài luyện, cộng XP và nhận gợi ý chủ đề yếu.
              </p>
            ) : isLoadingHistory ? (
              <div className="space-y-2" aria-busy="true">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div key={idx} className="h-12 rounded-lg bg-slate-100 animate-pulse" />
                ))}
              </div>
            ) : historyError ? (
              <p className="text-xs text-rose-700" role="alert">
                {historyError}
              </p>
            ) : history.length === 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed">
                Chưa có phiên luyện tập nào cho ngôn ngữ này. Hãy hoàn thành bài đầu tiên để hệ thống
                bắt đầu theo dõi điểm mạnh và điểm cần cải thiện.
              </p>
            ) : (
              history.slice(0, 5).map((row) => (
                <div
                  key={row.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 truncate">
                      {PRACTICE_MODES.find((m) => m.id === row.exerciseMode)?.titleVi ||
                        row.exerciseMode}
                    </div>
                    <div className="text-[11px] text-slate-500 tabular-nums">
                      {row.correctCount}/{row.totalQuestions} câu · {getPracticeSkillLabelVi(row.skill)} · +
                      {row.xpAwarded} XP
                    </div>
                  </div>
                  <Badge
                    variant={row.scorePercent >= 70 ? "success" : "warning"}
                    className="text-[10px] shrink-0 tabular-nums"
                  >
                    {row.scorePercent}%
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
