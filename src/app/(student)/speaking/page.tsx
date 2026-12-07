"use client";

import { useState, useRef, useEffect } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { studentDataReadiness } from "@/config/student-data-readiness";
import confetti from "canvas-confetti";
import { SkillBankPracticeWidget } from "@/components/skills/SkillBankPracticeWidget";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AudioPronounceButton } from "@/components/ui/audio-pronounce-button";
import {
  Mic,
  Square,
  Clock,
  AlertCircle,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Sparkles,
  Trophy,
  Check,
} from "lucide-react";

interface SpeakingTopic {
  id: string;
  title: string;
  level: string;
  instructions: string;
  starters: string[];
  vocabBank: { word: string; meaning: string }[];
  steps: string[];
}

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
}

interface BrowserSpeechRecognitionResult {
  isFinal: boolean;
  0: BrowserSpeechRecognitionAlternative;
}

interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: ArrayLike<BrowserSpeechRecognitionResult>;
}

interface BrowserSpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const GERMAN_SPEAKING_TOPICS: SpeakingTopic[] = [
  {
    id: "de_sp_1",
    title: "Bài 1: Giới thiệu bản thân & Nghề nghiệp (Goethe A1 Sprechen Teil 1)",
    level: "A1",
    instructions:
      "Giới thiệu bản thân trong 60 giây:\n- Tên, tuổi, quê quán\n- Nơi sinh sống hiện tại và nghề nghiệp\n- Sở thích và ngôn ngữ bạn có thể nói",
    starters: [
      "Mein Name ist Nam. Ich heiße Nam. (Tên tôi là Nam)",
      "Ich bin zwanzig Jahre alt und komme aus Vietnam. (Tôi 20 tuổi và đến từ Việt Nam)",
      "Zurzeit wohne ich in Hanoi und arbeite als Ingenieur. (Hiện tại tôi sống ở Hà Nội và làm kỹ sư)",
      "In meiner Freizeit spiele ich gerne Fußball und höre Musik. (Trong thời gian rảnh tôi thích đá bóng và nghe nhạc)",
      "Ich lerne Deutsch, weil ich in Deutschland arbeiten möchte. (Tôi học tiếng Đức vì muốn làm việc tại Đức)",
    ],
    vocabBank: [
      { word: "heißen", meaning: "tên là" },
      { word: "wohnen", meaning: "sinh sống" },
      { word: "Beruf", meaning: "nghề nghiệp" },
      { word: "Freizeit", meaning: "thời gian rảnh" },
      { word: "Deutsch", meaning: "tiếng Đức" },
    ],
    steps: [
      "Chào hỏi lịch sự: 'Guten Tag / Hallo zusammen!'.",
      "Nói các câu đơn giản, chú ý đặt động từ ở vị trí số 2 (V2).",
      "Kết thúc lịch sự: 'Vielen Dank für Ihre Aufmerksamkeit!' (Cảm ơn mọi người đã chú ý lắng nghe).",
    ],
  },
  {
    id: "de_sp_2",
    title: "Bài 2: Kế hoạch cuối tuần & Thời gian rảnh (Goethe A2 Sprechen Teil 2)",
    level: "A2",
    instructions:
      "Nói trong khoảng 60-90 giây về chủ đề: 'Was machen Sie am Wochenende?':\n- Bạn dự định đi đâu và đi với ai?\n- Bạn sẽ làm những hoạt động gì?\n- Thời tiết dự kiến ra sao?",
    starters: [
      "Am kommenden Wochenende habe ich vor, meine Freunde zu treffen. (Cuối tuần tới tôi dự định gặp bạn bè)",
      "Am Samstagmorgen fahre ich mit dem Zug aufs Land. (Sáng thứ Bảy tôi đi tàu về vùng ngoại ô)",
      "Wenn das Wetter schön ist, machen wir ein Picknick im Park. (Nếu thời tiết đẹp, chúng tôi sẽ dã ngoại ở công viên)",
      "Am Sonntagabend bleibe ich zu Hause und ruhe mich aus. (Tối Chủ nhật tôi ở nhà nghỉ ngơi)",
    ],
    vocabBank: [
      { word: "Wochenende", meaning: "cuối tuần" },
      { word: "Freunde", meaning: "bạn bè" },
      { word: "Picknick", meaning: "buổi dã ngoại" },
      { word: "Wetter", meaning: "thời tiết" },
      { word: "Hause", meaning: "ở nhà" },
    ],
    steps: [
      "Nêu tổng quan kế hoạch cuối tuần.",
      "Phân chia rõ thứ Bảy (Samstag) và Chủ nhật (Sonntag) bằng liên từ (zuerst, danach, am Ende).",
      "Sử dụng cấu trúc câu phụ với 'weil' hoặc 'wenn' để đạt chuẩn điểm A2.",
    ],
  },
  {
    id: "de_sp_3",
    title: "Bài 3: Thuyết trình mua sắm Online vs Cửa hàng (Goethe B1 Sprechen Teil 2)",
    level: "B1",
    instructions:
      "Thuyết trình ngắn (khoảng 90 giây) về chủ đề: 'Soll man online einkaufen?':\n- Giới thiệu chủ đề và trải nghiệm cá nhân của bạn\n- Tình hình mua sắm online tại Việt Nam\n- Ưu điểm và nhược điểm\n- Quan điểm cá nhân của bạn",
    starters: [
      "Das Thema meiner Präsentation lautet: Einkaufen im Internet.",
      "Meine persönlichen Erfahrungen zeigen, dass Online-Shopping sehr bequem ist.",
      "In Vietnam kaufen immer mehr junge Leute online ein.",
      "Ein großer Vorteil ist die Zeitersparnis, aber ein Nachteil ist die Qualität.",
      "Meiner Meinung nach sollte man wichtige Dinge im Geschäft kaufen.",
    ],
    vocabBank: [
      { word: "Internet", meaning: "mạng Internet" },
      { word: "bequem", meaning: "tiện lợi" },
      { word: "Vorteil", meaning: "ưu điểm" },
      { word: "Nachteil", meaning: "nhược điểm" },
      { word: "Meinung", meaning: "quan điểm" },
    ],
    steps: [
      "Cấu trúc bài thuyết trình 5 phần chuẩn Viện Goethe: Mở bài, Kinh nghiệm, Tình hình thực tế, Ưu/Nhược điểm, Kết luận.",
      "Sử dụng liên từ nối câu như 'einerseits ... andererseits', 'sowohl ... als auch'.",
      "Kiểm soát ngữ điệu, nói trôi chảy và phát âm rõ các âm cuối.",
    ],
  },
];

