"use client";

import { useState, useRef } from "react";
import { useRouteLanguage } from "@/hooks/use-route-language";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Mic,
  Square,
  Clock,
  AlertCircle,
} from "lucide-react";

export default function SpeakingPage() {
  const { activeLanguage, setActiveLanguage } = useRouteLanguage();
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [permissionError, setPermissionError] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const promptTitle =
    activeLanguage === "de"
      ? "Miêu tả kế hoạch cuối tuần (Goethe A2 Sprechen Teil 2)"
      : "Giới thiệu món ăn bạn yêu thích (HSK 2 口语)";

  const promptDetails =
    activeLanguage === "de"
      ? "Hãy nói trong khoảng 60-90 giây về chủ đề: 'Was machen Sie am Wochenende?' (Kế hoạch cuối tuần của bạn):\n- Bạn dự định đi đâu và đi với ai?\n- Bạn sẽ làm những hoạt động gì?\n- Thời tiết dự kiến ra sao?"
      : "Hãy nói trong khoảng 60-90 giây về chủ đề: '你最喜欢的中国菜 / 越南菜 (Món ăn yêu thích của bạn)':\n- Tên món ăn là gì?\n- Món ăn có vị như thế nào (cay, ngọt, mặn)?\n- Bạn thường ăn cùng ai và ở đâu?";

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
            Thu âm và nghe lại ngay trên thiết bị. Chấm điểm và lưu bài nói chưa khả dụng.
          </p>
        </div>

        {/* Language switch */}
        <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
          <button
            onClick={() => {
              setActiveLanguage("de");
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
                {promptTitle}
              </CardTitle>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              <span>Thời gian nói: 60 - 90 giây</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-5 text-xs text-slate-700 leading-relaxed whitespace-pre-line">
          {promptDetails}
        </CardContent>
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
                ? "Đang ghi âm câu trả lời của bạn... Nói to và rõ ràng"
                : recordedAudioUrl
                ? "Đã thu âm xong. Bản ghi chỉ có trên thiết bị này."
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
              className="gap-2 font-semibold text-xs px-6 py-5 shadow-md"
            >
              <Square className="h-4 w-4 fill-white" />
              <span>Dừng ghi âm</span>
            </Button>
          )}
        </div>

        {/* Audio Playback Player */}
        {recordedAudioUrl && !isRecording && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 max-w-md mx-auto space-y-3">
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

