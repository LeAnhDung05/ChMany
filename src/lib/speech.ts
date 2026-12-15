/**
 * Hybrid Audio Engine for ChMany:
 * - Primary (Default): Gemini Neural TTS (Kore for German, Aoede for Chinese) with:
 *   Tier 0: In-memory Blob URL cache (0ms)
 *   Tier 1: Persistent Browser Cache Storage (chmany-tts-v1, ~2-5ms across reloads)
 *   Tier 2: Direct Supabase Storage public CDN lookup via deterministic SHA-256 path (~60-150ms)
 *   Tier 3: /api/tts synthesis returning audioBase64 immediately + background CDN upload
 *   + In-flight promise deduplication & background prefetchSpeech()
 *   + Gesture-unlocked reusable HTMLAudioElement so Safari/iOS never silently drop to device voice
 * - Automatic Fallback: Browser Web Speech API only when Gemini TTS is unavailable/offline.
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

// v3 guarantees Kore (DE) & Aoede (ZH) Gemini Neural TTS as default while preserving user speed from v2
const LEGACY_PREFERENCES_STORAGE_KEY_V2 = "chmany_audio_preferences_v2";
const PREFERENCES_STORAGE_KEY = "chmany_audio_preferences_v3";
const TTS_BROWSER_CACHE_NAME = "chmany-tts-v1";
const STORAGE_BUCKET = "chmany-assets";
const CACHE_PREFIX = "tts-cache/v1";
const MAX_CLIENT_AUDIO_CACHE_SIZE = 150;
const MAX_CONCURRENT_PREFETCHES = 3;
const MAX_PREFETCH_QUEUE_SIZE = 12;

// 1-sample silent PCM WAV used to unlock the reusable HTMLAudioElement synchronously inside click handlers
const SILENT_WAV_DATA_URI =
  "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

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

// Client-side session cache (cacheKey -> playable ObjectURL or URL) for 0ms instant replay
const clientAudioCache = new Map<string, string>();
// Deduplicates concurrent prefetch & play requests for the exact same audio phrase
const inFlightAudioRequests = new Map<string, Promise<string | null>>();

interface QueuedPrefetchTask {
  cacheKey: string;
  cleanedText: string;
  language: "de" | "zh";
  variant: "standard" | "taiwan";
  voiceName: GeminiVoiceName;
  gender: VoiceGenderPreference;
}

const prefetchQueue: QueuedPrefetchTask[] = [];
const queuedPrefetchKeys = new Set<string>();

let sharedAudioElement: HTMLAudioElement | null = null;
let sharedAudioUnlocked = false;
let activePlaybackToken = 0;
let activePrefetchCount = 0;
let ttsApiAuthCooldownUntil = 0;

function isValidGeminiVoice(value: unknown): value is GeminiVoiceName {
  return value === "Kore" || value === "Aoede";
}

function isValidEngine(value: unknown): value is VoiceEngineType {
  return value === "gemini_tts" || value === "browser_speech";
}

function getClientSupabaseUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!raw || raw.includes("placeholder") || raw.includes("your-project")) return null;
  return raw.replace(/\/+$/, "");
}

function buildAudioCacheKey(
  cleanedText: string,
  language: "de" | "zh",
  variant: "standard" | "taiwan",
  voiceName: GeminiVoiceName
): string {
  const normalizedText = cleanedText.trim().normalize("NFKC").replace(/\s+/g, " ");
  return `${language}|${variant}|${voiceName}|${normalizedText}`;
}

/**
 * Computes the EXACT deterministic Supabase Storage cache path matching server `buildTtsCachePath()`.
 * Enables direct CDN & Browser Cache Storage hits without round-tripping through /api/tts.
 */
