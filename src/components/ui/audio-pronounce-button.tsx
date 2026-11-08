"use client";

import { useState, useEffect, useRef } from "react";
import {
  playSpeech,
  stopSpeech,
  getAudioPreferences,
  setAudioPreferences,
  AudioPreferences,
  VoiceEngineType,
  VoiceGenderPreference,
} from "@/lib/speech";
import { Volume2, VolumeX, Sparkles, SlidersHorizontal, Check, User } from "lucide-react";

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
}: AudioPronounceButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [prefs, setPrefs] = useState<AudioPreferences>(getAudioPreferences());
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePrefsChange = (e: any) => {
      setPrefs(e.detail || getAudioPreferences());
    };
    if (typeof window !== "undefined") {
      window.addEventListener("chmany_audio_preferences_changed", handlePrefsChange);
      return () => {
        window.removeEventListener("chmany_audio_preferences_changed", handlePrefsChange);
      };
    }
  }, []);

  // Close menu on click outside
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

  const handlePlay = (e: React.MouseEvent, overrideSpeed?: number, overrideEngine?: VoiceEngineType, overrideGender?: VoiceGenderPreference) => {
    e.stopPropagation();

    if (isPlaying) {
      stopSpeech();
      setIsPlaying(false);
      return;
    }

    const currentSpeed = overrideSpeed ?? rate ?? prefs.speed;
    const currentEngine = overrideEngine ?? prefs.voiceEngine;
    const currentGender = overrideGender ?? prefs.gender;

    setIsPlaying(true);

    playSpeech(
      text,
      language,
      currentSpeed,
      () => {
        setIsPlaying(false);
      },
      {
        variant,
        voiceEngine: currentEngine,
        gender: currentGender,
        onError: () => {
          setIsPlaying(false);
        },
      }
    );
  };

  const handleSelectEngine = (engine: VoiceEngineType, gender?: VoiceGenderPreference) => {
    const updated = setAudioPreferences({
      voiceEngine: engine,
      ...(gender ? { gender } : {}),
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

  return (
    <div className={`relative inline-flex items-center gap-1 ${className}`} ref={menuRef}>
      {/* Main Pronounce Button */}
      <button
        type="button"
        onClick={(e) => handlePlay(e)}
        className={`inline-flex items-center gap-1.5 rounded-full font-semibold transition-all ${sizeClasses} ${
          isPlaying
            ? "bg-primary text-white shadow-sm ring-2 ring-primary/40 animate-pulse"
            : "bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200/80 active:scale-95"
        }`}
        title={
          isPlaying
            ? "Dừng phát âm"
            : `Nghe phát âm chuẩn (${prefs.voiceEngine === "studio_hd" ? "Studio Bản Xứ" : prefs.gender === "female" ? "Giọng Nữ" : "Giọng Nam"} • ${rate ?? prefs.speed}x)`
        }
        aria-label={`Nghe phát âm ${text}`}
      >
        <Volume2 className={`${iconSizes} ${isPlaying ? "animate-bounce text-amber-300" : "text-purple-600"}`} />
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
          title="Tùy chỉnh giọng đọc bản xứ & tốc độ"
          aria-label="Cài đặt giọng đọc"
        >
          <SlidersHorizontal className="h-3 w-3" />
        </button>
      )}

      {/* Voice Customization Popover Menu */}
      {showMenu && (
        <div className="absolute top-full left-0 mt-1.5 z-50 w-64 p-3 bg-white rounded-2xl shadow-xl border border-slate-200 text-xs text-slate-700 animate-in fade-in zoom-in-95">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
            <span className="font-bold text-[11px] text-slate-900 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-purple-600" />
              Tùy Chọn Giọng Phát Âm
            </span>
            <span className="text-[10px] text-slate-400 font-mono">ChMany Audio</span>
          </div>

          {/* Voice Models */}
          <div className="space-y-1.5 mb-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Chọn chất giọng:
            </span>

            {/* Option 1: Studio HD */}
            <button
              type="button"
              onClick={(e) => {
                handleSelectEngine("studio_hd");
                handlePlay(e, undefined, "studio_hd");
              }}
              className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-all ${
                prefs.voiceEngine === "studio_hd"
                  ? "bg-purple-50 border border-purple-200 text-purple-900 font-bold shadow-2xs"
                  : "hover:bg-slate-50 text-slate-700 border border-transparent"
              }`}
            >
              <div>
                <div className="flex items-center gap-1.5">
                  <span>🎙️</span>
                  <span>Giọng Studio Bản Xứ</span>
                  <span className="px-1 py-0.2 rounded text-[9px] font-black bg-purple-200 text-purple-800">
                    VIP
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 font-normal mt-0.5">
                  Phát thanh viên tự nhiên, không bị giật rè
                </div>
              </div>
              {prefs.voiceEngine === "studio_hd" && <Check className="h-3.5 w-3.5 text-purple-600" />}
            </button>

            {/* Option 2: Female Neural */}
            <button
              type="button"
              onClick={(e) => {
                handleSelectEngine("browser_neural", "female");
                handlePlay(e, undefined, "browser_neural", "female");
              }}
              className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-all ${
                prefs.voiceEngine === "browser_neural" && prefs.gender === "female"
                  ? "bg-indigo-50 border border-indigo-200 text-indigo-900 font-bold shadow-2xs"
                  : "hover:bg-slate-50 text-slate-700 border border-transparent"
              }`}
            >
              <div>
                <div className="flex items-center gap-1.5">
                  <span>👩</span>
                  <span>Giọng Nữ truyền cảm</span>
                </div>
                <div className="text-[10px] text-slate-500 font-normal mt-0.5">
                  {language === "de" ? "Anna / Katja (Đức)" : "Ting-Ting / Xiaoxiao (Trung)"}
                </div>
              </div>
              {prefs.voiceEngine === "browser_neural" && prefs.gender === "female" && (
                <Check className="h-3.5 w-3.5 text-indigo-600" />
              )}
            </button>

            {/* Option 3: Male Neural */}
            <button
              type="button"
              onClick={(e) => {
                handleSelectEngine("browser_neural", "male");
                handlePlay(e, undefined, "browser_neural", "male");
              }}
              className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-all ${
                prefs.voiceEngine === "browser_neural" && prefs.gender === "male"
                  ? "bg-blue-50 border border-blue-200 text-blue-900 font-bold shadow-2xs"
                  : "hover:bg-slate-50 text-slate-700 border border-transparent"
              }`}
            >
              <div>
                <div className="flex items-center gap-1.5">
                  <span>👨</span>
                  <span>Giọng Nam trầm ấm</span>
                </div>
                <div className="text-[10px] text-slate-500 font-normal mt-0.5">
                  {language === "de" ? "Yannick / Conrad (Đức)" : "Yunxi / Kangkang (Trung)"}
                </div>
              </div>
              {prefs.voiceEngine === "browser_neural" && prefs.gender === "male" && (
                <Check className="h-3.5 w-3.5 text-blue-600" />
              )}
            </button>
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
                      ? "bg-purple-600 text-white shadow-2xs"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <p className="text-[9px] text-slate-400 mt-1.5 text-center">
              Khuyên dùng <strong>0.85x</strong> để nghe rõ từng âm tiết tiếng Đức & thanh điệu tiếng Trung.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
