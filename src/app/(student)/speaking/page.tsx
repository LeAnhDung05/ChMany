"use client";

import { useState, useRef } from "react";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Mic,
  Square,
  Clock,
  AlertCircle,
  Lightbulb,
  Sparkles,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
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

const GERMAN_SPEAKING_TOPICS: SpeakingTopic[] = [
  {
    id: "de_sp_1",
    title: "Bài 1: Giới thiệu bản thân & Nghề nghiệp (Goethe A1 Sprechen Teil 1)",
    level: "A1",
    instructions: "Giới thiệu bản thân trong 60 giây:\n- Tên, tuổi, quê quán\n- Nơi sinh sống hiện tại và nghề nghiệp\n- Sở thích và ngôn ngữ bạn có thể nói",
    starters: [
      "Mein Name ist... / Ich heiße... (Tên tôi là...)",
      "Ich bin ... Jahre alt und komme aus Vietnam. (Tôi ... tuổi và đến từ Việt Nam)",
      "Zurzeit wohne ich in Hanoi und arbeite als... (Hiện tại tôi sống ở Hà Nội và làm việc là...)",
      "In meiner Freizeit spiele ich gerne... / höre ich gerne Musik. (Trong thời gian rảnh tôi thích chơi... / nghe nhạc)",
      "Ich lerne Deutsch, weil ich in Deutschland studieren / arbeiten möchte. (Tôi học tiếng Đức vì muốn học tập/làm việc tại Đức)"
    ],
    vocabBank: [
      { word: "heißen", meaning: "tên là" },
      { word: "wohnen in", meaning: "sinh sống tại" },
      { word: "der Beruf", meaning: "nghề nghiệp" },
      { word: "das Hobby", meaning: "sở thích" },
      { word: "fließend sprechen", meaning: "nói lưu loát" },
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
    instructions: "Nói trong khoảng 60-90 giây về chủ đề: 'Was machen Sie am Wochenende?':\n- Bạn dự định đi đâu và đi với ai?\n- Bạn sẽ làm những hoạt động gì?\n- Thời tiết dự kiến ra sao?",
    starters: [
      "Am kommenden Wochenende habe ich vor, ... zu machen. (Cuối tuần tới tôi có dự định làm...)",
      "Am Samstagmorgen fahre ich mit meinen Freunden nach... (Sáng thứ Bảy tôi đi cùng bạn bè đến...)",
      "Wenn das Wetter schön ist, machen wir ein Picknick im Park. (Nếu thời tiết đẹp, chúng tôi sẽ dã ngoại ở công viên)",
      "Am Sonntagabend bleibe ich zu Hause und ruhe mich aus. (Tối Chủ nhật tôi ở nhà nghỉ ngơi)"
    ],
    vocabBank: [
      { word: "vorhaben", meaning: "dự định" },
      { word: "unternehmen", meaning: "tổ chức hoạt động" },
      { word: "das Picknick", meaning: "buổi dã ngoại" },
      { word: "sich erholen", meaning: "nghỉ ngơi, thư giãn" },
      { word: "sonnig", meaning: "có nắng, thời tiết đẹp" },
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
    instructions: "Thuyết trình ngắn (khoảng 90 giây) về chủ đề: 'Soll man online einkaufen?':\n- Giới thiệu chủ đề và trải nghiệm cá nhân của bạn\n- Tình hình mua sắm online tại Việt Nam\n- Ưu điểm và nhược điểm\n- Quan điểm cá nhân của bạn",
    starters: [
      "Das Thema meiner Präsentation lautet: Einkaufen im Internet.",
      "Meine persönlichen Erfahrungen zeigen, dass Online-Shopping sehr bequem ist.",
      "In Vietnam kaufen immer mehr junge Leute online ein.",
      "Ein großer Vorteil ist die Zeitersparnis, aber ein Nachteil ist die Qualität.",
      "Meiner Meinung nach sollte man wichtige Dinge im Geschäft kaufen."
    ],
    vocabBank: [
      { word: "die Bequemlichkeit", meaning: "sự tiện lợi" },
      { word: "die Zeitersparnis", meaning: "sự tiết kiệm thời gian" },
      { word: "der Vorteil / Nachteil", meaning: "ưu điểm / nhược điểm" },
      { word: "meiner Meinung nach", meaning: "theo quan điểm của tôi" },
      { word: "zusammenfassend", meaning: "tóm lại" },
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
    instructions: "Giới thiệu bản thân bằng tiếng Trung trong khoảng 60 giây:\n- Tên, quốc tịch và công việc\n- Gia đình có bao nhiêu người\n- Bạn thích học tiếng Trung vì lý do gì",
    starters: [
      "你好！我叫...，我是越南人。(Nǐ hǎo! Wǒ jiào..., wǒ shì Yuènán rén.)",
      "我今年...岁，我是学生 / 职员。(Wǒ jīnnián... suì, wǒ shì xuésheng / zhíyuán.)",
      "我家有...口人：爸爸、妈妈和我。(Wǒ jiā yǒu... kǒu rén: bàba, māma hé wǒ.)",
      "我很喜欢学中文，因为中文很有意思。(Wǒ hěn xǐhuan xué Zhōngwén, yīnwèi Zhōngwén hěn yǒu yìsi.)"
    ],
    vocabBank: [
      { word: "介绍 (jièshào)", meaning: "giới thiệu" },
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
    instructions: "Hãy nói trong khoảng 60-90 giây về chủ đề món ăn bạn yêu thích:\n- Tên món ăn là gì?\n- Món ăn có hương vị như thế nào (cay, ngọt, mặn)?\n- Bạn thường ăn cùng ai và ở đâu?",
    starters: [
      "今天我想介绍一下我最喜欢的一道菜。(Jīntiān wǒ xiǎng jièshào yíxià wǒ zuì xǐhuan de yí dào cài.)",
      "这道菜的名字是...，它是很有名的传统菜。(Zhè dào cài de míngzi shì..., tā shì hěn yǒumíng de chuántǒng cài.)",
      "它的味道很好，有点儿辣，也很香。(Tā de wèidao hěn hǎo, yǒudiǎnr là, yě hěn xiāng.)",
      "每到周末，我都和家人一起去饭馆吃。(Měi dào zhōumò, wǒ dōu hé jiārén yìqǐ qù fànguǎn chī.)"
    ],
    vocabBank: [
      { word: "味道 (wèidao)", meaning: "hương vị" },
      { word: "有点儿 (yǒudiǎnr)", meaning: "hơi hơi" },
      { word: "传统 (chuántǒng)", meaning: "truyền thống" },
      { word: "饭馆 (fànguǎn)", meaning: "quán ăn / nhà hàng" },
      { word: "健康 (jiànkāng)", meaning: "bổ dưỡng / lành mạnh" },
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
    instructions: "Nói trong khoảng 90 giây về một chuyến đi du lịch của bạn:\n- Bạn đã đi đâu và đi bằng phương tiện gì?\n- Cảnh quan và con người ở đó ra sao?\n- Điều gì làm bạn ấn tượng nhất trong chuyến đi?",
    starters: [
      "去年夏天，我和好朋友一起去了...旅行。(Qùnián xiàtiān, wǒ hé hǎo péngyou yìqǐ qùle... lǚxíng.)",
      "我们坐火车 / 飞机去的，路上的风景非常美丽。(Wǒmen zuò huǒchē / fēijī qù de, lùshang de fēngjǐng fēicháng měilì.)",
      "那里的天气很舒服，当地人也非常热情。(Nàlǐ de tiānqì hěn shūfu, dāngdì rén yě fēicháng rèqíng.)",
      "这次旅行让我学到了很多新东西，我永远不会忘记。(Zhè cì lǚxíng ràng wǒ xué dàole hěn duō xīn dōngxi, wǒ yǒngyuǎn bú huì wàngjì.)"
    ],
    vocabBank: [
      { word: "旅行 (lǚxíng)", meaning: "du lịch" },
      { word: "风景 (fēngjǐng)", meaning: "phong cảnh" },
      { word: "热情 (rèqíng)", meaning: "nhiệt tình" },
      { word: "难忘 (nánwàng)", meaning: "khó quên" },
      { word: "印象深刻 (yìnxiàng shēnkè)", meaning: "ấn tượng sâu sắc" },
    ],
    steps: [
      "Mở bài nêu thời gian, địa điểm và bạn đồng hành.",
      "Thân bài kể 2 hoạt động nổi bật nhất trong chuyến đi.",
      "Kết bài nêu cảm nghĩ và mong muốn quay trở lại.",
    ],
  },
];

export default function SpeakingPage() {
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [permissionError, setPermissionError] = useState("");
  const [currentTopicIdx, setCurrentTopicIdx] = useState(0);
  const [showBeginnerHelp, setShowBeginnerHelp] = useState(true);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const topics = activeLanguage === "de" ? GERMAN_SPEAKING_TOPICS : CHINESE_SPEAKING_TOPICS;
  const activeTopic = topics[currentTopicIdx] || topics[0];

  const startRecording = async () => {
    setPermissionError("");
    if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
    setRecordedAudioUrl(null);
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
        const audioUrl = URL.createObjectURL(audioBlob);
        setRecordedAudioUrl(audioUrl);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      setPermissionError("Không thể truy cập microphone. Vui lòng cấp quyền micro trong cài đặt trình duyệt.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setIsRecording(false);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {activeLanguage === "de" ? "Phòng Luyện Nói Tiếng Đức (Sprechen)" : "Phòng Luyện Nói Tiếng Trung (口语)"}
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Có sẵn khung câu mẫu, từ vựng và dàn ý gợi ý dành riêng cho người mới bắt đầu.
          </p>
        </div>

        {/* Language switch */}
        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
          <button
            onClick={() => {
              setActiveLanguage("de");
              setCurrentTopicIdx(0);
              if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
              setRecordedAudioUrl(null);
            }}
            className={`px-3 py-1 rounded-md font-semibold transition-all ${
              activeLanguage === "de" ? "bg-amber-500 text-white" : "text-slate-600"
            }`}
          >
            🇩🇪 Tiếng Đức
          </button>
          <button
            onClick={() => {
              setActiveLanguage("zh");
              setCurrentTopicIdx(0);
              if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
              setRecordedAudioUrl(null);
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
            onClick={() => {
              setCurrentTopicIdx(idx);
              if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
              setRecordedAudioUrl(null);
              setIsRecording(false);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
              currentTopicIdx === idx
                ? "bg-primary text-white shadow-xs"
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
      <Card className="border-slate-200 shadow-2xs">
        <CardHeader className="bg-slate-50/70 p-5 border-b border-slate-100">
          <div className="flex items-center justify-between">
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

      {/* BEGINNER SCAFFOLDING ACCORDION */}
      <Card className="border-indigo-200 bg-gradient-to-r from-indigo-50/40 via-white to-blue-50/40 shadow-xs">
        <CardHeader
          onClick={() => setShowBeginnerHelp(!showBeginnerHelp)}
          className="p-4 px-6 cursor-pointer flex flex-row items-center justify-between select-none hover:bg-indigo-50/30 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-amber-500 fill-amber-400" />
            <span className="text-xs font-bold text-indigo-950">
              Góc Hỗ Trợ Người Mới Bắt Đầu (Gợi ý câu mẫu & Từ vựng)
            </span>
            <Badge className="bg-indigo-100 text-indigo-800 border-indigo-200 text-[10px] py-0 px-1.5 font-bold">
              Dành cho bạn
            </Badge>
          </div>
          <button
            type="button"
            aria-label={showBeginnerHelp ? "Thu gọn gợi ý câu mẫu" : "Mở rộng gợi ý câu mẫu"}
            className="text-slate-400 hover:text-slate-600"
          >
            {showBeginnerHelp ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </CardHeader>

        {showBeginnerHelp && (
          <CardContent className="p-6 pt-0 space-y-4 text-xs border-t border-indigo-100/60 mt-2 animate-in fade-in">
            {/* 1. Sentence Starters */}
            <div>
              <span className="font-bold text-slate-900 block mb-1.5 flex items-center gap-1.5 text-xs">
                <span>💬</span> Mẫu câu mở đầu & Khung cấu trúc nói:
              </span>
              <div className="space-y-1.5 pl-2">
                {activeTopic.starters.map((s, idx) => (
                  <div key={idx} className="flex items-start gap-2 bg-white/80 p-2 rounded-lg border border-indigo-100/80 font-medium text-slate-800">
                    <span className="text-indigo-600 font-bold">•</span>
                    <span>{s}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Key Vocab Bank */}
            <div>
              <span className="font-bold text-slate-900 block mb-1.5 flex items-center gap-1.5 text-xs">
                <span>📚</span> Từ vựng gợi ý nên dùng:
              </span>
              <div className="flex flex-wrap gap-2">
                {activeTopic.vocabBank.map((v, idx) => (
                  <div key={idx} className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-xs">
                    <span className="font-bold text-primary">{v.word}</span>
                    <span className="text-slate-400">:</span>
                    <span className="text-slate-600">{v.meaning}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Steps outline */}
            <div className="bg-white/90 p-3 rounded-xl border border-indigo-100">
              <span className="font-bold text-slate-900 block mb-1 text-xs">
                🎯 Hướng dẫn các bước hoàn thành bài nói:
              </span>
              <ul className="space-y-1 text-slate-600 pl-4 list-decimal">
                {activeTopic.steps.map((st, idx) => (
                  <li key={idx}>{st}</li>
                ))}
              </ul>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Recording Console */}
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
                ? "Đang ghi âm bài nói... Hãy bình tĩnh phát âm to, rõ ràng theo gợi ý trên"
                : recordedAudioUrl
                ? "Đã thu âm xong! Bấm phát bên dưới để tự nghe lại và đối chiếu với mẫu câu."
                : "Nhấn nút bên dưới để bắt đầu thu âm"}
            </p>
          </div>
        </div>

        {/* Recording Controls */}
        <div className="flex items-center justify-center gap-3">
          {!isRecording ? (
            <Button
              onClick={startRecording}
              className="gap-2 font-semibold text-xs px-6 py-5 bg-primary hover:bg-primary/90 shadow-md"
            >
              <Mic className="h-4 w-4" />
              <span>{recordedAudioUrl ? "Ghi âm lại" : "Bắt đầu ghi âm"}</span>
            </Button>
          ) : (
            <Button
              onClick={stopRecording}
              variant="destructive"
              className="gap-2 font-semibold text-xs px-6 py-5 shadow-md animate-pulse"
            >
              <Square className="h-4 w-4 fill-white" />
              <span>Dừng thu âm</span>
            </Button>
          )}
        </div>

        {/* Audio playback */}
        {recordedAudioUrl && !isRecording && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 max-w-md mx-auto space-y-3 mt-6">
            <span className="text-xs font-semibold text-slate-600 block">Nghe lại bản ghi âm của bạn:</span>
            <audio src={recordedAudioUrl} controls className="w-full h-10" />
            <p className="text-left text-[11px] leading-relaxed text-slate-500">
              Bản ghi không được tải lên máy chủ và sẽ mất khi bạn rời trang. Nhận diện giọng nói,
              chấm điểm và lưu bài nói chưa được tích hợp.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}

