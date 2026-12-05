/**
 * Hybrid Audio Engine for ChMany:
 * - Primary: Gemini Neural TTS (/api/tts) with Supabase Storage CDN cache + local session cache.
 * - Automatic Fallback: Browser Web Speech API (offline / rate-limit / unconfigured fallback).
 */

export type VoiceEngineType = "gemini_tts" | "browser_speech";
export type VoiceGenderPreference = "female" | "male" | "auto";
export type GeminiVoiceName = "Kore" | "Aoede";

export interface GeminiVoiceOption {
  name: GeminiVoiceName;
  gender: "female";
  labelVi: string;
  shortDescVi: string;
}

export const GEMINI_VOICE_OPTIONS: readonly GeminiVoiceOption[] = [
  {
    name: "Kore",
    gender: "female",
    labelVi: "Kore · Nữ chuẩn (Sáng & rõ)",
    shortDescVi: "Trong trẻo, rõ âm cuối tiếng Đức & thanh điệu tiếng Trung.",
  },
  {
    name: "Aoede",
    gender: "female",
    labelVi: "Aoede · Nữ ấm áp & êm dịu",
    shortDescVi: "Nhẹ nhàng, truyền cảm, rất dễ nghe cho bài đọc và hội thoại.",
  },
] as const;

export interface AudioPreferences {
  voiceEngine: VoiceEngineType;
  gender: VoiceGenderPreference;
  geminiVoice: GeminiVoiceName;
  geminiVoiceMode?: "auto" | GeminiVoiceName;
  speed: number; // 0.75 | 0.85 | 1.0 | 1.25
  preferredVoiceName?: string;
}

export interface SpeechOptions {
  language?: "de" | "zh";
  rate?: number; // 0.5 to 2.0 (default 1.0)
  pitch?: number; // 0.8 to 1.2 (default 1.0)
  variant?: "standard" | "taiwan"; // For Chinese: "standard" -> zh-CN, "taiwan" -> zh-TW
  voiceEngine?: VoiceEngineType;
  gender?: VoiceGenderPreference;
  geminiVoice?: GeminiVoiceName;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: unknown) => void;
}

export interface CategorizedVoice {
  name: string;
  lang: string;
  gender: "female" | "male" | "unknown";
  isNeural: boolean;
  isRecommended: boolean;
  labelVi: string;
}

// Versioned storage key ensures existing users seamlessly upgrade from legacy browser_speech to Kore & Aoede
const PREFERENCES_STORAGE_KEY = "chmany_audio_preferences_v2";

export const DEFAULT_AUDIO_PREFERENCES: AudioPreferences = {
  voiceEngine: "gemini_tts",
  gender: "female",
  geminiVoice: "Kore",
  geminiVoiceMode: "auto",
  speed: 1.0,
};

export function getDefaultGeminiVoiceForLanguage(language: "de" | "zh"): GeminiVoiceName {
  return language === "zh" ? "Aoede" : "Kore";
}

export function resolvePreferredGeminiVoice(
  language: "de" | "zh",
  prefs: AudioPreferences = getAudioPreferences(),
  overrideVoice?: GeminiVoiceName
): GeminiVoiceName {
  if (overrideVoice && isValidGeminiVoice(overrideVoice)) {
    return overrideVoice;
  }
  if (prefs.geminiVoiceMode === "Kore" || prefs.geminiVoiceMode === "Aoede") {
    return prefs.geminiVoiceMode;
  }
  return getDefaultGeminiVoiceForLanguage(language);
}

// Client-side session cache so replaying any word/sentence is instant (0 network calls)
const clientAudioCache = new Map<string, string>();
let activeAudioElement: HTMLAudioElement | null = null;
let activeAbortController: AbortController | null = null;
let activePlaybackToken = 0;

function isValidGeminiVoice(value: unknown): value is GeminiVoiceName {
  return value === "Kore" || value === "Aoede";
}

function isValidEngine(value: unknown): value is VoiceEngineType {
  return value === "gemini_tts" || value === "browser_speech";
}

/**
 * Gets user audio preferences from localStorage or default
 */
