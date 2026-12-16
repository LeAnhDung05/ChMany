"use client";

import { useEffect, useState } from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import { sceneFor } from "@/lib/learning/scenes";
import { useAuthStore } from "@/stores/auth-store";
import { useSceneReviewStore } from "@/stores/scene-review-store";
import { useMistakeNotebookStore } from "@/stores/mistake-notebook-store";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import { prefetchSpeechBatch, stopSpeech } from "@/lib/speech";
import type { LanguageCode } from "@/types";
import { Classmate } from "./Classmate";

interface Props {
  language: LanguageCode;
  contentRef: string;
  traditional?: boolean;
  review?: boolean;
  onContinue?: () => void;
  onChangeLanguage?: (lang: LanguageCode) => void;
}

const primary = "chmany-violet-gradient chmany-cta-shadow flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold text-white transition-all hover:opacity-95";
const quiet = "min-h-11 rounded-xl px-3 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors";

export function SpeakingLesson(props: Props) {
  const userId = useAuthStore(s => s.user?.id);
  return <ScenePlayer key={[userId, props.contentRef, props.language, props.review].join(":")} {...props} />;
}

function ScenePlayer({ language, contentRef, traditional = false, review, onContinue, onChangeLanguage }: Props) {
  const user = useAuthStore(s => s.user);
  const [step, setStep] = useState(review ? 2 : 0);
  const [pick, setPick] = useState<number>();
  const [hint, setHint] = useState(false);
  const [assisted, setAssisted] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [saved, setSaved] = useState(false);
  const [script, setScript] = useState(traditional || (language === "zh" && user?.preferredChineseScript === "traditional"));
  useEffect(() => setScript(traditional || (language === "zh" && user?.preferredChineseScript === "traditional")), [traditional, language, user?.preferredChineseScript]);
  useEffect(() => () => stopSpeech(), [step, language]);
  const scene = sceneFor(language, contentRef, script);
  const reverse = Boolean(review && step >= 2 && scene?.id === "zh_b01_initials");
  const transfer = Boolean(review && step >= 2 && scene?.id === "de_b01_alphabet");
  const question = scene
    ? reverse ? "你好！" : transfer ? "Willkommen im Club! Wie heißt du?" : scene.question
    : "";
  const answer = scene ? (reverse ? scene.question : scene.answer) : "";

  // Proactively pre-warm visible trial phrases so clicking "Nghe" starts in 0ms
  useEffect(() => {
    if (!scene) return;
    const phrases = [question, answer];
    if (scene.id === "de_b01_alphabet") phrases.push("Ich heiße");
    prefetchSpeechBatch(phrases, language, {
      variant: script ? "taiwan" : "standard",
    });
  }, [scene, question, answer, language, script]);

  if (!scene) return null;
  const correct = pick === scene.correct;
  const showHelp = step !== 2 || hint || reveal;
  const stages = ["Xem mẫu", "Thử trả lời", "Tự nói", "Đã luyện xong"];
  const title = [scene.title, "Chọn câu trả lời", reverse ? "Đổi vai và hỏi tên bạn mới" : transfer ? "Gặp bạn ở câu lạc bộ" : "Đến lượt bạn nói", "Bạn vừa luyện xong một đoạn hội thoại"][step];
  function retry() {
    setStep(2);
    setAssisted(true);
    setHint(false);
    setReveal(false);
  }
  const audio = (text: string, label: string, withSettings = false) => (
    <AudioPronounceButton text={text} language={language} variant={script ? "taiwan" : "standard"}
      showVoiceSettings={withSettings} label={label} className="mt-1" />
  );
  return (
    <section data-testid="speaking-lesson" aria-label="Luyện hội thoại" className="mx-auto w-full max-w-2xl rounded-[24px] border border-border/90 bg-card text-foreground chmany-soft-shadow">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-[23px] border-b border-border/80 bg-muted/55 px-4 py-3 sm:px-6">
        <span className="flex items-center gap-2 text-sm font-bold text-primary"><BookOpen size={18} />
          {review ? "Ôn lại câu đã học" : "Hội thoại · 3 phút"}
        </span>
        {onChangeLanguage ? (
          <div role="group" aria-label="Ngôn ngữ học" className="flex rounded-full border border-border bg-card p-1">
            {(["de","zh"] as const).map(code => <button key={code} type="button" aria-pressed={code === language}
              className="min-h-9 rounded-full px-3 text-xs sm:text-sm font-bold transition-all aria-pressed:chmany-violet-gradient aria-pressed:text-white aria-pressed:shadow-xs"
              onClick={() => onChangeLanguage(code)}>{code === "de" ? "Tiếng Đức" : "Tiếng Trung"}</button>)}
          </div>
        ) : <span className="text-sm font-semibold">{language === "de" ? "Tiếng Đức" : "Tiếng Trung"}</span>}
      </div>
      <div className="p-4 sm:p-7">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="flex gap-1" aria-hidden>{[0,1,2].map(i => <span key={i} className={"h-1 w-5 rounded-full " + (step >= i ? "bg-primary" : "bg-border")} />)}</span>
          <span>{Math.min(step + 1, 3)} / 3 · {stages[step]}</span>
          {language === "zh" && <button type="button" className="ml-auto min-h-9 font-semibold text-primary underline underline-offset-4" onClick={() => setScript(!script)}>{script ? "Dùng giản thể" : "Dùng phồn thể"}</button>}
        </div>
        <h2 aria-live="polite" className="mb-4 mt-2 text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
        <div className="flex items-center gap-3 rounded-2xl bg-background p-3 sm:gap-6 sm:p-4">
          <Classmate />
          <div className="min-w-0">
            <span className="text-xs font-bold text-primary">{scene.id === "de_b03_greetings" ? "Cô giáo" : "Bạn cùng lớp"}</span>
            <p lang={language} className="mt-1 break-words font-serif text-xl font-semibold leading-snug sm:text-[26px]">{question}</p>
            {showHelp && <>
              {scene.pronunciation && <p className="text-sm text-primary">{reverse ? "Nǐ hǎo!" : scene.pronunciation[0]}</p>}
              <p className="my-1 text-sm text-muted-foreground">{reverse ? "Xin chào!" : transfer ? "Chào mừng đến câu lạc bộ! Bạn tên là gì?" : scene.questionVi}</p>
            </>}
            {audio(question, "Nghe câu hỏi", true)}
          </div>
        </div>
        <div className="my-5 space-y-3" aria-live="polite">
          {step === 1 ? <>
            <p className="font-semibold">{scene.prompt}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {scene.options.map((option, i) => (
                <button type="button" key={i} lang={language} aria-pressed={pick === i}
                  className={"min-h-14 rounded-xl border p-2 text-lg font-semibold " + (pick !== i ? "hover:bg-muted" : correct ? "border-primary bg-accent" : "border-destructive text-destructive")}
                  onClick={() => {
                    if (pick === i) return;
                    setPick(i);
                    if (i !== scene.correct && user) {
                      const notebook = useMistakeNotebookStore.getState();
                      notebook.hydrateFromStorage();
                      notebook.recordMistake({ languageCode: language, prompt: scene.prompt, correctAnswer: scene.options[scene.correct], userWrongAnswer: option, explanationVi: scene.explanation, source: "lesson_drill" });
                    }
                  }}>{option}{scene.pronunciation && <span className="block text-sm font-normal">{scene.pronunciation[2+i]}</span>}</button>
              ))}
            </div>
            {pick !== undefined && <p className={"text-sm " + (correct ? "text-primary" : "text-foreground")}>
              <b>{correct ? "Đúng rồi. " : "Thử lại nhé. "}</b>{scene.explanation}</p>}
          </> : step === 2 && !reveal ? <>
            <p className="font-semibold">{reverse ? "Hãy hỏi tên người vừa chào bạn." : scene.task}</p>
            <p className="text-sm text-muted-foreground">{hint ? reverse ? "Bắt đầu bằng 你叫… (Nǐ jiào…)" : scene.hint : "Nói thành tiếng rồi tự đối chiếu. Bạn không cần bật mic."}</p>
          </> : <div className="border-l-[3px] border-primary pl-4">
            <span className="text-xs font-bold text-primary">{step === 0 ? "Bạn có thể đáp" : "Câu mẫu để đối chiếu"}</span>
            <p lang={language} className="font-serif text-xl sm:text-2xl font-semibold text-primary">{answer}</p>
            {scene.pronunciation && <p className="text-sm text-primary">{scene.pronunciation[reverse ? 0 : 1]}</p>}
            <p className="text-sm text-muted-foreground">{reverse ? scene.questionVi : scene.answerVi}</p>
            <div className="flex flex-wrap gap-x-2">
              {audio(answer, reverse ? "Nghe câu mẫu" : "Nghe câu trả lời")}
              {scene.id === "de_b01_alphabet" && audio("Ich heiße", "Nghe “Ich heiße”")}
            </div>
          </div>}
          {step === 3 && <p className="text-sm font-semibold text-primary">{assisted ? "Đã luyện với gợi ý hoặc thử lại" : "Đã tự nói và đối chiếu"}</p>}
          {step === 3 && <p className="text-sm text-muted-foreground">{saved ? "Đã lưu lịch ôn trên trình duyệt này. Khi đến hạn, câu hỏi sẽ xuất hiện ở Hôm nay." : "Lần luyện này chưa được lưu. Bạn có thể quay lại đây để thử nói lần nữa."}</p>}
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          {step === 0 && <button type="button" className={primary} onClick={() => setStep(1)}>Thử trả lời <ArrowRight size={16}/></button>}
          {step === 1 && <>
            <button type="button" className={quiet} onClick={() => { setStep(0); setPick(undefined); }}>Quay lại</button>
            {correct && <button type="button" className={primary} onClick={() => setStep(2)}>Tự nói <ArrowRight size={16}/></button>}
          </>}
          {step === 2 && (!reveal ? <>
            <button type="button" className={quiet} onClick={() => { setHint(!hint); setAssisted(true); }}>{hint ? "Ẩn gợi ý" : "Gợi ý"}</button>
            <button type="button" className={primary} onClick={() => setReveal(true)}>Xem câu mẫu</button>
          </> : <>
            <button type="button" className={quiet} onClick={retry}>Thử lại</button>
            <button type="button" className={primary} onClick={() => {
              setSaved(Boolean(user && useSceneReviewStore.getState().practice(user.id, scene, Boolean(review && !assisted))));
              setStep(3);
            }}>Mình đã nói được</button>
          </>)}
          {step === 3 && <>
            <button type="button" className={onContinue ? quiet : primary} onClick={() => { retry(); setAssisted(false); setPick(undefined); setStep(0); }}>Luyện lại từ đầu</button>
            {onContinue && <button type="button" className={primary} onClick={onContinue}>{review ? "Xong" : "Mở bài đầy đủ"} <ArrowRight size={16}/></button>}
          </>}
        </div>
      </div>
    </section>
  );
}
