"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  GraduationCap,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  PlaneTakeoff,
  Briefcase,
  Award,
  BookOpen,
} from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();
  const { user, setActiveLanguage, setEnrollments } = useAuthStore();

  const [step, setStep] = useState(1);
  const [chosenLanguage, setChosenLanguage] = useState<"de" | "zh" | "both">("de");
  const [learningGoal, setLearningGoal] = useState("study_abroad");
  const [targetExam, setTargetExam] = useState("goethe_b1");
  const [currentLevel, setCurrentLevel] = useState("beginner");
  const [diagnosticAnswer, setDiagnosticAnswer] = useState<string | null>(null);

  const totalSteps = 5;
  const progressPercent = (step / totalSteps) * 100;

  const handleFinish = () => {
    // Save enrollments
    const enrollments = [];
    if (chosenLanguage === "de" || chosenLanguage === "both") {
      enrollments.push({
        id: "enr_de",
        userId: user?.id || "demo_student",
        languageCode: "de" as const,
        targetFramework: "cefr",
        targetLevel: "A1",
        learningGoal,
        isActive: true,
        createdAt: new Date().toISOString(),
      });
    }
    if (chosenLanguage === "zh" || chosenLanguage === "both") {
      enrollments.push({
        id: "enr_zh",
        userId: user?.id || "demo_student",
        languageCode: "zh" as const,
        targetFramework: "hsk_legacy",
        targetLevel: "HSK 1",
        learningGoal,
        isActive: true,
        createdAt: new Date().toISOString(),
      });
    }

    setEnrollments(enrollments);
    setActiveLanguage(chosenLanguage === "zh" ? "zh" : "de");
    router.push("/dashboard");
  };

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12 bg-slate-50">
      <Card className="w-full max-w-2xl border-slate-200 shadow-md">
        <CardHeader>
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Thiết lập lộ trình học cá nhân hóa</span>
            <span className="font-semibold text-primary">Bước {step} / {totalSteps}</span>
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
                  onClick={() => setChosenLanguage("de")}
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
                  onClick={() => setChosenLanguage("zh")}
                  className={`rounded-xl border-2 p-5 text-left transition-all ${
                    chosenLanguage === "zh"
                      ? "border-red-500 bg-red-50/50 shadow-sm"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <span className="text-3xl">🇨🇳</span>
                  <h3 className="font-bold text-slate-900 mt-2 text-sm">Tiếng Trung</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    HSK truyền thống 2.0 và TOCFL Đài Loan (Giản & Phồn thể). HSK 3.0 chưa khả dụng.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setChosenLanguage("both")}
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
                  { id: "study_abroad", icon: PlaneTakeoff, title: "Du học & Định cư", desc: "Chuẩn bị hồ sơ du học Đức hoặc Đài Loan / Trung Quốc." },
                  { id: "exam_prep", icon: Award, title: "Luyện thi chứng chỉ", desc: "Thi đỗ Goethe A1/B1, telc, HSK 3-5 hoặc TOCFL." },
                  { id: "work", icon: Briefcase, title: "Công việc & Thương mại", desc: "Giao tiếp với đối tác, làm việc tại công ty đa quốc gia." },
                  { id: "general", icon: BookOpen, title: "Giao tiếp đời sống", desc: "Xem phim, đọc sách, sở thích cá nhân và du lịch." },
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
                          ? "border-primary bg-indigo-50/40 shadow-xs"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <div className={`p-2 rounded-lg ${isSelected ? "bg-primary text-white" : "bg-slate-100 text-slate-600"}`}>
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
                  Đừng lo lắng, chúng tôi có lộ trình từ con số 0 dành cho người mới.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  { id: "beginner", title: "Người mới bắt đầu (Chưa biết gì)", desc: "Bắt đầu từ bảng chữ cái, phát âm Pinyin hoặc giống danh từ der/die/das." },
                  { id: "elementary", title: "Đã có kiến thức nền tảng cơ bản", desc: "Đã biết chào hỏi, số đếm và một số từ vựng đơn giản." },
                  { id: "intermediate", title: "Đã có trình độ trung cấp (A2/B1 hoặc HSK 2/3)", desc: "Muốn luyện thi chuyên sâu, giải đề thi thử 4 kỹ năng." },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentLevel(item.id)}
                    className={`w-full rounded-xl border-2 p-4 text-left transition-all flex items-center justify-between ${
                      currentLevel === item.id
                        ? "border-primary bg-indigo-50/40 shadow-xs"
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

          {/* STEP 4: MINI PLACEMENT TEST */}
          {step === 4 && (
            <div className="space-y-6">
              <div className="text-center">
                <Badge variant="secondary" className="mb-2">Kiểm tra nhanh</Badge>
                <h2 className="text-xl font-bold text-slate-900">
                  {chosenLanguage === "zh"
                    ? "Câu hỏi tiếng Trung: Từ '你好' có nghĩa là gì?"
                    : "Câu hỏi tiếng Đức: Quán từ của danh từ 'Tisch' (cái bàn) là gì?"}
                </h2>
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                {chosenLanguage === "zh" ? (
                  ["Tạm biệt", "Xin chào", "Cảm ơn", "Không có gì"].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setDiagnosticAnswer(opt)}
                      className={`w-full rounded-lg border p-3 text-left text-xs font-medium transition-all ${
                        diagnosticAnswer === opt
                          ? "border-primary bg-primary text-white font-semibold"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      {opt}
                    </button>
                  ))
                ) : (
                  ["der", "die", "das", "den"].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setDiagnosticAnswer(opt)}
                      className={`w-full rounded-lg border p-3 text-left text-xs font-medium transition-all ${
                        diagnosticAnswer === opt
                          ? "border-primary bg-primary text-white font-semibold"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      {opt}
                    </button>
                  ))
                )}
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
                Dựa trên mục tiêu và kết quả khảo sát, {user?.fullName || "bạn"} đã được xếp vào lộ trình:
              </p>

              <div className="rounded-2xl border border-primary/20 bg-indigo-50/50 p-6 max-w-md mx-auto text-left">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-slate-500">Lộ trình khởi đầu:</span>
                  <Badge variant="default" className="text-xs">
                    {chosenLanguage === "zh" ? "HSK 1 Nhập Môn" : "Tiếng Đức A1.1"}
                  </Badge>
                </div>
                <div className="space-y-2 text-xs text-slate-700">
                  <p>✓ 15 bài học ngữ pháp và hội thoại giao tiếp</p>
                  <p>✓ 150 từ vựng cốt lõi tích hợp lặp lại ngắt quãng SM-2</p>
                  <p>✓ 02 đề thi thử mô phỏng format quốc tế</p>
                  <p>✓ Mục tiêu hàng ngày: 20 phút / 15 từ vựng</p>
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
              onClick={handleFinish}
              className="gap-1.5 text-xs font-semibold"
            >
              <span>Vào bàn học ngay</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

