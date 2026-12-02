"use client";

import { useState, useRef, useEffect } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { studentDataReadiness } from "@/config/student-data-readiness";
import { playSpeech } from "@/lib/speech";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import confetti from "canvas-confetti";
import {
  Volume2,
  Mic,
  Square,
  Play,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Star,
  Repeat,
} from "lucide-react";

interface ShadowingItem {
  id: string;
  languageCode: "de" | "zh";
  level: string;
  text: string;
  subText?: string; // IPA for German, Pinyin for Chinese
  traditionalText?: string;
  zhuyinText?: string;
  translationVi: string;
  contextNoteVi: string;
}

const SHADOWING_ITEMS: ShadowingItem[] = [
  // --- GERMAN (A1 - B2) ---
  {
    id: "sh_de_1",
    languageCode: "de",
    level: "A1",
    text: "Guten Tag! Ich heiße Anna und ich lerne fleißig Deutsch.",
    subText: "[ˈɡuːtn̩ ˈtaːk ɪç ˈhaɪ̯sə ˈana ʊnt ɪç ˈlɛʁnə ˈflaɪ̯sɪç dɔɪ̯tʃ]",
    translationVi: "Xin chào! Tôi tên là Anna và tôi đang chăm chỉ học tiếng Đức.",
    contextNoteVi: "Chú ý phát âm đuôi '-ig' phát âm nhẹ như 'ich' [ɪç] trong tiếng Đức chuẩn Hannover.",
  },
  {
    id: "sh_de_2",
    languageCode: "de",
    level: "A2",
    text: "Könnten Sie mir bitte sagen, wie ich zum Hauptbahnhof komme?",
    subText: "[ˈkœntn̩ ziː miːɐ̯ ˈbɪtə ˈzaːɡn̩ viː ɪç tsuːm ˈhaʊ̯ptbaːnˌhoːf ˈkɔmə]",
    translationVi: "Ngài có thể vui lòng chỉ cho tôi đường đến ga trung tâm được không ạ?",
    contextNoteVi: "Cụm 'Könnten Sie...' diễn đạt lời thỉnh cầu lịch sự đặc trưng trong văn hóa Đức.",
  },
  {
    id: "sh_de_3",
    languageCode: "de",
    level: "B1",
    text: "Das duale Ausbildungssystem verbindet theoretisches Wissen mit praktischer Berufserfahrung.",
    subText: "[das duˈaːlə ˈaʊ̯sˌbɪldʊŋs-zʏsˌteːm fɛɐ̯ˈbɪndət teoˈʁeːtɪʃəs ˈvɪsn̩ mɪt ˈpʁaktɪʃɐ bəˈʁuːfsʔɛɐ̯ˌfaːʁʊŋ]",
    translationVi: "Hệ thống đào tạo kép kết hợp nhuần nhuyễn giữa kiến thức lý thuyết và kinh nghiệm làm việc thực tế.",
    contextNoteVi: "Câu trọng tâm thường gặp trong bài phỏng vấn du học nghề và thuyết trình B1 Goethe.",
  },
  {
    id: "sh_de_4",
    languageCode: "de",
    level: "B2",
    text: "Aus meiner Perspektive überwiegen die Vorteile dieser zukunftsweisenden Technologie deutlich.",
    subText: "[aʊ̯s ˈmaɪ̯nɐ pɛʁspɛkˈtiːvə ˌyːbɐˈviːɡn̩ diː ˈfoːɐ̯taɪ̯lə ˈdiːzɐ ˈtsuːkʊnftsvai̯zn̩dn̩ tɛçnoloˈɡiː ˈdɔɪ̯tlɪç]",
    translationVi: "Theo quan điểm của tôi, những ưu điểm của công nghệ hướng tới tương lai này vượt trội rõ rệt.",
    contextNoteVi: "Văn phong học thuật cao cấp dành cho bài thi nói và viết luận telc B2 / TestDaF.",
  },

  // --- CHINESE (HSK 1 - 4 & TOCFL BAND A-B) ---
  {
    id: "sh_zh_1",
    languageCode: "zh",
    level: "HSK 1",
    text: "很高兴认识你，欢迎你来中国旅游！",
    subText: "Hěn gāoxìng rènshi nǐ, huānyíng nǐ lái Zhōngguó lǚyóu!",
    traditionalText: "很高興認識你，歡迎你來中國旅遊！",
    zhuyinText: "ㄏㄣˇ ㄍㄠ ㄒㄧㄥˋ ㄖㄣˋ ㄕ˙ ㄋㄧˇ，ㄏㄨㄢ ㄧㄥˊ ㄋㄧˇ ㄌㄞˊ ㄓㄨㄥ ㄍㄨㄛˊ ㄌㄩˇ ㄧㄡˊ！",
    translationVi: "Rất vui được làm quen với bạn, hoan nghênh bạn đến Trung Quốc du lịch!",
    contextNoteVi: "Chú ý thanh điệu: '高兴' (gāoxìng) thanh 1 đi với thanh 4 dứt khoát.",
  },
  {
    id: "sh_zh_2",
    languageCode: "zh",
    level: "HSK 2",
    text: "虽然今天天气很冷，但是我的心情非常好。",
    subText: "Suīrán jīntiān tiānqì hěn lěng, dànshì wǒ de xīnqíng fēicháng hǎo.",
    traditionalText: "雖然今天天氣很冷，但是我的心情非常好。",
    zhuyinText: "ㄙㄨㄟ ㄖㄢˊ ㄐㄧㄣ ㄊㄧㄢ ㄊㄧㄢ ㄑㄧˋ ㄏㄣˇ ㄌㄥˇ，ㄉㄢˋ ㄕˋ ㄨㄛˇ ˙ㄉㄜ ㄒㄧㄣ ㄑㄧㄥˊ ㄈㄟ ㄔㄤˊ ㄏㄠˇ。",
    translationVi: "Mặc dù hôm nay thời tiết rất lạnh, nhưng tâm trạng của tôi vô cùng tốt.",
    contextNoteVi: "Cấu trúc liên từ tương phản '虽然...但是...' nhấn mạnh sự đối lập tự nhiên.",
  },
  {
    id: "sh_zh_3",
    languageCode: "zh",
    level: "HSK 3",
    text: "请你把桌子上的会议资料整理好，再发给王经理。",
    subText: "Qǐng nǐ bǎ zhuōzi shàng de huìyì zīliào zhěnglǐ hǎo, zài fā gěi Wáng jīnglǐ.",
    traditionalText: "請你把桌子上的會議資料整理好，再發給王經理。",
    zhuyinText: "ㄑㄧㄥˇ ㄋㄧˇ ㄅㄚˇ ㄓㄨㄛ ˙ㄗ ㄕㄤˋ ˙ㄉㄜ ㄏㄨㄟˋ ㄧˋ ㄗ ㄌㄧㄠˋ ㄓㄥˇ ㄌㄧˇ ㄏㄠˇ，ㄗㄞˋ ㄈㄚ ㄍㄟˇ ㄨㄤˊ ㄐㄧㄥ ㄌㄧˇ。",
    translationVi: "Xin bạn hãy thu dọn gọn gàng tài liệu cuộc họp trên bàn, rồi gửi cho Giám đốc Vương.",
    contextNoteVi: "Câu chữ 把 chuẩn văn phòng: nhấn mạnh tân ngữ 'tài liệu' đã được xử lý 'gọn gàng'.",
  },
  {
    id: "sh_zh_4",
    languageCode: "zh",
    level: "TOCFL Band A",
    text: "搭捷運的時候，進站前請記得刷悠遊卡喔！",
    subText: "Dā jiéyùn de shíhòu, jìn zhàn qián qǐng jìde shuā yōuyóukǎ o!",
    traditionalText: "搭捷運的時候，進站前請記得刷悠遊卡喔！",
    zhuyinText: "ㄉㄚ ㄐㄧㄝˊ ㄩㄣˋ ˙ㄉㄜ ㄕˊ ㄏㄡˋ，ㄐㄧㄣˋ ㄓㄢˋ ㄑㄧㄢˊ ㄑㄧㄥˇ ㄐㄧˋ ㄉㄜˊ ㄕㄨㄚ ㄧㄡ ㄧㄡˊ ㄎㄚˇ ㄛ！",
    translationVi: "Khi đi tàu điện ngầm, trước khi qua cổng vào ga nhớ quẹt thẻ EasyCard nhé!",
    contextNoteVi: "Ngữ điệu tự nhiên chuẩn Đài Loan với trợ từ tình thái '喔' (o) thân thiện ở cuối câu.",
  },
  {
    id: "sh_zh_5",
    languageCode: "zh",
    level: "TOCFL Band B",
    text: "指導教授鼓勵我們在專題報告中提出具體的解決方案。",
    subText: "Zhǐdǎo jiàoshòu gǔlì wǒmen zài zhuāntí bàogào zhōng tíchū jùtǐ de jiějué fāng'àn.",
    traditionalText: "指導教授鼓勵我們在專題報告中提出具體的解決方案。",
    zhuyinText: "ㄓˇ ㄉㄠˇ ㄐㄧㄠˋ ㄕㄡˋ ㄍㄨˇ ㄌㄧˋ ㄨㄛˇ ˙ㄇㄣ ㄗㄞˋ ㄓㄨㄢ ㄊㄧˊ ㄅㄠˋ ㄍㄠˋ ㄓㄨㄥ ㄊㄧˊ ㄔㄨ ㄐㄩˋ ㄊㄧˇ ˙ㄉㄜ ㄐㄧㄝˇ ㄐㄩㄝˊ ㄈㄤ ㄢˋ。",
    translationVi: "Giáo sư hướng dẫn khuyến khích chúng tôi đưa ra các phương án giải quyết cụ thể trong bài báo cáo chuyên đề.",
    contextNoteVi: "Thuật ngữ học thuật giảng đường đại học Đài Loan, chữ Phồn thể chuẩn xác.",
  },
];