export async function buildClientTtsCachePath(params: {
  language: "de" | "zh";
  variant: "standard" | "taiwan";
  voiceName: GeminiVoiceName;
  text: string;
}): Promise<string | null> {
  const subtle =
    typeof globalThis !== "undefined" ? globalThis.crypto?.subtle : undefined;
  if (!subtle) return null;

  const normalizedText = params.text.trim().normalize("NFKC").replace(/\s+/g, " ");
  const input = `${params.language}|${params.variant}|${params.voiceName}|${normalizedText}`;
  const encoded = new TextEncoder().encode(input);
  const digestBuffer = await subtle.digest("SHA-256", encoded);
  const hashHex = Array.from(new Uint8Array(digestBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 32);

  const langDir =
    params.language === "de" ? "de-de" : params.variant === "taiwan" ? "zh-tw" : "zh-cn";
  return `${CACHE_PREFIX}/${langDir}/${params.voiceName.toLowerCase()}/${hashHex}.wav`;
}

function storeClientAudioCacheEntry(cacheKey: string, src: string): void {
  if (clientAudioCache.size >= MAX_CLIENT_AUDIO_CACHE_SIZE && !clientAudioCache.has(cacheKey)) {
    const oldestKey = clientAudioCache.keys().next().value;
    if (oldestKey) {
      const oldestSrc = clientAudioCache.get(oldestKey);
      clientAudioCache.delete(oldestKey);
      if (oldestSrc?.startsWith("blob:") && typeof URL !== "undefined" && URL.revokeObjectURL) {
        try {
          URL.revokeObjectURL(oldestSrc);
        } catch {
          // Ignore revoke errors
        }
      }
    }
  }
  clientAudioCache.set(cacheKey, src);
}

export function clearClientAudioCache(): void {
  for (const src of clientAudioCache.values()) {
    if (src.startsWith("blob:") && typeof URL !== "undefined" && URL.revokeObjectURL) {
      try {
        URL.revokeObjectURL(src);
      } catch {
        // Ignore
      }
    }
  }
  clientAudioCache.clear();
  inFlightAudioRequests.clear();
  prefetchQueue.length = 0;
  queuedPrefetchKeys.clear();
  ttsApiAuthCooldownUntil = 0;
}

function base64ToAudioBlob(base64: string, mimeType: string): Blob {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType || "audio/wav" });
}

function blobToPlayableSrc(blob: Blob, fallbackBase64?: string, mimeType = "audio/wav"): string {
  if (typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
    return URL.createObjectURL(blob);
  }
  if (fallbackBase64) {
    return `data:${mimeType};base64,${fallbackBase64}`;
  }
  return "";
}

async function readFromBrowserCacheStorage(cachePath: string): Promise<Blob | null> {
  if (typeof window === "undefined" || !("caches" in window)) return null;
  try {
    const cache = await window.caches.open(TTS_BROWSER_CACHE_NAME);
    const cacheUrl = `https://chmany-tts.cache/${cachePath}`;
    const matched = await cache.match(cacheUrl);
    if (!matched || !matched.ok) return null;
    const blob = await matched.blob();
    return blob.size > 44 ? blob : null;
  } catch {
    return null;
  }
}

