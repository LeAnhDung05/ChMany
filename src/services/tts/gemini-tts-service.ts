import crypto from "node:crypto";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { getSupabaseUrl } from "@/lib/supabase/config";
import { getEffectiveAIConfig } from "@/lib/settings/platform-settings";

export type GeminiVoiceName = "Kore" | "Aoede";

export interface GeminiVoiceProfile {
  name: GeminiVoiceName;
  gender: "female";
  labelVi: string;
  descriptionVi: string;
}

export const GEMINI_TTS_VOICES: readonly GeminiVoiceProfile[] = [
  {
    name: "Kore",
    gender: "female",
    labelVi: "Kore (Nữ chuẩn · Sáng & rõ)",
    descriptionVi: "Giọng nữ tự nhiên, phát âm rõ ràng — khuyên dùng cho Tiếng Đức & Tiếng Trung.",
  },
  {
    name: "Aoede",
    gender: "female",
    labelVi: "Aoede (Nữ ấm áp · Êm dịu)",
    descriptionVi: "Giọng nữ mềm mại, truyền cảm — rất dễ nghe cho bài đọc và hội thoại dài.",
  },
] as const;

export const GEMINI_TTS_MODEL_CHAIN = [
  "gemini-3.8-flash-lite-tts",
  "gemini-3.8-flash-tts",
  "gemini-2.5-flash-preview-tts",
] as const;

const STORAGE_BUCKET = "chmany-assets";
const CACHE_PREFIX = "tts-cache/v1";
const MODEL_COOLDOWN_MS = 5 * 60 * 1000;
const unavailableModelsUntil = new Map<string, number>();

export function resetTtsModelHealthCache(): void {
  unavailableModelsUntil.clear();
}

export function buildPublicTtsCacheUrl(cachePath: string): string | null {
  const supabaseUrl = getSupabaseUrl();
  if (!supabaseUrl) return null;
  return `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/public/${STORAGE_BUCKET}/${cachePath}`;
}

export function resolveGeminiVoiceName(
  voiceName?: string,
  language: "de" | "zh" = "de"
): GeminiVoiceName {
  if (voiceName === "Kore") {
    return "Kore";
  }
  if (voiceName === "Aoede") {
    return "Aoede";
  }
  return language === "zh" ? "Aoede" : "Kore";
}

export function buildTtsCachePath(params: {
  language: "de" | "zh";
  variant: "standard" | "taiwan";
  voiceName: GeminiVoiceName;
  text: string;
}): string {
  const normalizedText = params.text.trim().normalize("NFKC").replace(/\s+/g, " ");
  const hash = crypto
    .createHash("sha256")
    .update(`${params.language}|${params.variant}|${params.voiceName}|${normalizedText}`)
    .digest("hex")
    .slice(0, 32);
  const langDir = params.language === "de" ? "de-de" : params.variant === "taiwan" ? "zh-tw" : "zh-cn";
  return `${CACHE_PREFIX}/${langDir}/${params.voiceName.toLowerCase()}/${hash}.wav`;
}

/**
 * Wraps raw signed 16-bit little-endian linear PCM audio into a standard RIFF/WAV buffer
 * playable natively across Chrome, Safari, iOS, Firefox, and Edge with full playbackRate support.
 */
export function pcm16ToWavBuffer(
  pcmData: Buffer,
  sampleRate = 24000,
  numChannels = 1,
  bitsPerSample = 16
): Buffer {
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmData.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // AudioFormat = 1 (Linear PCM)
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcmData.length, 40);

  return Buffer.concat([header, pcmData]);
}

function parseSampleRateFromMime(mimeType: string): number {
  const match = mimeType.match(/rate=(\d+)/i);
  if (match) {
    const parsed = Number(match[1]);
    if (Number.isFinite(parsed) && parsed >= 8000 && parsed <= 96000) {
      return parsed;
    }
  }
  return 24000;
}

function buildLanguageTtsPrompt(
  text: string,
  language: "de" | "zh",
  variant: "standard" | "taiwan"
): string {
  if (language === "de") {
    return `Speak clearly in natural standard German (Hochdeutsch). Output only the spoken text:\n${text}`;
  }
  if (variant === "taiwan") {
    return `Speak clearly in natural Taiwanese Mandarin with accurate tones. Output only the spoken text:\n${text}`;
  }
  return `Speak clearly in natural standard Mandarin (Putonghua) with accurate tones. Output only the spoken text:\n${text}`;
}

async function checkPublicStorageCache(cachePath: string): Promise<string | null> {
  const publicUrl = buildPublicTtsCacheUrl(cachePath);
  if (!publicUrl) return null;

  try {
    const res = await fetch(publicUrl, {
      method: "HEAD",
      signal: AbortSignal.timeout(900),
    });
    if (res.ok) {
      return publicUrl;
    }
  } catch {
    // Cache miss or transient network timeout
  }
  return null;
}

async function uploadWavToStorageCache(cachePath: string, wavBuffer: Buffer): Promise<string | null> {
  if (!hasAdminSecretConfigured()) return null;
  const supabaseUrl = getSupabaseUrl();
  if (!supabaseUrl) return null;

  try {
    const admin = createAdminClient();
    const { error } = await admin.storage.from(STORAGE_BUCKET).upload(cachePath, wavBuffer, {
      contentType: "audio/wav",
      cacheControl: "31536000",
      upsert: true,
    });
    if (error) {
      return null;
    }
    return `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/public/${STORAGE_BUCKET}/${cachePath}`;
  } catch {
    return null;
  }
}