const CHINESE_SPEAKING_TOPICS: SpeakingTopic[] = [
  {
    id: "zh_sp_1",
    title: "Bài 1: Tự giới thiệu bản thân & Gia đình (HSK 1 / TOCFL Level 1)",
    level: "HSK 1",
    instructions:
      "Giới thiệu bản thân bằng tiếng Trung trong khoảng 60 giây:\n- Tên, quốc tịch và công việc\n- Gia đình có bao nhiêu người\n- Bạn thích học tiếng Trung vì lý do gì",
    starters: [
      "你好！我叫小安，我是越南人。(Nǐ hǎo! Wǒ jiào Xiǎo Ān, wǒ shì Yuènán rén.)",
      "我今年二十岁，我是大学生。(Wǒ jīnnián èrshí suì, wǒ shì dàxuéshēng.)",
      "我家有四口人：爸爸、妈妈、姐姐和我。(Wǒ jiā yǒu sì kǒu rén: bàba, māma, jiějie hé wǒ.)",
      "我很喜欢学中文，因为中文很有意思。(Wǒ hěn xǐhuan xué Zhōngwén, yīnwèi Zhōngwén hěn yǒu yìsi.)",
    ],
    vocabBank: [
      { word: "越南人 (Yuènán rén)", meaning: "người Việt Nam" },
      { word: "今年 (jīnnián)", meaning: "năm nay" },
      { word: "口人 (kǒu rén)", meaning: "người (trong nhà)" },
      { word: "喜欢 (xǐhuan)", meaning: "thích thú" },
      { word: "有意思 (yǒu yìsi)", meaning: "thú vị" },
    ],
    steps: [
      "Phát âm to rõ từng thanh điệu (đặc biệt thanh 1 cao đều, thanh 4 phát dứt khoát).",
      "Ghép các câu đơn giản theo trật tự: Chủ ngữ + Động từ + Tân ngữ.",
      "Kết thúc lịch sự: 谢谢大家！(Xièxie dàjiā! - Cảm ơn mọi người).",
    ],
  },
  {
    id: "zh_sp_2",
    title: "Bài 2: Giới thiệu món ăn bạn yêu thích (HSK 2 / TOCFL Level 2)",
    level: "HSK 2",
    instructions:
      "Hãy nói trong khoảng 60-90 giây về chủ đề món ăn bạn yêu thích:\n- Tên món ăn là gì?\n- Món ăn có hương vị như thế nào (cay, ngọt, mặn)?\n- Bạn thường ăn cùng ai và ở đâu?",
    starters: [
      "今天我想介绍一下我最喜欢的一道菜。(Jīntiān wǒ xiǎng jièshào yíxià wǒ zuì xǐhuan de yí dào cài.)",
      "这道菜是北京烤鸭，它是很有名的传统菜。(Zhè dào cài shì Běijīng kǎoyā, tā shì hěn yǒumíng de chuántǒng cài.)",
      "它的味道很好，有点儿甜，也很香。(Tā de wèidao hěn hǎo, yǒudiǎnr tián, yě hěn xiāng.)",
      "每到周末，我都和家人一起去饭馆吃。(Měi dào zhōumò, wǒ dōu hé jiārén yìqǐ qù fànguǎn chī.)",
    ],
    vocabBank: [
      { word: "味道 (wèidao)", meaning: "hương vị" },
      { word: "有点儿 (yǒudiǎnr)", meaning: "hơi hơi" },
      { word: "传统 (chuántǒng)", meaning: "truyền thống" },
      { word: "饭馆 (fànguǎn)", meaning: "quán ăn / nhà hàng" },
      { word: "周末 (zhōumò)", meaning: "cuối tuần" },
    ],
    steps: [
      "Nêu rõ tên món ăn và bạn biết đến nó từ khi nào.",
      "Miêu tả cảm nhận về màu sắc và hương vị đặc trưng.",
      "Nói về ý nghĩa hoặc cảm xúc gắn bó của bạn với món ăn này.",
    ],
  },
  {
    id: "zh_sp_3",
    title: "Bài 3: Miêu tả một chuyến du lịch đáng nhớ (HSK 3 / TOCFL Band A-B)",
    level: "HSK 3",
    instructions:
      "Nói trong khoảng 90 giây về một chuyến đi du lịch của bạn:\n- Bạn đã đi đâu và đi bằng phương tiện gì?\n- Cảnh quan và con người ở đó ra sao?\n- Điều gì làm bạn ấn tượng nhất trong chuyến đi?",
    starters: [
      "去年夏天，我和好朋友一起去了北京旅行。(Qùnián xiàtiān, wǒ hé hǎo péngyou yìqǐ qùle Běijīng lǚxíng.)",
      "我们坐飞机去的，路上的风景非常美丽。(Wǒmen zuò fēijī qù de, lùshang de fēngjǐng fēicháng měilì.)",
      "那里的天气很舒服，当地人也非常热情。(Nàlǐ de tiānqì hěn shūfu, dāngdì rén yě fēicháng rèqíng.)",
      "这次旅行让我学到了很多新东西，我永远不会忘记。(Zhè cì lǚxíng ràng wǒ xué dàole hěn duō xīn dōngxi, wǒ yǒngyuǎn bú huì wàngjì.)",
    ],
    vocabBank: [
      { word: "旅行 (lǚxíng)", meaning: "du lịch" },
      { word: "风景 (fēngjǐng)", meaning: "phong cảnh" },
      { word: "热情 (rèqíng)", meaning: "nhiệt tình" },
      { word: "天气 (tiānqì)", meaning: "thời tiết" },
      { word: "忘记 (wàngjì)", meaning: "quên" },
    ],
    steps: [
      "Mở bài nêu thời gian, địa điểm và bạn đồng hành.",
      "Thân bài kể 2 hoạt động nổi bật nhất trong chuyến đi.",
      "Kết bài nêu cảm nghĩ và mong muốn quay trở lại.",
    ],
  },
];