async function writeToBrowserCacheStorage(cachePath: string, blob: Blob, mimeType: string): Promise<void> {
  if (typeof window === "undefined" || !("caches" in window)) return;
  try {
    const cache = await window.caches.open(TTS_BROWSER_CACHE_NAME);
    const cacheUrl = `https://chmany-tts.cache/${cachePath}`;
    const response = new Response(blob, {
      status: 200,
      headers: {
        "Content-Type": mimeType || "audio/wav",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
    await cache.put(cacheUrl, response);
  } catch {
    // Ignore storage quota or private-mode Cache API restrictions
  }
}

async function fetchFromDirectCdn(cachePath: string): Promise<Blob | null> {
  const supabaseUrl = getClientSupabaseUrl();
  if (!supabaseUrl) return null;

  const publicUrl = `${supabaseUrl}/storage/v1/object/public/${STORAGE_BUCKET}/${cachePath}`;
  try {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 1100) : null;
    try {
      const res = await fetch(publicUrl, {
        method: "GET",
        mode: "cors",
        cache: "force-cache",
        signal: controller?.signal,
      });
      if (!res.ok) return null;
      const blob = await res.blob();
      return blob.size > 44 ? blob : null;
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  } catch {
    return null;
  }
}

/**
 * Gets user audio preferences from localStorage or default.
 * Automatically migrates speed from v2 while guaranteeing Kore & Aoede Gemini Neural TTS default.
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

    // One-time seamless migration from v2 -> v3: preserve user's speed preference, ensure Kore & Aoede default
    const legacyRaw = localStorage.getItem(LEGACY_PREFERENCES_STORAGE_KEY_V2);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as Partial<AudioPreferences>;
      const migrated: AudioPreferences = {
        ...DEFAULT_AUDIO_PREFERENCES,
        speed:
          typeof legacy.speed === "number" && legacy.speed >= 0.5 && legacy.speed <= 2.0
            ? legacy.speed
            : DEFAULT_AUDIO_PREFERENCES.speed,
        geminiVoiceMode:
          legacy.geminiVoiceMode === "Kore" || legacy.geminiVoiceMode === "Aoede"
            ? legacy.geminiVoiceMode
            : "auto",
      };
      localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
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
 * Checks whether the cleaned phrase is already hot in RAM for instant 0ms playback.
 */
export function isSpeechCachedLocally(
  text: string,
  language: "de" | "zh" = "de",
  options?: Partial<SpeechOptions>
): boolean {
  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) return false;
  const prefs = getAudioPreferences();
  const variant = options?.variant ?? "standard";
  const voiceName = resolvePreferredGeminiVoice(language, prefs, options?.geminiVoice);
  const cacheKey = buildAudioCacheKey(cleaned, language, variant, voiceName);
  return clientAudioCache.has(cacheKey);
}

/**
 * Stops both active Gemini HTMLAudioElement and browser Web Speech synthesis.
 * Note: Does NOT abort in-flight cache warmups so prefetched audio completes cleanly into cache.
 */
export function stopSpeech(): void {
  activePlaybackToken += 1;

  if (sharedAudioElement) {
    try {
      sharedAudioElement.onplay = null;
      sharedAudioElement.onended = null;
      sharedAudioElement.onerror = null;
      sharedAudioElement.pause();
      if (sharedAudioElement.readyState > 0) {
        sharedAudioElement.currentTime = 0;
      }
    } catch {
      // Ignore audio pause errors
    }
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

function getOrCreateSharedAudioElement(): HTMLAudioElement {
  if (!sharedAudioElement) {
    sharedAudioElement = new Audio();
    sharedAudioElement.preload = "auto";
  }
  return sharedAudioElement;
}

/**
 * Unlocks the reusable HTMLAudioElement synchronously inside a user click gesture so
 * Safari / iOS / Chrome allow async playback of Kore & Aoede even after a cold TTS fetch.
 */
function primeSharedAudioForGesture(): void {
  if (typeof window === "undefined" || typeof Audio === "undefined") return;
  if (sharedAudioUnlocked) return;
  try {
    const audio = getOrCreateSharedAudioElement();
    audio.muted = true;
    audio.src = SILENT_WAV_DATA_URI;
    const p = audio.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        if (audio.src === SILENT_WAV_DATA_URI) {
          audio.pause();
        }
        audio.muted = false;
        sharedAudioUnlocked = true;
      }).catch(() => {
        audio.muted = false;
      });
    } else {
      audio.muted = false;
      sharedAudioUnlocked = true;
    }
  } catch {
    // Ignore autoplay priming errors
  }
}

/**
 * Resolves a playable audio src through the 3-tier fast path with promise deduplication:
 *   Tier 0: In-memory Blob URL (0ms)
 *   Tier 1: Persistent Browser Cache Storage (~2-5ms)
 *   Tier 2: Direct Supabase Public Storage CDN (~60-150ms, works for guests too)
 *   Tier 3: POST /api/tts returning immediate audioBase64 + background CDN upload
 */
async function resolveGeminiAudioSrc(params: {
  cleanedText: string;
  language: "de" | "zh";
  variant: "standard" | "taiwan";
  voiceName: GeminiVoiceName;
  gender: VoiceGenderPreference;
  isPrefetch?: boolean;
}): Promise<string | null> {
  const cacheKey = buildAudioCacheKey(
    params.cleanedText,
    params.language,
    params.variant,
    params.voiceName
  );

  // Tier 0: In-memory cache
  const memHit = clientAudioCache.get(cacheKey);
  if (memHit) return memHit;

  // Deduplicate concurrent calls (e.g., hover prefetch followed immediately by click)
  const existingPromise = inFlightAudioRequests.get(cacheKey);
  if (existingPromise) return existingPromise;

  const task = (async (): Promise<string | null> => {
    const cachePath = await buildClientTtsCachePath({
      language: params.language,
      variant: params.variant,
      voiceName: params.voiceName,
      text: params.cleanedText,
    });

    // Tier 1: Persistent Browser Cache Storage (survives reloads)
    if (cachePath) {
      const localBlob = await readFromBrowserCacheStorage(cachePath);
      if (localBlob) {
        const src = blobToPlayableSrc(localBlob);
        if (src) {
          storeClientAudioCacheEntry(cacheKey, src);
          return src;
        }
      }
    }

    // Tier 2: Direct Supabase Storage CDN lookup (zero Vercel/Auth/DB hop!)
    let checkedCdnAndMissed = false;
    if (cachePath && getClientSupabaseUrl()) {
      const cdnBlob = await fetchFromDirectCdn(cachePath);
      if (cdnBlob) {
        void writeToBrowserCacheStorage(cachePath, cdnBlob, cdnBlob.type || "audio/wav");
        const src = blobToPlayableSrc(cdnBlob);
        if (src) {
          storeClientAudioCacheEntry(cacheKey, src);
          return src;
        }
      } else {
        checkedCdnAndMissed = true;
      }
    }

    // Avoid spamming /api/tts in background prefetch when user is unauthenticated (401 cooldown)
    if (params.isPrefetch && Date.now() < ttsApiAuthCooldownUntil) {
      return null;
    }

    // Tier 3: Cold synthesis via /api/tts (returns immediate audioBase64 + uploads to CDN via waitUntil)
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: params.cleanedText.slice(0, 1200),
          language: params.language,
          variant: params.variant,
          voiceName: params.voiceName,
          gender: params.gender,
          skipCacheCheck: checkedCdnAndMissed,
        }),
      });

      if (res.status === 401) {
        ttsApiAuthCooldownUntil = Date.now() + 60_000;
        return null;
      }
      if (!res.ok) {
        return null;
      }

      const data = (await res.json()) as {
        audioUrl?: string | null;
        audioBase64?: string;
        mimeType?: string;
      };

      const mimeType = data.mimeType || "audio/wav";

      // Prefer immediate audioBase64 -> local Blob URL (0ms playback, zero second download!)
      if (data.audioBase64) {
        const blob = base64ToAudioBlob(data.audioBase64, mimeType);
        if (cachePath) {
          void writeToBrowserCacheStorage(cachePath, blob, mimeType);
        }
        const src = blobToPlayableSrc(blob, data.audioBase64, mimeType);
        if (src) {
          storeClientAudioCacheEntry(cacheKey, src);
          return src;
        }
      }

      // When server returns a storage-cache audioUrl without base64, return audioUrl IMMEDIATELY
      // so <audio> starts streaming right away instead of blocking on a full second JS blob download.
      // Warm persistent Browser Cache Storage asynchronously in the background.
      if (data.audioUrl) {
        storeClientAudioCacheEntry(cacheKey, data.audioUrl);
        if (cachePath) {
          void fetch(data.audioUrl, { mode: "cors", cache: "force-cache" })
            .then((audioRes) => (audioRes.ok ? audioRes.blob() : null))
            .then((blob) => {
              if (blob && blob.size > 44) {
                void writeToBrowserCacheStorage(cachePath, blob, blob.type || mimeType);
                const src = blobToPlayableSrc(blob);
                if (src) storeClientAudioCacheEntry(cacheKey, src);
              }
            })
            .catch(() => {
              // Background warm-up failure never blocks live playback
            });
        }
        return data.audioUrl;
      }

      return null;
    } catch {
      return null;
    }
  })().finally(() => {
    inFlightAudioRequests.delete(cacheKey);
  });

  inFlightAudioRequests.set(cacheKey, task);
  return task;
}

