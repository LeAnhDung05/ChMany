/**
 * Browser speech synthesis for pronunciation support.
 * No recorded or licensed studio voice is currently configured.
 */

export type VoiceEngineType = "browser_speech";
export type VoiceGenderPreference = "female" | "male" | "auto";

export interface AudioPreferences {
  voiceEngine: VoiceEngineType;
  gender: VoiceGenderPreference;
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
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: any) => void;
}

export interface CategorizedVoice {
  name: string;
  lang: string;
  gender: "female" | "male" | "unknown";
  isNeural: boolean;
  isRecommended: boolean;
  labelVi: string;
}

const PREFERENCES_STORAGE_KEY = "chmany_audio_preferences";

export const DEFAULT_AUDIO_PREFERENCES: AudioPreferences = {
  voiceEngine: "browser_speech",
  gender: "female",
  speed: 1.0,
};

/**
 * Gets user audio preferences from localStorage or default
 */
export function getAudioPreferences(): AudioPreferences {
  if (typeof window === "undefined") return { ...DEFAULT_AUDIO_PREFERENCES };
  try {
    const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (raw) {
      const stored = JSON.parse(raw) as Partial<AudioPreferences>;
      return { ...DEFAULT_AUDIO_PREFERENCES, ...stored, voiceEngine: "browser_speech" };
    }
  } catch (e) {
    // Ignore storage parse errors
  }
  return { ...DEFAULT_AUDIO_PREFERENCES };
}

/**
 * Updates user audio preferences and saves to localStorage
 */
export function setAudioPreferences(updates: Partial<AudioPreferences>): AudioPreferences {
  const current = getAudioPreferences();
  const updated = { ...current, ...updates };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("chmany_audio_preferences_changed", { detail: updated }));
    } catch (e) {
      // Ignore storage write errors
    }
  }
  return updated;
}

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/**
 * Stops browser speech synthesis.
 */
export function stopSpeech(): void {
  if (typeof window !== "undefined") {
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        // Ignore
      }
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
    .replace(/\([^)]*[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ][^)]*\)/gi, "")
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
 * Categorizes a voice to detect gender and neural quality
 */
export function categorizeVoice(v: SpeechSynthesisVoice): CategorizedVoice {
  const nameLower = v.name.toLowerCase();
  let gender: "female" | "male" | "unknown" = "unknown";

  // Female voice markers
  if (
    /female|katja|anna|helena|marlene|vicki|ting-ting|xiaoxiao|xiaoyi|meijia|hsiaochen|yating|zhiyu|huihui|siri/i.test(
      nameLower
    )
  ) {
    gender = "female";
  } else if (/male|conrad|yannick|martin|hans|stefan|yunxi|kangkang|yunjhe|danny/i.test(nameLower)) {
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

      // 1. Try to find user preferred voice by name
      if (prefs.preferredVoiceName) {
        selectedVoice = matchingVoices.find((v) => v.name === prefs.preferredVoiceName);
      }

      // 2. Filter by gender if preferred
      if (!selectedVoice && targetGender !== "auto") {
        selectedVoice = matchingVoices.find((v) => {
          const cat = categorizeVoice(v);
          return cat.gender === targetGender && cat.isNeural;
        }) || matchingVoices.find((v) => {
          const cat = categorizeVoice(v);
          return cat.gender === targetGender;
        });
      }

      // 3. Fallback to best neural / natural voice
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

/**
 * Main entrypoint. Voice availability and quality depend on the learner's browser/device.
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
  return playBrowserSpeech(cleaned, language, effectiveRate, onEnd, options);
}
