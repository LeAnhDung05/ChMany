"use client";

import { useState, useEffect, useRef } from "react";
import {
  playSpeech,
  stopSpeech,
  prefetchSpeech,
  isSpeechCachedLocally,
  getAudioPreferences,
  setAudioPreferences,
  resolvePreferredGeminiVoice,
  GEMINI_VOICE_OPTIONS,
  type AudioPreferences,
  type GeminiVoiceName,
  type VoiceEngineType,
  type VoiceGenderPreference,
} from "@/lib/speech";
import { Volume2, Sparkles, SlidersHorizontal, Check, Loader2 } from "lucide-react";

interface AudioPronounceButtonProps {
  text: string;
  language?: "de" | "zh";
  variant?: "standard" | "taiwan";
  rate?: number; // 0.75 = slow, 0.85 = easy, 1.0 = normal
  showSlowToggle?: boolean;
  showVoiceSettings?: boolean;
  className?: string;
  size?: "xs" | "sm" | "md";
  label?: string;
  onPlayed?: () => void;
}

export function AudioPronounceButton({
  text,
  language = "de",
  variant = "standard",
  rate,
  showSlowToggle = false,
  showVoiceSettings = true,
  className = "",
  size = "sm",
  label,
  onPlayed,
}: AudioPronounceButtonProps) {
  const [unavailable, setUnavailable] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [prefs, setPrefs] = useState<AudioPreferences>(getAudioPreferences());
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setPrefs(getAudioPreferences());
    const handlePrefsChange = (e: Event) => {
      const custom = e as CustomEvent<AudioPreferences>;
      setPrefs(custom.detail || getAudioPreferences());
    };
    if (typeof window !== "undefined") {
      window.addEventListener("chmany_audio_preferences_changed", handlePrefsChange);
      return () => {
        window.removeEventListener("chmany_audio_preferences_changed", handlePrefsChange);
      };
    }
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    }
    if (showMenu) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [showMenu]);

  const handlePlay = (
    e: React.MouseEvent,
    overrideSpeed?: number,
    overrideEngine?: VoiceEngineType,
    overrideGender?: VoiceGenderPreference,
    overrideGeminiVoice?: GeminiVoiceName
  ) => {
    e.stopPropagation();

    if (isPlaying || isLoadingAudio) {
      stopSpeech();
      setIsPlaying(false);
      setIsLoadingAudio(false);
      return;
    }

    const currentSpeed = overrideSpeed ?? rate ?? prefs.speed;
    const currentEngine = overrideEngine ?? prefs.voiceEngine;
    const currentGender = overrideGender ?? prefs.gender;
    const currentGeminiVoice =
      overrideGeminiVoice ?? resolvePreferredGeminiVoice(language, prefs);

    const isCachedHot =
      currentEngine === "gemini_tts" &&
      isSpeechCachedLocally(text, language, {
        variant,
        geminiVoice: currentGeminiVoice,
      });

    if (currentEngine === "gemini_tts" && !isCachedHot) {
      setIsLoadingAudio(true);
    } else {
      setIsPlaying(true);
    }

    setUnavailable(false);
    const started = playSpeech(
      text,
      language,
      currentSpeed,
      () => {
        setIsPlaying(false);
        setIsLoadingAudio(false);
      },
      {
        variant,
        voiceEngine: currentEngine,
        gender: currentGender,
        geminiVoice: currentGeminiVoice,
        onEnd: onPlayed,
        onStart: () => {
          setIsLoadingAudio(false);
          setIsPlaying(true);
        },
        onError: () => {
          setUnavailable(true);
          setIsPlaying(false);
          setIsLoadingAudio(false);
        },
      }
    );
    if (!started) {
      setUnavailable(true);
      setIsPlaying(false);
      setIsLoadingAudio(false);
    }
  };

  const handleSelectGeminiVoice = (voiceName: GeminiVoiceName, gender: "female" | "male") => {
    const updated = setAudioPreferences({
      voiceEngine: "gemini_tts",
      geminiVoice: voiceName,
      geminiVoiceMode: voiceName,
      gender,
    });
    setPrefs(updated);
  };

  const handleSelectAutoGeminiVoices = () => {
    const updated = setAudioPreferences({
      voiceEngine: "gemini_tts",
      geminiVoice: language === "zh" ? "Aoede" : "Kore",
      geminiVoiceMode: "auto",
      gender: "female",
    });
    setPrefs(updated);
  };

  const handleSelectBrowserVoice = (gender: VoiceGenderPreference) => {
    const updated = setAudioPreferences({
      voiceEngine: "browser_speech",
      gender,
    });
    setPrefs(updated);
  };

  const handleSelectSpeed = (newSpeed: number) => {
    const updated = setAudioPreferences({ speed: newSpeed });
    setPrefs(updated);
  };

  const sizeClasses = {
    xs: "p-1 text-xs",
    sm: "px-2.5 py-1 text-xs",
    md: "px-3.5 py-1.5 text-sm",
  }[size];

  const iconSizes = {
    xs: "h-3 w-3",
    sm: "h-3.5 w-3.5",
    md: "h-4 w-4",
  }[size];

  const resolvedVoice = resolvePreferredGeminiVoice(language, prefs);
  const activeVoiceLabel =
    prefs.voiceEngine === "gemini_tts"
      ? `Giọng AI Gemini (${resolvedVoice})`
      : `Giọng thiết bị (${prefs.gender === "male" ? "nam" : "nữ"})`;

  return (
    <div className={`relative inline-flex flex-wrap items-center gap-1 ${className}`} ref={menuRef}>
      {/* Main Pronounce Button */}
      <button
        type="button"
        onClick={(e) => handlePlay(e)}
        onPointerEnter={() =>
          prefetchSpeech(text, language, {
            variant,
            geminiVoice: resolvedVoice,
          })
        }
        onFocus={() =>
          prefetchSpeech(text, language, {
            variant,
            geminiVoice: resolvedVoice,
          })
        }
        className={`inline-flex items-center gap-1.5 rounded-full font-semibold transition-all ${sizeClasses} ${
          isPlaying || isLoadingAudio
            ? "bg-primary text-white shadow-sm ring-2 ring-primary/40"
            : "bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200/80 active:scale-95"
        }`}
        title={
          isPlaying || isLoadingAudio
            ? "Dừng phát âm"
            : `Nghe phát âm bằng ${activeVoiceLabel} (${rate ?? prefs.speed}x)`
        }
        aria-label={`Nghe phát âm ${text}`}
      >
        {isLoadingAudio ? (
          <Loader2 className={`${iconSizes} animate-spin text-white`} />
        ) : (
          <Volume2
            className={`${iconSizes} ${isPlaying ? "animate-bounce text-amber-300" : "text-purple-600"}`}
          />
        )}
        {label && <span>{label}</span>}
      </button>

      {/* Quick Slow Speed Toggle */}
      {showSlowToggle && (
        <button
          type="button"
          onClick={(e) => {
            const nextRate = (rate ?? prefs.speed) === 1.0 ? 0.75 : 1.0;
            handleSelectSpeed(nextRate);
            handlePlay(e, nextRate);
          }}
          className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition-colors ${
            (rate ?? prefs.speed) === 0.75
              ? "bg-amber-100 text-amber-900 border-amber-300"
              : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
          }`}
          title="Bật/Tắt tốc độ chậm 0.75x để nghe rõ từng âm tiết"
        >
          {(rate ?? prefs.speed) === 0.75 ? "0.75x (Chậm)" : "1.0x"}
        </button>
      )}

      {unavailable && <span role="status" className="max-w-32 whitespace-normal text-xs text-muted-foreground">Chưa phát được âm thanh. Bạn có thể đọc theo chữ.</span>}
      {/* Voice Tuning Button (Popover Trigger) */}
      {showVoiceSettings && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu(!showMenu);
          }}
          className={`p-1 rounded-full text-slate-400 hover:text-purple-600 hover:bg-slate-100 transition-colors ${
            showMenu ? "bg-purple-50 text-purple-600" : ""
          }`}
          title="Chọn giọng đọc AI Gemini & tốc độ phát âm"
          aria-label="Cài đặt giọng đọc"
        >
          <SlidersHorizontal className="h-3 w-3" />
        </button>
      )}

      {/* Voice Customization Popover Menu */}
      {showMenu && (
        <div
          className="absolute top-full left-0 mt-1.5 z-50 w-72 p-3 bg-white rounded-2xl shadow-xl border border-slate-200 text-xs text-slate-700 animate-in fade-in zoom-in-95"
          data-testid="voice-settings-popover"
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
            <span className="font-bold text-[11px] text-slate-900 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Giọng đọc AI Gemini Tự nhiên
            </span>
            <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded">
              HD 24kHz
            </span>
          </div>

          {/* Gemini Natural Voices */}
          <div className="space-y-1 mb-3">
            <button
              type="button"
              onClick={(e) => {
                handleSelectAutoGeminiVoices();
                handlePlay(
                  e,
                  undefined,
                  "gemini_tts",
                  "female",
                  language === "zh" ? "Aoede" : "Kore"
                );
              }}
              className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-all ${
                prefs.voiceEngine === "gemini_tts" &&
                (prefs.geminiVoiceMode === "auto" || !prefs.geminiVoiceMode)
                  ? "bg-indigo-50 border border-indigo-200 text-indigo-950 font-bold shadow-sm"
                  : "hover:bg-slate-50 text-slate-700 border border-transparent"
              }`}
            >
              <div className="pr-2">
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span>✨</span>
                  <span>Mặc định · Đức (Kore) / Trung (Aoede)</span>
                </div>
                <div className="text-[10px] text-slate-500 font-normal mt-0.5 leading-snug">
                  Tự chọn Kore cho Tiếng Đức và Aoede cho Tiếng Trung.
                </div>
              </div>
              {prefs.voiceEngine === "gemini_tts" &&
                (prefs.geminiVoiceMode === "auto" || !prefs.geminiVoiceMode) && (
                  <Check className="h-3.5 w-3.5 text-primary shrink-0" />
                )}
            </button>

            {GEMINI_VOICE_OPTIONS.map((v) => {
              const isSelected =
                prefs.voiceEngine === "gemini_tts" && prefs.geminiVoiceMode === v.name;
              return (
                <button
                  key={v.name}
                  type="button"
                  onClick={(e) => {
                    handleSelectGeminiVoice(v.name, v.gender);
                    handlePlay(e, undefined, "gemini_tts", v.gender, v.name);
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-all ${
                    isSelected
                      ? "bg-indigo-50 border border-indigo-200 text-indigo-950 font-bold shadow-sm"
                      : "hover:bg-slate-50 text-slate-700 border border-transparent"
                  }`}
                >
                  <div className="pr-2">
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <span>👩</span>
                      <span>{v.labelVi}</span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-normal mt-0.5 leading-snug">
                      {v.shortDescVi}
                    </div>
                  </div>
                  {isSelected && <Check className="h-3.5 w-3.5 text-primary shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Browser Offline Fallback */}
          <div className="pt-2 mb-3 border-t border-slate-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
              Dự phòng ngoại tuyến (Thiết bị):
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { gender: "female", label: "Thiết bị · Nữ" },
                  { gender: "male", label: "Thiết bị · Nam" },
                ] as const
              ).map((opt) => {
                const isSelected =
                  prefs.voiceEngine === "browser_speech" && prefs.gender === opt.gender;
                return (
                  <button
                    key={opt.gender}
                    type="button"
                    onClick={(e) => {
                      handleSelectBrowserVoice(opt.gender);
                      handlePlay(e, undefined, "browser_speech", opt.gender);
                    }}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border transition-colors ${
                      isSelected
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Speed Selector */}
          <div className="pt-2 border-t border-slate-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
              Tốc độ phát âm:
            </span>
            <div className="grid grid-cols-4 gap-1">
              {[
                { val: 0.75, label: "0.75x" },
                { val: 0.85, label: "0.85x" },
                { val: 1.0, label: "1.0x" },
                { val: 1.25, label: "1.25x" },
              ].map((item) => (
                <button
                  key={item.val}
                  type="button"
                  onClick={(e) => {
                    handleSelectSpeed(item.val);
                    handlePlay(e, item.val);
                  }}
                  className={`py-1 text-center font-bold text-[11px] rounded-lg transition-colors ${
                    (rate ?? prefs.speed) === item.val
                      ? "bg-primary text-white shadow-sm"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="text-[9px] text-slate-400 mt-1.5 text-center">
              Khuyên dùng <strong>0.85x</strong> khi mới học để nghe rõ âm cuối tiếng Đức &amp;
              thanh điệu tiếng Trung.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