function drainPrefetchQueue(): void {
  while (activePrefetchCount < MAX_CONCURRENT_PREFETCHES && prefetchQueue.length > 0) {
    const next = prefetchQueue.shift();
    if (!next) break;
    queuedPrefetchKeys.delete(next.cacheKey);
    if (clientAudioCache.has(next.cacheKey) || inFlightAudioRequests.has(next.cacheKey)) {
      continue;
    }

    activePrefetchCount += 1;
    void resolveGeminiAudioSrc({
      cleanedText: next.cleanedText,
      language: next.language,
      variant: next.variant,
      voiceName: next.voiceName,
      gender: next.gender,
      isPrefetch: true,
    }).finally(() => {
      activePrefetchCount = Math.max(0, activePrefetchCount - 1);
      drainPrefetchQueue();
    });
  }
}

/**
 * Silently pre-warms Kore (DE) / Aoede (ZH) audio in the background (on mount, hover, focus,
 * active flashcard, or next dialogue line) using a bounded FIFO queue so clicking play responds in 0ms.
 */
export function prefetchSpeech(
  text: string,
  language: "de" | "zh" = "de",
  options?: Partial<SpeechOptions>
): void {
  if (typeof window === "undefined" || typeof Audio === "undefined") return;
  const cleaned = cleanTextForSpeech(text);
  if (!cleaned || cleaned.length > 420) return;

  const prefs = getAudioPreferences();
  const effectiveEngine = options?.voiceEngine ?? prefs.voiceEngine;
  if (effectiveEngine !== "gemini_tts") return;

  const variant = options?.variant ?? "standard";
  const gender = options?.gender ?? prefs.gender;
  const voiceName = resolvePreferredGeminiVoice(language, prefs, options?.geminiVoice);
  const cacheKey = buildAudioCacheKey(cleaned, language, variant, voiceName);

  if (
    clientAudioCache.has(cacheKey) ||
    inFlightAudioRequests.has(cacheKey) ||
    queuedPrefetchKeys.has(cacheKey)
  ) {
    return;
  }

  if (prefetchQueue.length >= MAX_PREFETCH_QUEUE_SIZE) {
    const dropped = prefetchQueue.shift();
    if (dropped) queuedPrefetchKeys.delete(dropped.cacheKey);
  }

  queuedPrefetchKeys.add(cacheKey);
  prefetchQueue.push({
    cacheKey,
    cleanedText: cleaned,
    language,
    variant,
    voiceName,
    gender,
  });
  drainPrefetchQueue();
}