interface AiSpeakingEvaluation {
  pronunciationScore: number;
  fluencyScore: number;
  grammarScore: number;
  coherenceScore: number;
  overallScore: number;
  transcription: string;
  feedbackVi: string;
  detectedIssues: string[];
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const commaIdx = result.indexOf(",");
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error("Không thể đọc dữ liệu ghi âm."));
    reader.readAsDataURL(blob);
  });
}

function cleanSpeechWord(raw: string): string {
  return raw.replace(/\s*\([^)]*\)/g, "").trim();
}

export default function SpeakingPage() {
  const { user } = useAuthStore();
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [permissionError, setPermissionError] = useState("");
  const [currentTopicIdx, setCurrentTopicIdx] = useState(0);
  const [showBeginnerHelp, setShowBeginnerHelp] = useState(true);

  // Speech-to-Text & Rubric Self-Check State
  const [transcript, setTranscript] = useState("");
  const [speechSupported, setSpeechSupported] = useState(true);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [practiceCompleted, setPracticeCompleted] = useState(false);
  const [xpAwardedMsg, setXpAwardedMsg] = useState<string | null>(null);
  const [validationNotice, setValidationNotice] = useState<string | null>(null);

  // Opt-in AI Speaking Evaluation State (connected to /api/ai/evaluate-speaking)
  const [aiSpeakingAvailable, setAiSpeakingAvailable] = useState<boolean>(false);
  const [aiEvaluating, setAiEvaluating] = useState<boolean>(false);
  const [aiEvaluation, setAiEvaluation] = useState<AiSpeakingEvaluation | null>(null);
  const [aiEvaluationError, setAiEvaluationError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognitionInstance | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordedBlobRef = useRef<Blob | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const topics = activeLanguage === "de" ? GERMAN_SPEAKING_TOPICS : CHINESE_SPEAKING_TOPICS;
  const activeTopic = topics[currentTopicIdx] || topics[0];

  useEffect(() => {
    if (typeof window !== "undefined") {
      const win = window as unknown as Record<string, unknown>;
      const hasSpeechRec = Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
      setSpeechSupported(hasSpeechRec);
    }
    fetch("/api/ai/evaluate-speaking", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { available?: boolean } | null) => {
        if (json && typeof json.available === "boolean") {
          setAiSpeakingAvailable(json.available);
        }
      })
      .catch(() => setAiSpeakingAvailable(false));
  }, []);

  const matchedVocabList = activeTopic.vocabBank.filter((v) => {
    const cleanTarget = cleanSpeechWord(v.word).toLowerCase();
    return cleanTarget.length > 0 && transcript.toLowerCase().includes(cleanTarget);
  });

  const resetTopicState = () => {
    if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
    recordedBlobRef.current = null;
    setRecordedAudioUrl(null);
    setIsRecording(false);
    setRecordingSeconds(0);
    setTranscript("");
    setCheckedSteps({});
    setPracticeCompleted(false);
    setValidationNotice(null);
    setXpAwardedMsg(null);
    setAiEvaluation(null);
    setAiEvaluationError(null);
  };

  const startRecording = async () => {
    setPermissionError("");
    if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
    recordedBlobRef.current = null;
    setRecordedAudioUrl(null);
    setPracticeCompleted(false);
    setValidationNotice(null);
    setXpAwardedMsg(null);
    setAiEvaluation(null);
    setAiEvaluationError(null);
    audioChunksRef.current = [];

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setPermissionError("Trình duyệt không hỗ trợ thu âm MediaRecorder.");
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        recordedBlobRef.current = audioBlob;
        const audioUrl = URL.createObjectURL(audioBlob);
        setRecordedAudioUrl(audioUrl);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      // Start Web Speech Recognition if supported
      if (typeof window !== "undefined") {
        const win = window as unknown as {
          SpeechRecognition?: new () => BrowserSpeechRecognitionInstance;
          webkitSpeechRecognition?: new () => BrowserSpeechRecognitionInstance;
        };
        const SpeechRecConstructor = win.SpeechRecognition || win.webkitSpeechRecognition;
        if (SpeechRecConstructor) {
          try {
            const rec = new SpeechRecConstructor();
            rec.lang = activeLanguage === "de" ? "de-DE" : "zh-CN";
            rec.continuous = true;
            rec.interimResults = true;
            rec.onresult = (event: BrowserSpeechRecognitionEvent) => {
              let fullText = "";
              for (let i = 0; i < event.results.length; i++) {
                fullText += event.results[i][0].transcript + " ";
              }
              setTranscript(fullText.trim());
            };
            rec.onerror = () => {
              // Ignore silent speech recognition errors
            };
            rec.start();
            recognitionRef.current = rec;
          } catch {
            // Continue recording audio even if speech recognition fails
          }
        }
      }

      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch {
      setPermissionError(
        "Không thể truy cập microphone. Vui lòng cấp quyền micro trong cài đặt trình duyệt."
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setIsRecording(false);
  };

  const handleEvaluateWithAI = async () => {
    if (aiEvaluating) return;
    const trimmedTranscript = transcript.trim();
    const blob = recordedBlobRef.current;

    if (!blob && trimmedTranscript.length < 3) {
      setAiEvaluationError(
        "Hãy ghi âm hoặc nhập văn bản bài nói trước khi gửi AI đánh giá."
      );
      return;
    }

    setAiEvaluating(true);
    setAiEvaluationError(null);
    setAiEvaluation(null);

    try {
      let audioBase64: string | undefined;
      let audioMimeType: "audio/webm" | undefined;
      if (blob && blob.size > 0 && blob.size <= 5_500_000) {
        audioBase64 = await blobToBase64(blob);
        audioMimeType = "audio/webm";
      }

      const res = await fetch("/api/ai/evaluate-speaking", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language: activeLanguage,
          targetLevel: activeTopic.level,
          prompt: `${activeTopic.title}\n${activeTopic.instructions}`,
          audioDurationSeconds: recordingSeconds,
          ...(trimmedTranscript.length >= 3 ? { transcript: trimmedTranscript } : {}),
          ...(audioBase64 ? { audioBase64, audioMimeType } : {}),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as Partial<AiSpeakingEvaluation> & {
        error?: string;
      };
      if (!res.ok) {
        setAiEvaluationError(
          json.error || "Không thể chấm bài nói AI lúc này. Bạn vẫn có thể tự kiểm tra cục bộ."
        );
        return;
      }
      if (typeof json.overallScore === "number") {
        setAiEvaluation({
          pronunciationScore: Number(json.pronunciationScore ?? 0),
          fluencyScore: Number(json.fluencyScore ?? 0),
          grammarScore: Number(json.grammarScore ?? 0),
          coherenceScore: Number(json.coherenceScore ?? 0),
          overallScore: Number(json.overallScore ?? 0),
          transcription: String(json.transcription ?? trimmedTranscript),
          feedbackVi: String(json.feedbackVi ?? ""),
          detectedIssues: Array.isArray(json.detectedIssues)
            ? json.detectedIssues.map(String)
            : [],
        });
      }
    } catch {
      setAiEvaluationError("Lỗi kết nối máy chủ khi chấm bài nói AI.");
    } finally {
      setAiEvaluating(false);
    }
  };

  const handleCompleteSelfCheck = async () => {
    const trimmedTranscript = transcript.trim();
    const hasEnoughAudio = Boolean(recordedAudioUrl) && recordingSeconds >= 5;
    const hasEnoughTranscript =
      activeLanguage === "zh"
        ? Array.from(trimmedTranscript).filter((c) => /\p{Script=Han}/u.test(c)).length >= 6
        : trimmedTranscript.split(/\s+/).filter(Boolean).length >= 6;

    if (!hasEnoughAudio && !hasEnoughTranscript) {
      setValidationNotice(
        "Hãy ghi âm tối thiểu 5 giây hoặc nhập/nhận diện tối thiểu 6 từ/chữ Hán đúng ngôn ngữ trước khi xác nhận hoàn thành bài luyện nói."
      );
      return;
    }

    setValidationNotice(null);
    setPracticeCompleted(true);

    if (user && studentDataReadiness.durablePersistence) {
      try {
        const todayIso = new Date().toISOString().slice(0, 10);
        const checkedCount = Object.values(checkedSteps).filter(Boolean).length;
        const res = await browserLearningClient.awardPracticeXp({
          amount: 20,
          source: "practice_activity",
          descriptionVi: `Hoàn thành bài luyện nói: ${activeTopic.title}`,
          idempotencyKey: `speaking:${activeTopic.id}:${todayIso}`,
          metadata: {
            topicId: activeTopic.id,
            language: activeLanguage,
            durationSeconds: recordingSeconds,
            matchedVocabCount: matchedVocabList.length,
            checkedStepsCount: checkedCount,
          },
        });
        if (res.xpResult?.awarded) {
          setXpAwardedMsg("Đã ghi nhận phiên tự luyện nói (+20 XP) vào hồ sơ học tập của bạn!");
          confetti({ particleCount: 55, spread: 60, origin: { y: 0.75 } });
        } else {
          setXpAwardedMsg("Đã lưu bảng tự kiểm tra (Bạn đã nhận XP cho chủ đề này hôm nay).");
        }
      } catch {
        // Non-blocking XP sync
      }
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {activeLanguage === "de"
              ? "Phòng Luyện Nói Tiếng Đức (Sprechen)"
              : "Phòng Luyện Nói Tiếng Trung (口语)"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Nghe phát âm mẫu, thu âm kèm nhận diện giọng nói trực tiếp và đối chiếu từ khóa mục tiêu (+20 XP).
          </p>
        </div>

        {/* Language switch */}
        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
          <button
            type="button"
            onClick={() => {
              setActiveLanguage("de");
              setCurrentTopicIdx(0);
              resetTopicState();
            }}
            className={`px-3 py-1 rounded-md font-semibold transition-all ${
              activeLanguage === "de" ? "bg-amber-500 text-white" : "text-slate-600"
            }`}
          >
            🇩🇪 Tiếng Đức
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveLanguage("zh");
              setCurrentTopicIdx(0);
              resetTopicState();
            }}
            className={`px-3 py-1 rounded-md font-semibold transition-all ${
              activeLanguage === "zh" ? "bg-red-600 text-white" : "text-slate-600"
            }`}
          >
            🇨🇳 Tiếng Trung
          </button>
        </div>
      </div>

      {/* Topic Switcher Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200">
        <span className="text-xs font-semibold text-slate-500 shrink-0">Chọn bài luyện nói:</span>
        {topics.map((t, idx) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setCurrentTopicIdx(idx);
              resetTopicState();
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
              currentTopicIdx === idx
                ? "bg-primary text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <span className="mr-1">{t.level}</span>• {t.title.split(":")[0]}
          </button>
        ))}
      </div>

      {permissionError && (
        <div className="rounded-xl bg-amber-50 p-4 border border-amber-200 text-xs text-amber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>{permissionError}</span>
          </div>
        </div>
      )}

      {/* Speaking Prompt Card */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="bg-slate-50/70 p-5 border-b border-slate-100">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Mic className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm font-bold text-slate-800">
                {activeTopic.title}
              </CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-[10px] font-bold">
                Cấp độ {activeTopic.level}
              </Badge>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                <span>60 - 90 giây</span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-5 text-xs text-slate-700 leading-relaxed whitespace-pre-line">
          {activeTopic.instructions}
        </CardContent>
      </Card>

      {/* BEGINNER SCAFFOLDING ACCORDION WITH AUDIO PRONUNCIATION */}
      <Card className="border-indigo-200 bg-gradient-to-r from-indigo-50/40 via-white to-blue-50/40 shadow-sm">
        <CardHeader
          role="button"
          tabIndex={0}
          aria-expanded={showBeginnerHelp}
          onClick={() => setShowBeginnerHelp(!showBeginnerHelp)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setShowBeginnerHelp((prev) => !prev);
            }
          }}
          className="p-4 px-6 cursor-pointer flex flex-row items-center justify-between select-none hover:bg-indigo-50/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-t-xl"
        >
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-amber-500 fill-amber-400" />
            <span className="text-xs font-bold text-indigo-950">
              Góc Hỗ Trợ Người Mới Bắt Đầu (Nghe câu mẫu & Từ vựng trọng tâm)
            </span>
            <Badge className="bg-indigo-100 text-indigo-800 border-indigo-200 text-[10px] py-0 px-1.5 font-bold">
              Có phát âm mẫu
            </Badge>
          </div>
          <button
            type="button"
            aria-label={showBeginnerHelp ? "Thu gọn gợi ý câu mẫu" : "Mở rộng gợi ý câu mẫu"}
            className="text-slate-400 hover:text-slate-600"
          >
            {showBeginnerHelp ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        </CardHeader>

        {showBeginnerHelp && (
          <CardContent className="p-6 pt-0 space-y-4 text-xs border-t border-indigo-100/60 mt-2 animate-in fade-in">
            {/* 1. Sentence Starters with Audio Button */}
            <div>
              <span className="font-bold text-slate-900 block mb-1.5 flex items-center gap-1.5 text-xs">
                <span>💬</span> Mẫu câu mở đầu & Khung cấu trúc nói (Bấm loa để nghe mẫu):
              </span>
              <div className="space-y-1.5 pl-1">
                {activeTopic.starters.map((s, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 bg-white/90 p-2.5 rounded-lg border border-indigo-100/80 font-medium text-slate-800"
                  >
                    <div className="flex items-start gap-2">
                      <span className="text-indigo-600 font-bold">•</span>
                      <span>{s}</span>
                    </div>
                    <AudioPronounceButton
                      text={cleanSpeechWord(s)}
                      language={activeLanguage}
                      size="xs"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Key Vocab Bank with Live Speech Match Indicator */}
            <div>
              <span className="font-bold text-slate-900 block mb-1.5 flex items-center gap-1.5 text-xs">
                <span>📚</span> Từ vựng gợi ý nên phát âm trong bài ({matchedVocabList.length}/
                {activeTopic.vocabBank.length} từ đã nhận diện):
              </span>
              <div className="flex flex-wrap gap-2">
                {activeTopic.vocabBank.map((v, idx) => {
                  const isMatched = matchedVocabList.some((m) => m.word === v.word);
                  return (
                    <div
                      key={idx}
                      className={`inline-flex items-center gap-1.5 border rounded-lg px-2.5 py-1 text-xs transition-colors ${
                        isMatched
                          ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                          : "bg-white border-slate-200"
                      }`}
                    >
                      {isMatched && <Check className="h-3.5 w-3.5 text-emerald-600" />}
                      <span className="font-bold text-primary">{v.word}</span>
                      <span className="text-slate-400">:</span>
                      <span className="text-slate-600">{v.meaning}</span>
                      <AudioPronounceButton
                        text={cleanSpeechWord(v.word)}
                        language={activeLanguage}
                        size="xs"
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. Interactive Self-Check Steps */}
            <div className="bg-white/90 p-3.5 rounded-xl border border-indigo-100 space-y-2">
              <span className="font-bold text-slate-900 block text-xs">
                🎯 Checklist các bước hoàn thành bài nói (Tích chọn các ý bạn đã trình bày):
              </span>
              <div className="space-y-1.5">
                {activeTopic.steps.map((st, idx) => (
                  <label
                    key={idx}
                    className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer hover:text-slate-900"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(checkedSteps[idx])}
                      onChange={() =>
                        setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                      className="mt-0.5 rounded border-slate-300"
                    />
                    <span>{st}</span>
                  </label>
                ))}
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Recording & Live Speech Recognition Console */}
      <Card className="border-slate-200 shadow-sm p-8 text-center space-y-6">
        <div className="flex flex-col items-center justify-center space-y-3">
          {isRecording ? (
            <div className="relative">
              <div className="h-24 w-24 rounded-full bg-red-100 text-red-600 flex items-center justify-center animate-ping absolute inset-0 opacity-40" />
              <div className="h-24 w-24 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg relative z-10">
                <Mic className="h-10 w-10 animate-pulse" />
              </div>
            </div>
          ) : (
            <div className="h-24 w-24 rounded-full bg-primary/10 text-primary flex items-center justify-center shadow-inner">
              <Mic className="h-10 w-10" />
            </div>
          )}

          <div>
            <div className="font-mono text-2xl font-black text-slate-900">
              {Math.floor(recordingSeconds / 60).toString().padStart(2, "0")}:
              {(recordingSeconds % 60).toString().padStart(2, "0")}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {isRecording
                ? "Đang ghi âm & nhận diện giọng nói... Hãy phát âm to, rõ ràng theo gợi ý trên"
                : recordedAudioUrl
                  ? "Đã thu âm xong! Bạn có thể nghe lại bản thu, gửi AI đánh giá (nếu bật) hoặc xác nhận hoàn thành tự luyện bên dưới."
                  : "Nhấn nút bên dưới để bắt đầu thu âm & nhận diện giọng nói"}
            </p>
          </div>
        </div>

        {/* Recording Controls */}
        <div className="flex items-center justify-center gap-3 flex-wrap">
          {!isRecording ? (
            <Button
              type="button"
              onClick={() => void startRecording()}
              className="gap-2 font-semibold text-xs px-6 py-5 bg-primary hover:bg-primary/90 shadow-md"
            >
              <Mic className="h-4 w-4" />
              <span>{recordedAudioUrl ? "Ghi âm lại" : "Bắt đầu ghi âm"}</span>
            </Button>
          ) : (
            <Button
              type="button"
              onClick={stopRecording}
              variant="destructive"
              className="gap-2 font-semibold text-xs px-6 py-5 shadow-md animate-pulse"
            >
              <Square className="h-4 w-4 fill-white" />
              <span>Dừng thu âm</span>
            </Button>
          )}

          {(recordedAudioUrl || transcript.trim().length > 5) && !isRecording && (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={aiEvaluating || !aiSpeakingAvailable}
                onClick={() => void handleEvaluateWithAI()}
                className="gap-2 font-semibold text-xs px-5 py-5 border-indigo-300 text-indigo-800 hover:bg-indigo-50"
                title={
                  aiSpeakingAvailable
                    ? "Gửi bản ghi âm/văn bản tới Google Gemini để chấm theo Rubric tham khảo"
                    : "Chưa cấu hình GEMINI_API_KEY trên máy chủ"
                }
              >
                <Sparkles className="h-4 w-4 text-indigo-600" />
                <span>
                  {aiEvaluating
                    ? "Đang chấm bài nói AI..."
                    : aiSpeakingAvailable
                      ? "Chấm bài nói AI (Gemini)"
                      : "Chấm nói AI (Chưa cấu hình khóa)"}
                </span>
              </Button>
              <Button
                type="button"
                variant="success"
                onClick={() => void handleCompleteSelfCheck()}
                className="gap-2 font-semibold text-xs px-6 py-5 shadow-md"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Xác nhận hoàn thành tự luyện (+20 XP)</span>
              </Button>
            </>
          )}
        </div>

        {validationNotice && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 max-w-xl mx-auto">
            {validationNotice}
          </div>
        )}

        {/* Live Speech-to-Text Transcript Box */}
        <div className="max-w-xl mx-auto text-left space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">
              📝 Văn bản nhận diện giọng nói ({activeLanguage === "de" ? "de-DE" : "zh-CN"}):
            </span>
            {!speechSupported && (
              <span className="text-[11px] text-amber-700">
                Trình duyệt chưa hỗ trợ Speech-to-Text tự động — bạn có thể nhập lại nội dung vừa nói
              </span>
            )}
          </div>
          <textarea
            rows={3}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder={
              activeLanguage === "de"
                ? "Nội dung bạn nói bằng tiếng Đức sẽ hiển thị trực tiếp tại đây (hoặc bạn có thể tự gõ lại để đối chiếu từ vựng)..."
                : "您说的中文内容将实时显示在这里（或者您也可以手动输入以核对词汇）..."
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {/* Audio playback */}
        {recordedAudioUrl && !isRecording && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 max-w-md mx-auto space-y-2 mt-4">
            <span className="text-xs font-semibold text-slate-700 block">
              🎧 Nghe lại bản ghi âm của bạn:
            </span>
            <audio src={recordedAudioUrl} controls className="w-full h-10" />
          </div>
        )}

        {xpAwardedMsg && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs font-semibold text-amber-900 flex items-center justify-center gap-2 max-w-md mx-auto">
            <Trophy className="h-4 w-4 text-amber-600 shrink-0" />
            <span>{xpAwardedMsg}</span>
          </div>
        )}

        {aiEvaluationError && (
          <div
            role="alert"
            className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 max-w-xl mx-auto text-left"
          >
            {aiEvaluationError}
          </div>
        )}

        {aiEvaluation && (
          <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 max-w-xl mx-auto text-left space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 font-bold text-sm text-indigo-950">
                <Sparkles className="h-4 w-4 text-indigo-600" />
                <span>Đánh Giá Bài Nói Tham Khảo (Google Gemini AI)</span>
              </div>
              <Badge className="bg-primary text-white text-xs font-extrabold">
                Tổng điểm: {Math.round(aiEvaluation.overallScore)}/100
              </Badge>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
              <div className="rounded-xl bg-white border border-indigo-100 p-2.5">
                <div className="text-[10px] text-slate-500">Phát âm</div>
                <div className="font-extrabold text-slate-900">{Math.round(aiEvaluation.pronunciationScore)}</div>
              </div>
              <div className="rounded-xl bg-white border border-indigo-100 p-2.5">
                <div className="text-[10px] text-slate-500">Trôi chảy</div>
                <div className="font-extrabold text-slate-900">{Math.round(aiEvaluation.fluencyScore)}</div>
              </div>
              <div className="rounded-xl bg-white border border-indigo-100 p-2.5">
                <div className="text-[10px] text-slate-500">Ngữ pháp</div>
                <div className="font-extrabold text-slate-900">{Math.round(aiEvaluation.grammarScore)}</div>
              </div>
              <div className="rounded-xl bg-white border border-indigo-100 p-2.5">
                <div className="text-[10px] text-slate-500">Mạch lạc</div>
                <div className="font-extrabold text-slate-900">{Math.round(aiEvaluation.coherenceScore)}</div>
              </div>
            </div>
            {aiEvaluation.transcription && (
              <div className="rounded-xl bg-white border border-slate-200 p-3 text-xs text-slate-700">
                <span className="font-bold text-slate-900 block mb-1">Nội dung AI nghe được:</span>
                <p>{aiEvaluation.transcription}</p>
              </div>
            )}
            <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-line">
              {aiEvaluation.feedbackVi}
            </p>
            {aiEvaluation.detectedIssues.length > 0 && (
              <div className="space-y-1 text-xs">
                <span className="font-bold text-amber-900 block">Điểm cần cải thiện:</span>
                <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                  {aiEvaluation.detectedIssues.map((issue, idx) => (
                    <li key={idx}>{issue}</li>
                  ))}
                </ul>
              </div>
            )}
            <p className="text-[10px] text-slate-500 border-t border-indigo-100 pt-2">
              Kết quả do AI đánh giá mang tính tham khảo sư phạm, không phải điểm chứng chỉ chính thức; bản ghi âm không lưu vĩnh viễn trên máy chủ.
            </p>
          </div>
        )}

        {/* Honest Speaking Self-Check Summary Card */}
        {practiceCompleted && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 max-w-xl mx-auto text-left space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 font-bold text-sm text-emerald-900">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <span>Tổng Kết Phiên Tự Luyện Nói</span>
              </div>
              <Badge className="bg-emerald-600 text-white text-xs">
                Đã hoàn thành tự kiểm tra
              </Badge>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              • Thời lượng ghi âm thực tế:{" "}
              <strong>
                {recordingSeconds > 0 ? `${recordingSeconds} giây` : "Thực hành qua văn bản"}
              </strong>{" "}
              (Mục tiêu khuyến nghị: 45–90 giây).
              <br />• Từ vựng trọng tâm đã sử dụng:{" "}
              <strong>
                {matchedVocabList.length} / {activeTopic.vocabBank.length} từ
              </strong>
              {matchedVocabList.length > 0
                ? ` (${matchedVocabList.map((m) => m.word).join(", ")})`
                : " — Hãy thử chèn thêm các từ vựng gợi ý phía trên vào lần nói tiếp theo!"}
              <br />• Checklist nội dung đã tích:{" "}
              <strong>
                {Object.values(checkedSteps).filter(Boolean).length} / {activeTopic.steps.length} ý
              </strong>
            </p>
            <p className="text-[11px] text-slate-500 border-t border-emerald-200/70 pt-2">
              Lưu ý minh bạch: Bảng tổng kết này ghi nhận tự kiểm tra cục bộ (không sinh điểm số ảo). Bạn có thể bấm nút &ldquo;Chấm bài nói AI (Gemini)&rdquo; phía trên khi máy chủ bật API key để nhận phản hồi phát âm tham khảo.
            </p>
          </div>
        )}
      </Card>

      {/* Expanded 10-Task Speaking Bank with Audio Prompt & Rubric */}
      <SkillBankPracticeWidget
        language={activeLanguage}
        skill="speaking"
        titleVi={
          activeLanguage === "de"
            ? "Ngân hàng Nhiệm vụ Nói mở rộng (Sprechen A1–C2)"
            : "Ngân hàng Nhiệm vụ Nói mở rộng (口语 HSKK & HSK 3.0)"
        }
      />
    </div>
  );
}
