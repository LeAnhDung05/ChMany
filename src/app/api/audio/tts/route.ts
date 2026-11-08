import { NextRequest, NextResponse } from "next/server";
import { cleanTextForSpeech } from "@/lib/speech";

export const dynamic = "force-dynamic";

// In-memory audio buffer cache (LRU-like with 500 item capacity)
const audioCache = new Map<string, { buffer: Buffer; contentType: string }>();
const MAX_CACHE_SIZE = 500;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rawText = searchParams.get("text") || "";
    const lang = searchParams.get("lang") || "de";
    const speed = searchParams.get("speed") || "1.0";

    const cleanedText = cleanTextForSpeech(rawText).trim();
    if (!cleanedText) {
      return NextResponse.json({ error: "Missing text parameter" }, { status: 400 });
    }

    // Limit length to avoid abuse
    const textToSpeak = cleanedText.substring(0, 300);

    // Map language code to standard TTS locale
    let targetLocale = "de";
    if (lang === "zh" || lang === "zh-CN" || lang === "standard") {
      targetLocale = "zh-CN";
    } else if (lang === "zh-TW" || lang === "taiwan") {
      targetLocale = "zh-TW";
    } else if (lang === "de") {
      targetLocale = "de";
    }

    const cacheKey = `${targetLocale}_${speed}_${textToSpeak}`;
    const cached = audioCache.get(cacheKey);
    if (cached) {
      return new NextResponse(new Uint8Array(cached.buffer), {
        headers: {
          "Content-Type": cached.contentType,
          "Cache-Control": "public, max-age=604800, immutable",
        },
      });
    }

    // Fetch high-fidelity studio human speech stream
    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${encodeURIComponent(
      targetLocale
    )}&client=tw-ob&q=${encodeURIComponent(textToSpeak)}`;

    const res = await fetch(ttsUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Referer: "https://translate.google.com/",
      },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "TTS provider unavailable", fallbackToWebSpeech: true },
        { status: 502 }
      );
    }

    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const contentType = res.headers.get("content-type") || "audio/mpeg";

    // Manage cache size
    if (audioCache.size >= MAX_CACHE_SIZE) {
      const firstKey = audioCache.keys().next().value;
      if (firstKey) audioCache.delete(firstKey);
    }
    audioCache.set(cacheKey, { buffer, contentType });

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=604800, immutable",
      },
    });
  } catch (error: any) {
    console.error("Studio TTS streaming error:", error);
    return NextResponse.json(
      { error: error.message || "TTS streaming error", fallbackToWebSpeech: true },
      { status: 500 }
    );
  }
}