/**
 * Pre-warms a short list of visible phrases (e.g. active lesson block or dialogue lines)
 * cleanly without flooding network concurrency.
 */
export function prefetchSpeechBatch(
  phrases: readonly string[],
  language: "de" | "zh" = "de",
  options?: Partial<SpeechOptions>
): void {
  const unique = new Set<string>();
  for (const phrase of phrases) {
    const trimmed = phrase?.trim();
    if (!trimmed || unique.has(trimmed)) continue;
    unique.add(trimmed);
    prefetchSpeech(trimmed, language, options);
    if (unique.size >= 6) break;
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
    const audio = getOrCreateSharedAudioElement();
    audio.onplay = null;
    audio.onended = null;
    audio.onerror = null;
    audio.muted = false;
    audio.src = src;
    audio.playbackRate = Math.max(0.5, Math.min(2.0, rate));
    audio.currentTime = 0;

    audio.onplay = () => {
      sharedAudioUnlocked = true;
      if (token === activePlaybackToken && options?.onStart) {
        options.onStart();
      }
    };

    audio.onended = () => {
      if (token === activePlaybackToken) {
        if (onEnd) onEnd();
        if (options?.onEnd) options.onEnd();
      }
    };

    audio.onerror = () => {
      if (token === activePlaybackToken && fallbackToBrowser) {
        fallbackToBrowser();
      } else if (token === activePlaybackToken) {
        if (onEnd) onEnd();
      }
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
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

  const cacheKey = buildAudioCacheKey(cleanedText, language, variant, voiceName);
  const fallbackToBrowser = () => {
    playBrowserSpeech(cleanedText, language, rate, onEnd, options);
  };

  // Tier 0 instant synchronous playback (0ms!)
  const cachedSrc = clientAudioCache.get(cacheKey);
  if (cachedSrc) {
    playAudioSrc(cachedSrc, rate, token, onEnd, options, fallbackToBrowser);
    return true;
  }

  // Synchronously unlock reusable Audio element inside the user's click gesture
  // so Safari/iOS never reject audio.play() after async resolution
  primeSharedAudioForGesture();

  void resolveGeminiAudioSrc({
    cleanedText,
    language,
    variant,
    voiceName,
    gender,
    isPrefetch: false,
  })
    .then((src) => {
      if (token !== activePlaybackToken) return;
      if (!src) {
        fallbackToBrowser();
        return;
      }
      playAudioSrc(src, rate, token, onEnd, options, fallbackToBrowser);
    })
    .catch(() => {
      if (token === activePlaybackToken) {
        fallbackToBrowser();
      }
    });

  return true;
}

/**
 * Main entrypoint. Defaults to Gemini Neural TTS (Kore for German, Aoede for Chinese)
 * with 3-tier instant caching and automatic transparent fallback to device Web Speech API.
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