export function getAudioPreferences(): AudioPreferences {
  if (typeof window === "undefined") return { ...DEFAULT_AUDIO_PREFERENCES };
  try {
    const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (raw) {
      const stored = JSON.parse(raw) as Partial<AudioPreferences>;
      return {
        ...DEFAULT_AUDIO_PREFERENCES,
        ...stored,
        voiceEngine: isValidEngine(stored.voiceEngine)
          ? stored.voiceEngine
          : DEFAULT_AUDIO_PREFERENCES.voiceEngine,
        geminiVoice: isValidGeminiVoice(stored.geminiVoice)
          ? stored.geminiVoice
          : DEFAULT_AUDIO_PREFERENCES.geminiVoice,
      };
    }
  } catch {
    // Ignore storage parse errors
  }
  return { ...DEFAULT_AUDIO_PREFERENCES };
}

/**
 * Updates user audio preferences and saves to localStorage
 */
export function setAudioPreferences(updates: Partial<AudioPreferences>): AudioPreferences {
  const current = getAudioPreferences();
  const updated: AudioPreferences = {
    ...current,
    ...updates,
    voiceEngine: isValidEngine(updates.voiceEngine) ? updates.voiceEngine : current.voiceEngine,
    geminiVoice: isValidGeminiVoice(updates.geminiVoice)
      ? updates.geminiVoice
      : current.geminiVoice,
  };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(
        new CustomEvent("chmany_audio_preferences_changed", { detail: updated })
      );
    } catch {
      // Ignore storage write errors
    }
  }
  return updated;
}

export function isSpeechSupported(): boolean {
  if (typeof window === "undefined") return false;
  return typeof Audio !== "undefined" || "speechSynthesis" in window;
}

/**
 * Stops both active Gemini HTMLAudioElement and browser Web Speech synthesis,
 * and cancels any in-flight TTS fetch request.
 */
