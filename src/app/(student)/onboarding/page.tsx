"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { siteConfig } from "@/config/site";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { DEFAULT_DAILY_GOAL_MINUTES } from "@/lib/learning-loop/profile-enrollments";
import { studentDataReadiness } from "@/config/student-data-readiness";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  PlaneTakeoff,
  Briefcase,
  Award,
  BookOpen,
  Check,
  X,
} from "lucide-react";

interface PlacementQuestion {
  id: string;
  levelTag: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanationVi: string;
}

const GERMAN_PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: "de_q1",
    levelTag: "A1.1",
    prompt: "Câu 1 (Cơ bản A1.1): Quán từ xác định của danh từ 'Buch' (cuốn sách) là gì?",
    options: ["das Buch", "der Buch", "die Buch", "den Buch"],
    correctAnswer: "das Buch",
    explanationVi: "Danh từ 'Buch' thuộc giống trung (neutral), đi với quán từ 'das'.",
  },
  {
    id: "de_q2",
    levelTag: "A1.2",
    prompt: "Câu 2 (Sơ cấp A1.2): Điền quán từ đúng ở cách Akkusativ: 'Ich kaufe ___ (der) Apfel.'",
    options: ["einen", "ein", "eine", "einem"],
    correctAnswer: "einen",
    explanationVi: "Sau động từ 'kaufen' là tân ngữ trực tiếp (Akkusativ): giống đực 'der Apfel' đổi thành 'einen Apfel'.",
  },
  {
    id: "de_q3",
    levelTag: "A2",
    prompt: "Câu 3 (Sơ trung cấp A2): Chọn câu đúng với liên từ 'weil': 'Er bleibt zu Hause, weil ...'",
    options: [
      "... er heute krank ist.",
      "... er ist heute krank.",
      "... ist er heute krank.",
      "... heute er ist krank.",
    ],
    correctAnswer: "... er heute krank ist.",
    explanationVi: "Trong mệnh đề phụ với 'weil', động từ được chia ('ist') luôn đứng ở cuối câu.",
  },
];

