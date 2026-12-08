"use client";

import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import type { LanguageCode } from "@/types";
import { useAuthStore } from "@/stores/auth-store";
import { useGuidedLearningSession } from "@/hooks/use-guided-learning-session";
import { PersistenceStatusBanner } from "@/components/shared/PersistenceStatusBanner";
import { GuidedSessionHeader } from "@/components/learning-loop/GuidedSessionHeader";
import { FiveStepProgress } from "@/components/learning-loop/FiveStepProgress";
import { DailyLanguagePicker } from "@/components/learning-loop/DailyLanguagePicker";
import { SessionSummary } from "@/components/learning-loop/SessionSummary";
import { LearnStep } from "@/components/learning-loop/steps/LearnStep";
import { ListenStep } from "@/components/learning-loop/steps/ListenStep";
import { UnderstandStep } from "@/components/learning-loop/steps/UnderstandStep";
import { PracticeStep } from "@/components/learning-loop/steps/PracticeStep";
import { RecallStep } from "@/components/learning-loop/steps/RecallStep";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, PauseCircle } from "lucide-react";

function LearningLoopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, setActiveLanguage } = useAuthStore();

  const langParam = searchParams.get("lang");
  const initialLang: LanguageCode | undefined =
    langParam === "de" || langParam === "zh" ? langParam : undefined;

  const {
    todayPlan,
    session,
    payload,
    srsQueue,
    activeStep,
    isPaused,
    setIsPaused,
    elapsedSeconds,
    loading,
    savingStep,
    persistenceStatus,
    completionSummary,
    setPracticeStats,
    initializeSession,
    goToStep,
    persistStepTransition,
    recordSrsCard,
    finishSession,
  } = useGuidedLearningSession(initialLang);

  const chineseScript = user?.preferredChineseScript ?? "simplified";

  const handleSwitchLanguage = (lang: LanguageCode) => {
    setActiveLanguage(lang);
    router.replace(`/learning-loop?lang=${lang}`);
    void initializeSession(lang);
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-12">
        <Card className="border-slate-200 bg-white">
          <CardContent className="p-10 flex flex-col items-center justify-center gap-3 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-primary" />
            <p className="text-sm font-semibold text-slate-800">
              Đang chuẩn bị phiên học 5-Step Learning Loop...
            </p>
            <p className="text-xs text-slate-500">
              Hệ thống đang đồng bộ tiến độ, lịch ngôn ngữ hôm nay và thẻ SRS đến hạn.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!session || !payload) {
    return (
      <div className="max-w-3xl mx-auto space-y-4 py-6">
        <PersistenceStatusBanner
          status={persistenceStatus}
          onRetry={() => void initializeSession(initialLang)}
        />
        <Card className="border-slate-200 bg-white">
          <CardContent className="p-8 text-center space-y-3">
            <p className="text-sm font-bold text-slate-900">
              Chưa thể khởi tạo phiên học có hướng dẫn lúc này.
            </p>
            <p className="text-xs text-slate-600">
              Vui lòng thử tải lại hoặc chuyển sang học tự do ở Bàn học trong lúc hệ thống đồng bộ.
            </p>
            <div className="flex items-center justify-center gap-2 pt-2">
              <Button size="sm" onClick={() => void initializeSession(initialLang)}>
                Thử tải lại phiên học
              </Button>
              <Button size="sm" variant="outline" onClick={() => router.push("/dashboard")}>
                Về Bàn học
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (completionSummary) {
    return (
      <div className="max-w-3xl mx-auto py-4 space-y-4">
        {persistenceStatus.state !== "idle" && (
          <PersistenceStatusBanner status={persistenceStatus} />
        )}
        <SessionSummary
          languageCode={session.languageCode}
          titleVi={payload.titleVi}
          learnItemCount={payload.learn.items.length}
          freeLearningHref={payload.freeLearningHref}
          summary={completionSummary}
        />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-10">
      {persistenceStatus.state !== "idle" && (
        <PersistenceStatusBanner
          status={persistenceStatus}
          onRetry={() => void initializeSession(session.languageCode)}
        />
      )}

      <DailyLanguagePicker
        selectedLanguage={session.languageCode}
        rotation={todayPlan?.rotation}
        locked={true}
        lockedReasonVi={
          todayPlan?.lockedLanguageReasonVi ??
          `Phiên 20 phút hôm nay đã cố định với ${
            session.languageCode === "de" ? "Tiếng Đức" : "Tiếng Trung"
          } (mỗi ngày 1 phiên Guided chung 20 phút).`
        }
        onSelectLanguage={handleSwitchLanguage}
        disabled={savingStep}
      />

      <GuidedSessionHeader
        languageCode={session.languageCode}
        titleVi={payload.titleVi}
        targetMinutes={session.targetMinutes}
        elapsedSeconds={elapsedSeconds}
        isPaused={isPaused}
        onTogglePause={() => setIsPaused((prev) => !prev)}
        freeLearningHref={payload.freeLearningHref}
      />

      <FiveStepProgress
        steps={session.steps}
        activeStep={activeStep}
        onSelectStep={goToStep}
      />

      {isPaused ? (
        <Card className="border-indigo-200 bg-indigo-50/40">
          <CardContent className="p-8 text-center space-y-3">
            <PauseCircle className="h-10 w-10 text-primary mx-auto" />
            <h2 className="text-base font-bold text-slate-900">
              Phiên học đang tạm dừng
            </h2>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              Tiến độ các bước trước đó đã được lưu an toàn trên tài khoản của bạn. Khi sẵn sàng, bấm Tiếp tục để học tiếp đúng bước đang dở.
            </p>
            <Button onClick={() => setIsPaused(false)} className="text-xs font-bold">
              Tiếp tục phiên học ngay
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {activeStep === "learn" && (
            <LearnStep
              languageCode={session.languageCode}
              chineseScript={chineseScript}
              titleVi={payload.learn.titleVi}
              items={payload.learn.items}
              isSaving={savingStep}
              onComplete={() => void persistStepTransition("learn", "completed")}
              onSkip={() => void persistStepTransition("learn", "skipped")}
            />
          )}

          {activeStep === "listen" && (
            <ListenStep
              languageCode={session.languageCode}
              chineseScript={chineseScript}
              titleVi={payload.listen.titleVi}
              lines={payload.listen.lines}
              isSaving={savingStep}
              onComplete={() => void persistStepTransition("listen", "completed")}
              onBack={() => goToStep("learn")}
              onSkip={() => void persistStepTransition("listen", "skipped")}
            />
          )}

          {activeStep === "understand" && (
            <UnderstandStep
              content={payload.understand}
              isSaving={savingStep}
              onComplete={() => void persistStepTransition("understand", "completed")}
              onBack={() => goToStep("listen")}
              onSkip={() => void persistStepTransition("understand", "skipped")}
            />
          )}

          {activeStep === "practice" && (
            <PracticeStep
              titleVi={payload.practice.titleVi}
              questions={payload.practice.questions}
              languageCode={session.languageCode}
              chineseScript={chineseScript}
              learnItems={payload.learn.items}
              listenLines={payload.listen.lines}
              isSaving={savingStep}
              onScoreChange={setPracticeStats}
              onComplete={() => void persistStepTransition("practice", "completed")}
              onBack={() => goToStep("understand")}
              onSkip={() => void persistStepTransition("practice", "skipped")}
            />
          )}

          {activeStep === "recall" && (
            <RecallStep
              languageCode={session.languageCode}
              chineseScript={chineseScript}
              titleVi={payload.recall.titleVi}
              srsQueue={srsQueue}
              fallbackCards={payload.recall.fallbackCards}
              isSaving={savingStep}
              onRateSrs={recordSrsCard}
              onFinishSession={() => void finishSession("completed")}
              onBack={() => goToStep("practice")}
            />
          )}
        </>
      )}
    </div>
  );
}

export default function LearningLoopPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto py-12 flex justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
        </div>
      }
    >
      <LearningLoopContent />
    </Suspense>
  );
}