export interface SynthesizeGeminiTtsResult {
  audioUrl: string | null;
  audioBase64?: string;
  mimeType: string;
  voiceName: GeminiVoiceName;
  cached: boolean;
  model: string;
}

export async function synthesizeWithGeminiTts(params: {
  text: string;
  language: "de" | "zh";
  variant?: "standard" | "taiwan";
  voiceName?: string;
  gender?: "female" | "male" | "auto";
  skipCacheCheck?: boolean;
  onBackgroundTask?: (promise: Promise<unknown>) => void;
}): Promise<SynthesizeGeminiTtsResult> {
  const variant = params.variant ?? "standard";
  const voiceName = resolveGeminiVoiceName(params.voiceName, params.language);
  const cleanText = params.text.trim();

  if (!cleanText) {
    throw new Error("Nội dung cần đọc không được để trống.");
  }

  // 1. Check Supabase Storage CDN cache + AI config in parallel (skip redundant HEAD if client already checked CDN)
  const cachePath = buildTtsCachePath({
    language: params.language,
    variant,
    voiceName,
    text: cleanText,
  });

  const [cachedUrl, aiConfig] = await Promise.all([
    params.skipCacheCheck ? Promise.resolve(null) : checkPublicStorageCache(cachePath),
    getEffectiveAIConfig(),
  ]);

  if (cachedUrl) {
    return {
      audioUrl: cachedUrl,
      mimeType: "audio/wav",
      voiceName,
      cached: true,
      model: "storage-cache",
    };
  }

  // 2. Resolve configured Gemini API key (database /admin/settings or env var)
  const apiKey = aiConfig.geminiApiKey?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_TTS_UNCONFIGURED");
  }

  const prompt = buildLanguageTtsPrompt(cleanText, params.language, variant);
  const requestBody = {
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName,
          },
        },
      },
    },
  };

  let lastErrorText = "Không thể kết nối tới Gemini TTS.";
  const now = Date.now();
  const candidateModels = GEMINI_TTS_MODEL_CHAIN.filter(
    (m) => (unavailableModelsUntil.get(m) ?? 0) <= now
  );
  const modelsToTry = candidateModels.length > 0 ? candidateModels : [...GEMINI_TTS_MODEL_CHAIN];

  for (const model of modelsToTry) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify(requestBody),
          signal: AbortSignal.timeout(15_000),
        }
      );

      if (!response.ok) {
        const errPayload = await response.json().catch(() => ({}));
        lastErrorText =
          (errPayload as { error?: { message?: string } })?.error?.message ||
          `Gemini TTS HTTP ${response.status}`;
        // Fail fast on 401/403 key auth errors
        if (response.status === 401 || response.status === 403) {
          throw new Error(`Gemini TTS auth error (${response.status}): ${lastErrorText}`);
        }
        // Temporarily deprioritize 404/400 unsupported models so future warm calls don't waste a roundtrip
        if (response.status === 404 || response.status === 400) {
          unavailableModelsUntil.set(model, Date.now() + MODEL_COOLDOWN_MS);
        }
        continue;
      }

      const payload = (await response.json()) as {
        candidates?: Array<{
          content?: {
            parts?: Array<{
              inlineData?: { mimeType?: string; data?: string };
            }>;
          };
        }>;
      };

      const inlineData = payload.candidates?.[0]?.content?.parts?.find(
        (part) => part.inlineData?.data
      )?.inlineData;

      if (!inlineData?.data) {
        lastErrorText = "Gemini TTS không trả về dữ liệu âm thanh.";
        continue;
      }

      const rawBytes = Buffer.from(inlineData.data, "base64");
      const rawMime = (inlineData.mimeType || "audio/L16;codec=pcm;rate=24000").toLowerCase();

      const isAlreadyWav = rawMime.includes("wav") || rawBytes.subarray(0, 4).toString("ascii") === "RIFF";
      const isMp3OrOgg = rawMime.includes("mpeg") || rawMime.includes("mp3") || rawMime.includes("ogg");

      let finalBuffer: Buffer;
      let finalMime = "audio/wav";

      if (isAlreadyWav) {
        finalBuffer = rawBytes;
      } else if (isMp3OrOgg) {
        finalBuffer = rawBytes;
        finalMime = rawMime.split(";")[0] || "audio/mpeg";
      } else {
        const sampleRate = parseSampleRateFromMime(rawMime);
        finalBuffer = pcm16ToWavBuffer(rawBytes, sampleRate, 1, 16);
      }

      // 3. Persist WAV to Supabase Storage in the background (non-blocking via waitUntil)
      // AND immediately return audioBase64 so the browser plays in 0ms without a second download!
      const publicStorageUrl = finalMime === "audio/wav" ? buildPublicTtsCacheUrl(cachePath) : null;
      if (finalMime === "audio/wav" && hasAdminSecretConfigured()) {
        const uploadTask = uploadWavToStorageCache(cachePath, finalBuffer).catch(() => null);
        if (params.onBackgroundTask) {
          params.onBackgroundTask(uploadTask);
        } else {
          void uploadTask;
        }
      }

      return {
        audioUrl: publicStorageUrl,
        audioBase64: finalBuffer.toString("base64"),
        mimeType: finalMime,
        voiceName,
        cached: false,
        model,
      };
    } catch (err: unknown) {
      lastErrorText = err instanceof Error ? err.message : "Lỗi gọi Gemini TTS.";
      if (lastErrorText.includes("auth error")) {
        throw err;
      }
    }
  }

  throw new Error(lastErrorText);
}