const CHINESE_PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: "zh_q1",
    levelTag: "HSK 1",
    prompt: "Câu 1 (Nhập môn HSK 1): Câu 'Nhà tôi có 4 người' nói chuẩn nhất là gì?",
    options: [
      "我家有四口人。(Wǒ jiā yǒu sì kǒu rén.)",
      "我家有四本。(Wǒ jiā yǒu sì běn.)",
      "我是四口人。(Wǒ shì sì kǒu rén.)",
      "我家四口有人。",
    ],
    correctAnswer: "我家有四口人。(Wǒ jiā yǒu sì kǒu rén.)",
    explanationVi: "Lượng từ dùng để đếm số thành viên trong gia đình là '口' (kǒu).",
  },
  {
    id: "zh_q2",
    levelTag: "HSK 2",
    prompt: "Câu 2 (Sơ cấp HSK 2): Chọn câu so sánh chữ 比 ĐÚNG ngữ pháp:",
    options: [
      "今天比昨天冷。(Hôm nay lạnh hơn hôm qua)",
      "今天比昨天很冷。",
      "今天比昨天非常冷。",
      "今天很冷比昨天。",
    ],
    correctAnswer: "今天比昨天冷。(Hôm nay lạnh hơn hôm qua)",
    explanationVi: "Trong câu so sánh chữ 比, không dùng phó từ chỉ mức độ '很' hoặc '非常' trước tính từ.",
  },
  {
    id: "zh_q3",
    levelTag: "HSK 3 / TOCFL",
    prompt: "Câu 3 (Trung cấp HSK 3): Chọn câu phủ định đúng với trợ từ trải nghiệm '过':",
    options: [
      "我没有去过北京。(Tôi chưa từng đi Bắc Kinh)",
      "我不去过北京。",
      "我没有去北京过。",
      "我没过北京去。",
    ],
    correctAnswer: "我没有去过北京。(Tôi chưa từng đi Bắc Kinh)",
    explanationVi: "Phủ định của cấu trúc trải nghiệm 'V + 过' là '没(有) + V + 过 + Tân ngữ'.",
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, setActiveLanguage, setEnrollments } = useAuthStore();

  const [step, setStep] = useState(1);
  const [chosenLanguage, setChosenLanguage] = useState<"de" | "zh" | "both">("de");
  const [learningGoal, setLearningGoal] = useState("study_abroad");
  const [currentLevel, setCurrentLevel] = useState("beginner");
  const [placementAnswers, setPlacementAnswers] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const totalSteps = 5;
  const progressPercent = (step / totalSteps) * 100;

  const activePlacementQuestions =
    chosenLanguage === "zh" ? CHINESE_PLACEMENT_QUESTIONS : GERMAN_PLACEMENT_QUESTIONS;

  const placementCorrectCount = activePlacementQuestions.filter(
    (q) => placementAnswers[q.id] === q.correctAnswer
  ).length;

  const isRecommendedIntermediate =
    currentLevel === "intermediate" || placementCorrectCount === 3;
  const isRecommendedElementary =
    !isRecommendedIntermediate && (currentLevel === "elementary" || placementCorrectCount === 2);

  const recommendedDeLevel = isRecommendedIntermediate ? "A2" : "A1";
  const recommendedZhLevel = isRecommendedIntermediate ? "HSK 2" : "HSK 1";

  const recommendedCourseBadge =
    chosenLanguage === "zh"
      ? isRecommendedIntermediate
        ? "Hán Ngữ HSK 2 (Sơ Trung Cấp)"
        : isRecommendedElementary
          ? "Hán Ngữ HSK 1 (Tăng Tốc)"
          : "Hán Ngữ HSK 1 (Nhập Môn)"
      : isRecommendedIntermediate
        ? "Tiếng Đức A2 (Giao Tiếp Đời Sống)"
        : isRecommendedElementary
          ? "Tiếng Đức A1.2 (Đời Sống & Mua Sắm)"
          : "Tiếng Đức A1.1 (Nhập Môn Từ Số 0)";

  const recommendedFirstLessonHref =
    chosenLanguage === "zh"
      ? isRecommendedIntermediate
        ? "/lessons/lesson_zh_restaurant"
        : isRecommendedElementary
          ? "/lessons/lesson_zh_family"
          : "/lessons/lesson_zh_pinyin"
      : isRecommendedIntermediate
        ? "/lessons/lesson_de_wohnen"
        : isRecommendedElementary
          ? "/lessons/lesson_de_essen"
          : "/lessons/lesson_de_hello";

  const handleFinish = async (destinationHref = "/dashboard") => {
    setIsSaving(true);
    setSaveError(null);

    const enrollments = [];
    const enrollmentsPayload: Array<{
      languageCode: "de" | "zh";
      targetFramework: string;
      targetLevel: string;
      learningGoal: string;
    }> = [];

    if (chosenLanguage === "de" || chosenLanguage === "both") {
      enrollments.push({
        id: "enr_de",
        userId: user?.id || "demo_student",
        languageCode: "de" as const,
        targetFramework: "cefr",
        targetLevel: recommendedDeLevel,
        learningGoal,
        isActive: true,
        createdAt: new Date().toISOString(),
      });
      enrollmentsPayload.push({
        languageCode: "de",
        targetFramework: "cefr",
        targetLevel: recommendedDeLevel,
        learningGoal,
      });
    }
    if (chosenLanguage === "zh" || chosenLanguage === "both") {
      enrollments.push({
        id: "enr_zh",
        userId: user?.id || "demo_student",
        languageCode: "zh" as const,
        targetFramework: "hsk_legacy",
        targetLevel: recommendedZhLevel,
        learningGoal,
        isActive: true,
        createdAt: new Date().toISOString(),
      });
      enrollmentsPayload.push({
        languageCode: "zh",
        targetFramework: "hsk_legacy",
        targetLevel: recommendedZhLevel,
        learningGoal,
      });
    }

    const primaryLang = chosenLanguage === "zh" ? "zh" : "de";
    const primaryPayload =
      enrollmentsPayload.find((e) => e.languageCode === primaryLang) ?? enrollmentsPayload[0];

    setEnrollments(enrollments);
    setActiveLanguage(primaryLang);

    if (user && studentDataReadiness.durablePersistence) {
      try {
        const res = await browserLearningClient.updateUserProfile({
          fullName: user.fullName || `Học viên ${siteConfig.name}`,
          preferredChineseScript: user.preferredChineseScript || "simplified",
          timezone: user.timezone || "Asia/Ho_Chi_Minh",
          activeEnrollment: primaryPayload,
          enrollments: enrollmentsPayload,
          dailyGoalMinutes: DEFAULT_DAILY_GOAL_MINUTES,
        });
        if (Array.isArray(res.enrollments) && res.enrollments.length > 0) {
          setEnrollments(res.enrollments as typeof enrollments);
        }
      } catch (err) {
        setIsSaving(false);
        setSaveError(
          err instanceof Error
            ? `Chưa lưu được lộ trình lên máy chủ: ${err.message}. Vui lòng thử lại.`
            : "Chưa lưu được lộ trình lên máy chủ. Vui lòng kiểm tra kết nối và thử lại."
        );
        return;
      }
    }

    setIsSaving(false);
    router.push(destinationHref);
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-8 bg-slate-50">
      <Card className="w-full max-w-2xl border-slate-200 shadow-md">
        <CardHeader>
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <h1 className="text-xs font-semibold text-slate-700">Thiết lập lộ trình học cá nhân hóa</h1>
            <span className="font-semibold text-primary">
              Bước {step} / {totalSteps}
            </span>
          </div>
          <Progress value={progressPercent} className="h-1.5" />
        </CardHeader>

        <CardContent className="pt-4">
          {/* STEP 1: CHOOSE LANGUAGE */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-slate-900">
                  Bạn muốn học ngôn ngữ nào?
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Bạn có thể thay đổi hoặc học song song cả hai ngôn ngữ bất cứ lúc nào.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setChosenLanguage("de");
                    setPlacementAnswers({});
                  }}
                  className={`rounded-xl border-2 p-5 text-left transition-all ${
                    chosenLanguage === "de"
                      ? "border-amber-500 bg-amber-50/50 shadow-sm"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <span className="text-3xl">🇩🇪</span>
                  <h3 className="font-bold text-slate-900 mt-2 text-sm">Tiếng Đức</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    CEFR A1 – C2. Goethe, telc, du học nghề Đức.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setChosenLanguage("zh");
                    setPlacementAnswers({});
                  }}
                  className={`rounded-xl border-2 p-5 text-left transition-all ${
                    chosenLanguage === "zh"
                      ? "border-red-500 bg-red-50/50 shadow-sm"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <span className="text-3xl">🇨🇳</span>
                  <h3 className="font-bold text-slate-900 mt-2 text-sm">Tiếng Trung</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    HSK truyền thống 2.0 và TOCFL Đài Loan (Giản & Phồn thể).
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setChosenLanguage("both");
                    setPlacementAnswers({});
                  }}
                  className={`rounded-xl border-2 p-5 text-left transition-all ${
                    chosenLanguage === "both"
                      ? "border-primary bg-indigo-50/50 shadow-sm"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div className="flex gap-1 text-2xl">
                    <span>🇩🇪</span>
                    <span>🇨🇳</span>
                  </div>
                  <h3 className="font-bold text-slate-900 mt-2 text-sm">Học Cả Hai</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Học song song tiếng Đức và tiếng Trung linh hoạt.
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: CHOOSE OBJECTIVE */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-slate-900">
                  Mục tiêu chính của bạn là gì?
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Hệ thống sẽ tối ưu hóa bài tập và từ vựng phù hợp với mục tiêu này.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: "study_abroad",
                    icon: PlaneTakeoff,
                    title: "Du học & Định cư",
                    desc: "Chuẩn bị hồ sơ du học Đức hoặc Đài Loan / Trung Quốc.",
                  },
                  {
                    id: "exam_prep",
                    icon: Award,
                    title: "Luyện thi chứng chỉ",
                    desc: "Thi đỗ Goethe A1/B1, telc, HSK 1-4 hoặc TOCFL.",
                  },
                  {
                    id: "work",
                    icon: Briefcase,
                    title: "Công việc & Thương mại",
                    desc: "Giao tiếp với đối tác, làm việc tại công ty đa quốc gia.",
                  },
                  {
                    id: "general",
                    icon: BookOpen,
                    title: "Giao tiếp đời sống",
                    desc: "Xem phim, đọc sách, sở thích cá nhân và du lịch.",
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  const isSelected = learningGoal === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLearningGoal(item.id)}
                      className={`flex items-start gap-3 rounded-xl border-2 p-4 text-left transition-all ${
                        isSelected
                          ? "border-primary bg-indigo-50/40 shadow-sm"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <div
                        className={`p-2 rounded-lg ${
                          isSelected ? "bg-primary text-white" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-slate-900">{item.title}</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: STARTING PROFICIENCY */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-slate-900">
                  Trình độ hiện tại của bạn?
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Ở bước tiếp theo, hệ thống sẽ cho bạn làm 3 câu kiểm tra xếp lớp nhanh để xác nhận.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    id: "beginner",
                    title: "Người mới bắt đầu (Chưa biết gì)",
                    desc: "Bắt đầu từ bảng chữ cái, phát âm Pinyin hoặc giống danh từ der/die/das.",
                  },
                  {
                    id: "elementary",
                    title: "Đã có kiến thức nền tảng cơ bản (A1 / HSK 1)",
                    desc: "Đã biết chào hỏi, số đếm và một số cấu trúc câu đơn giản.",
                  },
                  {
                    id: "intermediate",
                    title: "Đã có trình độ sơ trung cấp (A2/B1 hoặc HSK 2/3)",
                    desc: "Muốn học tiếp ngữ pháp nâng cao và giải đề thi thử 4 kỹ năng.",
                  },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentLevel(item.id)}
                    className={`w-full rounded-xl border-2 p-4 text-left transition-all flex items-center justify-between ${
                      currentLevel === item.id
                        ? "border-primary bg-indigo-50/40 shadow-sm"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div>
                      <h4 className="font-bold text-xs text-slate-900">{item.title}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
                    </div>
                    {currentLevel === item.id && (
                      <CheckCircle2 className="h-5 w-5 text-primary shrink-0 ml-2" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: 3-QUESTION ADAPTIVE PLACEMENT TEST */}
          {step === 4 && (
            <div className="space-y-5">
              <div className="text-center">
                <Badge variant="secondary" className="mb-2">
                  Kiểm tra xếp lớp nhanh (3 câu • Đúng {placementCorrectCount}/3)
                </Badge>
                <h2 className="text-xl font-bold text-slate-900">
                  {chosenLanguage === "zh"
                    ? "Đánh giá nhanh năng lực Tiếng Trung (HSK 1 – HSK 3)"
                    : "Đánh giá nhanh năng lực Tiếng Đức (CEFR A1 – A2)"}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Hãy chọn đáp án bạn cho là đúng nhất để hệ thống gợi ý bài học khởi đầu sát trình độ.
                </p>
              </div>

              <div className="space-y-4">
                {activePlacementQuestions.map((q) => {
                  const selected = placementAnswers[q.id];
                  const isAnswered = Boolean(selected);
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="text-[10px]">
                          Mức {q.levelTag}
                        </Badge>
                        {isAnswered && (
                          <span
                            className={`text-[11px] font-bold ${
                              selected === q.correctAnswer ? "text-emerald-700" : "text-amber-700"
                            }`}
                          >
                            {selected === q.correctAnswer ? "✓ Chính xác" : "Gợi ý ôn tập"}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-slate-900">{q.prompt}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt) => {
                          const isSelected = selected === opt;
                          const isCorrect = opt === q.correctAnswer;
                          let style = "border-slate-200 bg-white hover:bg-slate-50 text-slate-800";
                          if (isAnswered) {
                            if (isSelected && isCorrect) {
                              style =
                                "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold ring-1 ring-emerald-500";
                            } else if (isSelected && !isCorrect) {
                              style = "border-rose-400 bg-rose-50 text-rose-900 font-semibold";
                            } else if (isCorrect) {
                              style = "border-emerald-400 bg-emerald-50/60 text-emerald-900 font-semibold";
                            }
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() =>
                                setPlacementAnswers((prev) => ({ ...prev, [q.id]: opt }))
                              }
                              className={`rounded-lg border p-2.5 text-left text-xs transition-all flex items-center justify-between gap-2 ${style}`}
                            >
                              <span>{opt}</span>
                              {isAnswered && isSelected && isCorrect && (
                                <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                              )}
                              {isAnswered && isSelected && !isCorrect && (
                                <X className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {isAnswered && (
                        <p className="text-[11px] text-slate-600 bg-white rounded-lg p-2 border border-slate-100">
                          💡 {q.explanationVi}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 5: FINAL SUMMARY & GENERATED PATH */}
          {step === 5 && (
            <div className="space-y-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 mb-2">
                <Sparkles className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">
                Lộ Trình Của Bạn Đã Sẵn Sàng!
              </h2>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Dựa trên mục tiêu và kết quả bài kiểm tra xếp lớp ({placementCorrectCount}/3 câu đúng),{" "}
                {user?.fullName || "bạn"} được gợi ý lộ trình:
              </p>

              <div className="rounded-2xl border border-primary/20 bg-indigo-50/50 p-6 max-w-lg mx-auto text-left space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500">Lộ trình khởi đầu:</span>
                  {chosenLanguage === "both" ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="german" className="text-xs">
                        🇩🇪 Đức {recommendedDeLevel}
                      </Badge>
                      <Badge variant="chinese" className="text-xs">
                        🇨🇳 Trung {recommendedZhLevel}
                      </Badge>
                    </div>
                  ) : (
                    <Badge variant="default" className="text-xs">
                      {recommendedCourseBadge}
                    </Badge>
                  )}
                </div>

                <div className="rounded-xl border border-indigo-200/80 bg-white p-3.5 space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-bold text-slate-900">
                      5-Step Learning Loop · {DEFAULT_DAILY_GOAL_MINUTES} phút/ngày · Hybrid
                    </span>
                    <Badge variant="secondary" className="text-[10px]">
                      Mặc định
                    </Badge>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    Mỗi ngày hoàn thành 5 bước gọn: <strong>Học → Nghe → Hiểu → Luyện → Nhớ lại (SRS)</strong>. Bạn luôn có thể chuyển sang học tự do bất cứ lúc nào.
                  </p>
                  {chosenLanguage === "both" && (
                    <p className="text-[11px] text-indigo-900 bg-indigo-50/70 rounded-lg px-2.5 py-1.5 border border-indigo-100">
                      <strong>Lịch song ngữ ({DEFAULT_DAILY_GOAL_MINUTES} phút tổng/ngày):</strong> T2/T4/T6 Tiếng Đức · T3/T5/T7 Tiếng Trung · Chủ nhật tự chọn (không nhân đôi thành 40 phút; tiến độ 2 ngôn ngữ tách riêng).
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 text-xs text-slate-700">
                  <p>✓ 12 bước nhập môn từ Số 0 &amp; giáo trình tương tác theo cấp độ</p>
                  <p>✓ Kho từ vựng chuẩn hóa tích hợp ôn tập lặp lại ngắt quãng SM-2</p>
                  <p>✓ Đề thi thử bấm giờ tự động chấm điểm kèm giải thích chi tiết</p>
                </div>

                {saveError && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-800">
                    {saveError}
                  </div>
                )}

                <div className="pt-2 border-t border-indigo-100">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isSaving}
                    onClick={() => void handleFinish(recommendedFirstLessonHref)}
                    className="w-full text-xs font-bold border-primary text-primary hover:bg-primary/5"
                  >
                    Học ngay bài đầu tiên được gợi ý →
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex justify-between border-t border-slate-100 pt-4">
          {step > 1 ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setStep(step - 1)}
              className="gap-1.5 text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Quay lại</span>
            </Button>
          ) : (
            <div />
          )}

          {step < totalSteps ? (
            <Button
              size="sm"
              onClick={() => setStep(step + 1)}
              className="gap-1.5 text-xs font-semibold"
            >
              <span>Tiếp tục</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : (
            <Button
              size="sm"
              variant="success"
              disabled={isSaving}
              onClick={() => void handleFinish("/dashboard")}
              className="gap-1.5 text-xs font-semibold"
            >
              <span>{isSaving ? "Đang thiết lập..." : "Vào bàn học ngay"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