export default function ShadowingPage() {
  const { user } = useAuthStore();
  const { activeLanguage } = useRouteLanguage();
  const [selectedScript, setSelectedScript] = useState<"simplified" | "traditional">(
    user?.preferredChineseScript === "traditional" ? "traditional" : "simplified"
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [speechRate, setSpeechRate] = useState<0.75 | 1.0>(1.0);
  const [isLooping, setIsLooping] = useState(false);
  const [isPlayingModel, setIsPlayingModel] = useState(false);

  // Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlayingUserAudio, setIsPlayingUserAudio] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [evaluationFeedback, setEvaluationFeedback] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<NodeJS.Timeout | null>(null);
  const userAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const loopTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync preferred Chinese script from user profile
  useEffect(() => {
    if (user?.preferredChineseScript) {
      setSelectedScript(user.preferredChineseScript);
    }
  }, [user?.preferredChineseScript]);

  // Reset sentence index when switching language
  useEffect(() => {
    setCurrentIndex(0);
  }, [activeLanguage]);

  // Filter items matching active language
  const items = SHADOWING_ITEMS.filter((item) => item.languageCode === activeLanguage);
  const currentItem = items[currentIndex] || items[0];

  const clearRecordedAudio = () => {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setAudioUrl(null);
  };

  // Reset recording when changing sentence or language, and clean up timers/URLs on unmount
  useEffect(() => {
    clearRecordedAudio();
    setIsRecording(false);
    setEvaluationFeedback(null);
    setRecordingSeconds(0);
    if (loopTimerRef.current) {
      clearTimeout(loopTimerRef.current);
      loopTimerRef.current = null;
    }
    setIsPlayingModel(false);
  }, [currentIndex, activeLanguage]);

  useEffect(() => {
    return () => {
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
    };
  }, []);

  // Model audio playback using genuine playSpeech onEnd callback with loop support
  const handlePlayModel = () => {
    if (!currentItem) return;
    if (loopTimerRef.current) {
      clearTimeout(loopTimerRef.current);
      loopTimerRef.current = null;
    }
    setIsPlayingModel(true);

    const textToSpeak =
      activeLanguage === "zh" && selectedScript === "traditional" && currentItem.traditionalText
        ? currentItem.traditionalText
        : currentItem.text;

    const variant =
      activeLanguage === "zh" && selectedScript === "traditional" ? "taiwan" : "standard";

    playSpeech(
      textToSpeak,
      activeLanguage,
      speechRate,
      () => {
        if (isLooping) {
          loopTimerRef.current = setTimeout(() => {
            playSpeech(
              textToSpeak,
              activeLanguage,
              speechRate,
              () => setIsPlayingModel(false),
              { variant }
            );
          }, 500);
        } else {
          setIsPlayingModel(false);
        }
      },
      { variant }
    );
  };

  // Start Mic Recording
  const handleStartRecording = async () => {
    try {
      clearRecordedAudio();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(audioBlob);
        audioUrlRef.current = url;
        setAudioUrl(url);
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      recordTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Mic access denied:", err);
      alert("Vui lòng cho phép quyền truy cập Micro trên trình duyệt để ghi âm giọng đọc của bạn.");
    }
  };

  // Stop Mic Recording
  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    }
  };

  // Play User's recorded audio
  const handlePlayUserAudio = () => {
    if (!audioUrl) return;
    if (userAudioRef.current) {
      userAudioRef.current.play();
      setIsPlayingUserAudio(true);
      userAudioRef.current.onended = () => setIsPlayingUserAudio(false);
    }
  };

  // Self Evaluation
  const handleRate = (rating: "perfect" | "good" | "practice") => {
    if (rating === "perfect") {
      setEvaluationFeedback("Xuất sắc! Ngữ điệu và phát âm chuẩn xác như người bản ngữ.");
      confetti({ particleCount: 60, spread: 55, origin: { y: 0.7 } });
    } else if (rating === "good") {
      setEvaluationFeedback("Rất tốt! Âm điệu rõ ràng, hãy thử tăng tốc độ 1.0x để câu nói thêm lưu loát.");
    } else {
      setEvaluationFeedback("Đừng nản lòng! Hãy bật tốc độ 0.75x nghe lại từng âm và nhại lại theo nhịp.");
    }

    if (user && studentDataReadiness.durablePersistence && currentItem && rating !== "practice") {
      const xpAmount = rating === "perfect" ? 15 : 10;
      const todayKey = new Date().toISOString().slice(0, 10);
      void browserLearningClient
        .awardPracticeXp({
          amount: xpAmount,
          source: "shadowing",
          descriptionVi: `Luyện phát âm Shadowing (${currentItem.level})`,
          idempotencyKey: `shadowing:${currentItem.id}:${todayKey}`,
          metadata: { itemId: currentItem.id, rating, language: activeLanguage },
        })
        .then((res) => {
          if (res.xpResult?.awarded) {
            setEvaluationFeedback((prev) =>
              prev ? `${prev} (Đã cộng +${xpAmount} XP lên máy chủ)` : `Đã cộng +${xpAmount} XP!`
            );
          }
        })
        .catch(() => {});
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              <span>Phòng Luyện Âm & Shadowing</span>
            </h1>
            <Badge variant={activeLanguage === "de" ? "german" : "chinese"}>
              {activeLanguage === "de" ? "🇩🇪 Tiếng Đức" : "🇨🇳 Tiếng Trung"}
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Kỹ thuật nhại âm (Shadowing) kết hợp phát âm trình duyệt Web Speech API giúp luyện nhịp điệu, ngữ điệu và phản xạ nói.
          </p>
        </div>

        {/* CHINESE SCRIPT TOGGLE */}
        {activeLanguage === "zh" && (
          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs">
            <button
              onClick={() => setSelectedScript("simplified")}
              className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                selectedScript === "simplified" ? "bg-white text-primary shadow-sm" : "text-slate-600"
              }`}
            >
              Giản thể (简体)
            </button>
            <button
              onClick={() => setSelectedScript("traditional")}
              className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                selectedScript === "traditional" ? "bg-white text-primary shadow-sm" : "text-slate-600"
              }`}
            >
              Phồn thể (繁體)
            </button>
          </div>
        )}
      </div>

      {/* MAIN SHADOWING CARD */}
      <Card className="border-2 border-slate-200 shadow-md bg-white rounded-2xl overflow-hidden">
        {/* CARD TOP BAR */}
        <div className="bg-slate-50/80 px-6 py-3 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs font-bold bg-white text-primary border-primary/30">
              Trình độ: {currentItem?.level}
            </Badge>
            <span className="text-xs text-slate-400 font-semibold">
              Câu {currentIndex + 1} / {items.length}
            </span>
          </div>

          {/* PLAYBACK CONTROLS (SPEED & LOOP) */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSpeechRate(speechRate === 1.0 ? 0.75 : 1.0)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all border ${
                speechRate === 0.75
                  ? "bg-amber-100 border-amber-300 text-amber-900 shadow-sm"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
              title="Chỉnh tốc độ giọng đọc mẫu"
            >
              Tốc độ: {speechRate}x
            </button>

            <button
              onClick={() => setIsLooping(!isLooping)}
              className={`p-1.5 rounded-lg border text-xs font-bold transition-all ${
                isLooping
                  ? "bg-indigo-100 border-indigo-300 text-indigo-900 shadow-sm"
                  : "bg-white border-slate-200 text-slate-400 hover:bg-slate-50"
              }`}
              title="Lặp lại tự động 2 lần"
            >
              <Repeat className="h-4 w-4" />
            </button>
          </div>
        </div>

        <CardContent className="p-6 sm:p-8 space-y-6">
          {/* NATIVE SENTENCE DISPLAY */}
          <div className="text-center space-y-3 py-2">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug tracking-tight">
              {activeLanguage === "zh" && selectedScript === "traditional" && currentItem?.traditionalText
                ? currentItem.traditionalText
                : currentItem?.text}
            </h2>

            {/* PHONETIC TRANSCRIPTION (IPA / PINYIN / ZHUYIN) */}
            <div className="text-xs sm:text-sm font-semibold text-primary font-mono bg-indigo-50/50 py-1.5 px-4 rounded-xl inline-block max-w-xl mx-auto border border-indigo-100">
              {activeLanguage === "zh" && selectedScript === "traditional" && currentItem?.zhuyinText
                ? currentItem.zhuyinText
                : currentItem?.subText}
            </div>

            {/* VIETNAMESE MEANING */}
            <p className="text-sm font-medium text-slate-600 pt-1">
              "{currentItem?.translationVi}"
            </p>
          </div>

          {/* CULTURAL / PRONUNCIATION TIP */}
          {currentItem?.contextNoteVi && (
            <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200/60 text-xs text-amber-900 flex items-start gap-2.5">
              <Sparkles className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <span className="font-bold">Mẹo phát âm chuẩn: </span>
                <span>{currentItem.contextNoteVi}</span>
              </div>
            </div>
          )}

          {/* AUDIO COMPARISON STAGE */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {/* MODEL VOICE BUTTON */}
            <div className="p-4 rounded-xl border-2 border-primary/20 bg-gradient-to-b from-indigo-50/30 to-white flex flex-col justify-between items-center text-center space-y-3">
              <span className="text-[11px] font-bold text-primary uppercase tracking-wider">
                Phát Âm Mẫu (Trình Duyệt)
              </span>
              <Button
                onClick={handlePlayModel}
                disabled={isPlayingModel}
                className="w-full h-11 bg-primary hover:bg-primary/95 text-white font-bold text-xs gap-2 rounded-xl shadow-sm"
              >
                <Volume2 className={`h-4 w-4 ${isPlayingModel ? "animate-ping" : ""}`} />
                <span>{isPlayingModel ? "Đang phát âm mẫu..." : "Nghe Giọng Đọc Mẫu"}</span>
              </Button>
              <span className="text-[11px] text-slate-400">
                Tốc độ: {speechRate}x • Giọng chuẩn quốc tế
              </span>
            </div>

            {/* USER MIC RECORDING */}
            <div className="p-4 rounded-xl border-2 border-slate-200 bg-gradient-to-b from-slate-50 to-white flex flex-col justify-between items-center text-center space-y-3">
              <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                Giọng Thu Âm Của Bạn
              </span>

              {isRecording ? (
                <Button
                  onClick={handleStopRecording}
                  className="w-full h-11 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs gap-2 rounded-xl shadow-sm animate-pulse"
                >
                  <Square className="h-4 w-4" />
                  <span>Dừng thu âm ({recordingSeconds}s)</span>
                </Button>
              ) : (
                <Button
                  onClick={handleStartRecording}
                  variant="outline"
                  className="w-full h-11 border-rose-300 text-rose-700 hover:bg-rose-50 font-bold text-xs gap-2 rounded-xl shadow-sm"
                >
                  <Mic className="h-4 w-4 text-rose-600" />
                  <span>{audioUrl ? "Thu âm lại giọng bạn" : "Bắt đầu thu âm giọng bạn"}</span>
                </Button>
              )}

              {/* USER AUDIO PLAYBACK */}
              {audioUrl ? (
                <div className="w-full flex items-center justify-center gap-2">
                  <button
                    onClick={handlePlayUserAudio}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200"
                  >
                    <Play className="h-3 w-3 fill-emerald-600" />
                    <span>{isPlayingUserAudio ? "Đang phát lại..." : "Nghe lại giọng bạn"}</span>
                  </button>
                  <audio ref={userAudioRef} src={audioUrl} className="hidden" />
                </div>
              ) : (
                <span className="text-[11px] text-slate-400">
                  Nhấn micro để luyện nhại lại ngay sau câu mẫu
                </span>
              )}
            </div>
          </div>

          {/* SELF ASSESSMENT / RATING */}
          {audioUrl && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3 animate-in fade-in-50">
              <span className="text-xs font-bold text-slate-700 block">
                Tự đánh giá độ chuẩn xác so với giọng mẫu:
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleRate("practice")}
                  className="h-8 text-xs font-semibold hover:border-amber-400"
                >
                  <Star className="h-3.5 w-3.5 text-slate-400 mr-1" />
                  <span>Cần luyện thêm</span>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleRate("good")}
                  className="h-8 text-xs font-semibold hover:border-emerald-400"
                >
                  <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-400 mr-1" />
                  <span>Khá chuẩn xác</span>
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleRate("perfect")}
                  className="h-8 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                  <span>Hoàn hảo (Giống bản xứ)</span>
                </Button>
              </div>

              {evaluationFeedback && (
                <p className="text-xs font-semibold text-primary pt-1 animate-in zoom-in-95">
                  ✨ {evaluationFeedback}
                </p>
              )}
            </div>
          )}

          {/* NAVIGATION BAR (PREV / NEXT) */}
          <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((prev) => prev - 1)}
              className="gap-1 text-xs font-semibold"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Câu trước</span>
            </Button>

            <Button
              variant="default"
              size="sm"
              disabled={currentIndex === items.length - 1}
              onClick={() => setCurrentIndex((prev) => prev + 1)}
              className="gap-1 text-xs font-semibold"
            >
              <span>Câu kế tiếp</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

