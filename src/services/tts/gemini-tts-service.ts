import crypto from "node:crypto";
import { createAdminClient, hasAdminSecretConfigured } from "@/lib/supabase/admin";
import { getSupabaseUrl } from "@/lib/supabase/config";
import { getEffectiveAIConfig } from "@/lib/settings/platform-settings";

export type GeminiVoiceName = "Kore" | "Aoede" | "Puck" | "Charon";

export interface GeminiVoiceProfile {
  name: GeminiVoiceName;
  gender: "female" | "male";
  labelVi: string;
  descriptionVi: string;
}

export const GEMINI_TTS_VOICES: readonly GeminiVoiceProfile[] = [
  {
    name: "Kore",
    gender: "female",
    labelVi: "Kore (Nữ chuẩn · Sáng & rõ)",
    descriptionVi: "Giọng nữ tự nhiên, phát âm rõ ràng — khuyên dùng mặc định cho Đức & Trung.",
  },
  {
    name: "Aoede",
    gender: "female",
    labelVi: "Aoede (Nữ ấm áp · Êm dịu)",
    descriptionVi: "Giọng nữ mềm mại, dễ nghe cho bài đọc và đoạn hội thoại dài.",
  },
  {
    name: "Puck",
    gender: "male",
    labelVi: "Puck (Nam tự nhiên · Thân thiện)",
    descriptionVi: "Giọng nam trẻ trung, tự nhiên cho giao tiếp hằng ngày.",
  },
  {
    name: "Charon",
    gender: "male",
    labelVi: "Charon (Nam trầm ấm · Rõ âm cuối)",
    descriptionVi: "Giọng nam trầm ổn, phù hợp luyện nghe B1–C2 và HSK 5–6.",
  },
] as const;

export const GEMINI_TTS_MODEL_CHAIN = [
  "gemini-3.8-flash-tts",
  "gemini-2.5-flash-preview-tts",
] as const;

const STORAGE_BUCKET = "chmany-assets";
const CACHE_PREFIX = "tts-cache/v1";

export function resolveGeminiVoiceName(
  voiceName?: string,
  gender?: "female" | "male" | "auto"
): GeminiVoiceName {
  if (
    voiceName === "Kore" ||
    voiceName === "Aoede" ||
    voiceName === "Puck" ||
    voiceName === "Charon"
  ) {
    return voiceName;
  }
  if (gender === "male") return "Puck";
  return "Kore";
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
    return `Read the following German text aloud clearly in natural standard German (Hochdeutsch) for a language learner. Speak only the text itself without any introduction or explanation:\n\n${text}`;
  }
  if (variant === "taiwan") {
    return `Read the following Traditional Chinese text aloud clearly in natural Taiwanese Mandarin with accurate tones for a language learner. Speak only the text itself without any introduction or explanation:\n\n${text}`;
  }
  return `Read the following Mandarin Chinese text aloud clearly in standard Putonghua with accurate tones for a language learner. Speak only the text itself without any introduction or explanation:\n\n${text}`;
}

async function checkPublicStorageCache(cachePath: string): Promise<string | null> {
  const supabaseUrl = getSupabaseUrl();
  if (!supabaseUrl) return null;
  const publicUrl = `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/public/${STORAGE_BUCKET}/${cachePath}`;

  try {
    const res = await fetch(publicUrl, {
      method: "HEAD",
      signal: AbortSignal.timeout(2500),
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
}): Promise<SynthesizeGeminiTtsResult> {
  const variant = params.variant ?? "standard";
  const voiceName = resolveGeminiVoiceName(params.voiceName, params.gender);
  const cleanText = params.text.trim();

  if (!cleanText) {
    throw new Error("Nội dung cần đọc không được để trống.");
  }

  // 1. Check Supabase Storage CDN cache first (0 API cost, <50ms latency)
  const cachePath = buildTtsCachePath({
    language: params.language,
    variant,
    voiceName,
    text: cleanText,
  });
  const cachedUrl = await checkPublicStorageCache(cachePath);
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
  const aiConfig = await getEffectiveAIConfig();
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

  for (const model of GEMINI_TTS_MODEL_CHAIN) {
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
          signal: AbortSignal.timeout(25_000),
        }
      );

      if (!response.ok) {
        const errPayload = await response.json().catch(() => ({}));
        lastErrorText =
          (errPayload as { error?: { message?: string } })?.error?.message ||
          `Gemini TTS HTTP ${response.status}`;
        // Retry next fallback model on 404 / 429 / 5xx; fail fast on 401/403
        if (response.status === 401 || response.status === 403) {
          throw new Error(`Gemini TTS auth error (${response.status}): ${lastErrorText}`);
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

      // 3. Persist WAV to Supabase Storage public bucket for zero-cost future replays
      const uploadedUrl =
        finalMime === "audio/wav" ? await uploadWavToStorageCache(cachePath, finalBuffer) : null;

      if (uploadedUrl) {
        return {
          audioUrl: uploadedUrl,
          mimeType: finalMime,
          voiceName,
          cached: false,
          model,
        };
      }

      return {
        audioUrl: null,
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