export function stopSpeech(): void {
  activePlaybackToken += 1;

  if (activeAbortController) {
    try {
      activeAbortController.abort();
    } catch {
      // Ignore abort errors
    }
    activeAbortController = null;
  }

  if (activeAudioElement) {
    try {
      activeAudioElement.pause();
      activeAudioElement.currentTime = 0;
      activeAudioElement.onended = null;
      activeAudioElement.onerror = null;
    } catch {
      // Ignore audio pause errors
    }
    activeAudioElement = null;
  }

  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

/**
 * Strips technical notations, IPA transcriptions, and Vietnamese parenthetical notes
 * so speech synthesis speaks only authentic target foreign language words.
 */
export function cleanTextForSpeech(text: string): string {
  if (!text) return "";
  return text
    // Remove text in parentheses containing Vietnamese characters (e.g. "(cái bàn)", "(phụ nữ)")
    .replace(
      /\([^)]*[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ][^)]*\)/gi,
      ""
    )
    // Remove IPA pronunciation brackets like [tɪʃ]
    .replace(/\[[^\]]*\]/g, "")
    // Remove Pinyin tone guides in parentheses when preceded by Hanzi
    .replace(/\([a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ\s\d,.:'-]+\)/g, "")
    // Remove markdown symbols
    .replace(/[*_#`~]/g, "")
    // Remove extra whitespace
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Categorizes a browser voice to detect gender and neural quality
 */
export function categorizeVoice(v: SpeechSynthesisVoice): CategorizedVoice {
  const nameLower = v.name.toLowerCase();
  let gender: "female" | "male" | "unknown" = "unknown";

  if (
    /female|katja|anna|helena|marlene|vicki|ting-ting|xiaoxiao|xiaoyi|meijia|hsiaochen|yating|zhiyu|huihui|siri/i.test(
      nameLower
    )
  ) {
    gender = "female";
  } else if (
    /male|conrad|yannick|martin|hans|stefan|yunxi|kangkang|yunjhe|danny/i.test(nameLower)
  ) {
    gender = "male";
  }

  const isNeural = /natural|neural|online|google|premium/i.test(nameLower);
  const isRecommended = isNeural || gender !== "unknown";

  let labelVi = v.name;
  if (gender === "female") {
    labelVi = `${v.name} (Giọng Nữ)`;
  } else if (gender === "male") {
    labelVi = `${v.name} (Giọng Nam)`;
  }

  return {
    name: v.name,
    lang: v.lang,
    gender,
    isNeural,
    isRecommended,
    labelVi,
  };
}

/**
 * Returns available voices in user's browser with categorization
 */
export function getAvailableVoices(
  language: "de" | "zh" = "de",
  variant: "standard" | "taiwan" = "standard"
): CategorizedVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  const langPrefix = language === "de" ? "de" : variant === "taiwan" ? "zh-tw" : "zh";
  const matched = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));

  return matched.map(categorizeVoice).sort((a, b) => {
    if (a.isNeural && !b.isNeural) return -1;
    if (!a.isNeural && b.isNeural) return 1;
    return a.name.localeCompare(b.name);
  });
}

/**
 * Plays synthesized speech using voices available on the learner's device.
 */
export function playBrowserSpeech(
  text: string,
  language: "de" | "zh" = "de",
  rate = 1.0,
  onEnd?: () => void,
  options?: Partial<SpeechOptions>
): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    if (onEnd) onEnd();
    return false;
  }

  stopSpeech();

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    const finalRate = options?.rate ?? rate ?? 1.0;
    utterance.rate = Math.max(0.5, Math.min(2.0, finalRate));
    utterance.pitch = options?.pitch ?? 1.0;

    const variant = options?.variant || "standard";
    const targetPrefix = language === "de" ? "de" : variant === "taiwan" ? "zh-tw" : "zh";
    utterance.lang = language === "de" ? "de-DE" : variant === "taiwan" ? "zh-TW" : "zh-CN";

    const voices = window.speechSynthesis.getVoices();
    const matchingVoices = voices.filter((v) => v.lang.toLowerCase().startsWith(targetPrefix));

    if (matchingVoices.length > 0) {
      const prefs = getAudioPreferences();
      const targetGender = options?.gender || prefs.gender;

      let selectedVoice: SpeechSynthesisVoice | undefined;

      if (prefs.preferredVoiceName) {
        selectedVoice = matchingVoices.find((v) => v.name === prefs.preferredVoiceName);
      }

      if (!selectedVoice && targetGender !== "auto") {
        selectedVoice =
          matchingVoices.find((v) => {
            const cat = categorizeVoice(v);
            return cat.gender === targetGender && cat.isNeural;
          }) ||
          matchingVoices.find((v) => {
            const cat = categorizeVoice(v);
            return cat.gender === targetGender;
          });
      }

      if (!selectedVoice) {
        selectedVoice = matchingVoices.find((v) =>
          /natural|google|premium|neural|siri|katja|xiaoxiao|anna|ting-ting|yannick/i.test(v.name)
        );
      }

      utterance.voice = selectedVoice || matchingVoices[0];
    }

    if (options?.onStart) utterance.onstart = options.onStart;

    utterance.onend = () => {
      if (onEnd) onEnd();
      if (options?.onEnd) options.onEnd();
    };

    utterance.onerror = (err) => {
      if (onEnd) onEnd();
      if (options?.onError) options.onError(err);
    };

    window.speechSynthesis.speak(utterance);
    return true;
  } catch (err) {
    console.error("Browser speech error:", err);
    if (onEnd) onEnd();
    return false;
  }
}

function playAudioSrc(
  src: string,
  rate: number,
  token: number,
  onEnd?: () => void,
  options?: Partial<SpeechOptions>,
  fallbackToBrowser?: () => void
) {
  if (token !== activePlaybackToken) return;
  try {
    const audio = new Audio(src);
    audio.playbackRate = Math.max(0.5, Math.min(2.0, rate));
    activeAudioElement = audio;

    audio.onplay = () => {
      if (token === activePlaybackToken && options?.onStart) {
        options.onStart();
      }
    };

    audio.onended = () => {
      if (activeAudioElement === audio) {
        activeAudioElement = null;
      }
      if (token === activePlaybackToken) {
        if (onEnd) onEnd();
        if (options?.onEnd) options.onEnd();
      }
    };

    audio.onerror = () => {
      if (activeAudioElement === audio) {
        activeAudioElement = null;
      }
      if (token === activePlaybackToken && fallbackToBrowser) {
        fallbackToBrowser();
      } else if (token === activePlaybackToken) {
        if (onEnd) onEnd();
      }
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        if (activeAudioElement === audio) {
          activeAudioElement = null;
        }
        if (token === activePlaybackToken && fallbackToBrowser) {
          fallbackToBrowser();
        } else if (token === activePlaybackToken) {
          if (onEnd) onEnd();
        }
      });
    }
  } catch {
    if (token === activePlaybackToken && fallbackToBrowser) {
      fallbackToBrowser();
    } else if (onEnd) {
      onEnd();
    }
  }
}

function playGeminiNeuralSpeech(
  cleanedText: string,
  language: "de" | "zh",
  rate: number,
  onEnd?: () => void,
  options?: Partial<SpeechOptions>
): boolean {
  if (typeof window === "undefined" || typeof Audio === "undefined") {
    return playBrowserSpeech(cleanedText, language, rate, onEnd, options);
  }

  stopSpeech();
  const token = activePlaybackToken;

  const prefs = getAudioPreferences();
  const variant = options?.variant ?? "standard";
  const gender = options?.gender ?? prefs.gender;
  const voiceName: GeminiVoiceName = resolvePreferredGeminiVoice(
    language,
    prefs,
    options?.geminiVoice
  );

  const cacheKey = `${language}|${variant}|${voiceName}|${cleanedText}`;
  const fallbackToBrowser = () => {
    playBrowserSpeech(cleanedText, language, rate, onEnd, options);
  };

  const cachedSrc = clientAudioCache.get(cacheKey);
  if (cachedSrc) {
    playAudioSrc(cachedSrc, rate, token, onEnd, options, fallbackToBrowser);
    return true;
  }

  const controller = new AbortController();
  activeAbortController = controller;

  void fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: controller.signal,
    body: JSON.stringify({
      text: cleanedText.slice(0, 1200),
      language,
      variant,
      voiceName,
      gender,
    }),
  })
    .then(async (res) => {
      if (token !== activePlaybackToken) return;
      if (!res.ok) {
        fallbackToBrowser();
        return;
      }
      const data = (await res.json()) as {
        audioUrl?: string | null;
        audioBase64?: string;
        mimeType?: string;
      };
      const src =
        data.audioUrl ||
        (data.audioBase64
          ? `data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`
          : null);

      if (!src) {
        fallbackToBrowser();
        return;
      }

      if (clientAudioCache.size > 120) {
        const firstKey = clientAudioCache.keys().next().value;
        if (firstKey) clientAudioCache.delete(firstKey);
      }
      clientAudioCache.set(cacheKey, src);

      playAudioSrc(src, rate, token, onEnd, options, fallbackToBrowser);
    })
    .catch((err: unknown) => {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      if (token === activePlaybackToken) {
        fallbackToBrowser();
      }
    })
    .finally(() => {
      if (activeAbortController === controller) {
        activeAbortController = null;
      }
    });

  return true;
}

/**
 * Main entrypoint. Defaults to Gemini Neural TTS with Supabase CDN caching
 * and automatic transparent fallback to device Web Speech API.
 */
export function playSpeech(
  text: string,
  language: "de" | "zh" = "de",
  rate = 1.0,
  onEnd?: () => void,
  options?: Partial<SpeechOptions>
): boolean {
  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) {
    if (onEnd) onEnd();
    return false;
  }

  const prefs = getAudioPreferences();
  const effectiveRate = options?.rate ?? (rate !== 1.0 ? rate : prefs.speed);
  const effectiveEngine = options?.voiceEngine ?? prefs.voiceEngine;

  if (effectiveEngine === "gemini_tts") {
    return playGeminiNeuralSpeech(cleaned, language, effectiveRate, onEnd, options);
  }

  return playBrowserSpeech(cleaned, language, effectiveRate, onEnd, options);
}
