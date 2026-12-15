import { describe, it, expect, vi } from "vitest";
import {
  cleanTextForSpeech,
  isSpeechSupported,
  categorizeVoice,
  getAudioPreferences,
  setAudioPreferences,
  resolvePreferredGeminiVoice,
  assignDialogueLineVoices,
  buildClientTtsCachePath,
  buildClientDialogueTtsCachePath,
  prefetchSpeech,
  clearClientAudioCache,
  DEFAULT_AUDIO_PREFERENCES,
  GEMINI_VOICE_OPTIONS,
} from "@/lib/speech";
import {
  buildTtsCachePath,
  buildDialogueTtsCachePath,
  pcm16ToWavBuffer,
  resolveGeminiVoiceName,
  GEMINI_TTS_MODEL_CHAIN,
} from "@/services/tts/gemini-tts-service";

describe("Speech Synthesis & Gemini Neural TTS Audio Engine", () => {
  it("verifies speech support detection helper", () => {
    expect(typeof isSpeechSupported()).toBe("boolean");
  });

  it("defaults to Gemini Neural TTS with Kore voice and exposes 2 curated voices (Kore, Aoede)", () => {
    expect(DEFAULT_AUDIO_PREFERENCES.voiceEngine).toBe("gemini_tts");
    expect(DEFAULT_AUDIO_PREFERENCES.geminiVoice).toBe("Kore");
    expect(GEMINI_VOICE_OPTIONS.map((v) => v.name)).toEqual(["Kore", "Aoede"]);
  });

  it("wraps raw 24kHz PCM16 audio into a valid RIFF/WAVE header buffer", () => {
    const pcmSample = Buffer.alloc(4800, 0x12);
    const wav = pcm16ToWavBuffer(pcmSample, 24000, 1, 16);

    expect(wav.length).toBe(44 + pcmSample.length);
    expect(wav.subarray(0, 4).toString("ascii")).toBe("RIFF");
    expect(wav.subarray(8, 12).toString("ascii")).toBe("WAVE");
    expect(wav.subarray(12, 16).toString("ascii")).toBe("fmt ");
    expect(wav.readUInt16LE(20)).toBe(1); // Linear PCM
    expect(wav.readUInt16LE(22)).toBe(1); // Mono
    expect(wav.readUInt32LE(24)).toBe(24000); // 24 kHz
    expect(wav.readUInt16LE(34)).toBe(16); // 16-bit
    expect(wav.subarray(36, 40).toString("ascii")).toBe("data");
    expect(wav.readUInt32LE(40)).toBe(pcmSample.length);
  });

  it("builds deterministic, language/variant-isolated Supabase Storage cache paths", () => {
    const dePath = buildTtsCachePath({
      language: "de",
      variant: "standard",
      voiceName: "Kore",
      text: "Guten Tag",
    });
    const dePathRepeat = buildTtsCachePath({
      language: "de",
      variant: "standard",
      voiceName: "Kore",
      text: "  Guten   Tag ",
    });
    const zhCnPath = buildTtsCachePath({
      language: "zh",
      variant: "standard",
      voiceName: "Aoede",
      text: "你好",
    });
    const zhTwPath = buildTtsCachePath({
      language: "zh",
      variant: "taiwan",
      voiceName: "Aoede",
      text: "你好",
    });

    expect(dePath).toBe(dePathRepeat);
    expect(dePath.startsWith("tts-cache/v1/de-de/kore/")).toBe(true);
    expect(zhCnPath.startsWith("tts-cache/v1/zh-cn/aoede/")).toBe(true);
    expect(zhTwPath.startsWith("tts-cache/v1/zh-tw/aoede/")).toBe(true);
    expect(zhCnPath).not.toBe(zhTwPath);
  });

  it("resolves default Gemini voices to Kore (German) and Aoede (Chinese)", () => {
    expect(DEFAULT_AUDIO_PREFERENCES.geminiVoiceMode).toBe("auto");
    expect(resolvePreferredGeminiVoice("de", DEFAULT_AUDIO_PREFERENCES)).toBe("Kore");
    expect(resolvePreferredGeminiVoice("zh", DEFAULT_AUDIO_PREFERENCES)).toBe("Aoede");
    expect(resolveGeminiVoiceName(undefined, "de")).toBe("Kore");
    expect(resolveGeminiVoiceName(undefined, "zh")).toBe("Aoede");
    expect(resolveGeminiVoiceName("Aoede", "de")).toBe("Aoede");
    expect(resolveGeminiVoiceName("Kore", "zh")).toBe("Kore");
    expect(resolveGeminiVoiceName("Puck", "zh")).toBe("Aoede");
  });

  it("sanitizes German text by removing Vietnamese translations and IPA notations", () => {
    const rawGerman = "der Tisch (cái bàn) [tɪʃ]";
    expect(cleanTextForSpeech(rawGerman)).toBe("der Tisch");
  });

  it("sanitizes Chinese text by removing parenthetical translations and pinyin duplicates", () => {
    const rawChinese = "你好 (Xin chào) (nǐ hǎo)";
    expect(cleanTextForSpeech(rawChinese)).toBe("你好");
  });

  it("removes markdown formatting characters (*, _, #, `) before speech", () => {
    const rawMarkdown = "**Guten Tag!** Wie _geht's_?";
    expect(cleanTextForSpeech(rawMarkdown)).toBe("Guten Tag! Wie geht's?");
  });

  it("handles complex dialogue strings cleanly", () => {
    const dialogueLine = "Anna: Guten Tag! Ich heiße Anna. (Xin chào! Tôi tên là Anna.)";
    expect(cleanTextForSpeech(dialogueLine)).toBe("Anna: Guten Tag! Ich heiße Anna.");
  });

  it("categorizes browser fallback voices with gender and neural quality detection", () => {
    const mockKatja: SpeechSynthesisVoice = {
      default: true,
      lang: "de-DE",
      localService: true,
      name: "Microsoft Katja Online (Natural) - German (Germany)",
      voiceURI: "Katja",
    };
    const catKatja = categorizeVoice(mockKatja);
    expect(catKatja.gender).toBe("female");
    expect(catKatja.isNeural).toBe(true);
    expect(catKatja.isRecommended).toBe(true);

    const mockYannick: SpeechSynthesisVoice = {
      default: false,
      lang: "de-DE",
      localService: true,
      name: "Yannick (German Male)",
      voiceURI: "Yannick",
    };
    expect(categorizeVoice(mockYannick).gender).toBe("male");
  });

  it("strictly enforces Gemini Kore & Aoede ONLY even when browser_speech is requested", () => {
    const prefs = getAudioPreferences();
    expect(prefs).toHaveProperty("voiceEngine");
    expect(prefs).toHaveProperty("geminiVoice");
    expect(prefs).toHaveProperty("gender");
    expect(prefs).toHaveProperty("speed");

    const updatedGemini = setAudioPreferences({
      voiceEngine: "gemini_tts",
      geminiVoice: "Aoede",
      geminiVoiceMode: "Aoede",
      gender: "female",
      speed: 0.85,
    });
    expect(updatedGemini.voiceEngine).toBe("gemini_tts");
    expect(updatedGemini.geminiVoice).toBe("Aoede");
    expect(updatedGemini.speed).toBe(0.85);

    const attemptedBrowser = setAudioPreferences({
      voiceEngine: "browser_speech",
      gender: "male",
      speed: 1.0,
    });
    expect(attemptedBrowser.voiceEngine).toBe("gemini_tts");
    expect(attemptedBrowser.gender).toBe("female");
    expect(["Kore", "Aoede"]).toContain(attemptedBrowser.geminiVoice);
  });

  it("assigns strictly Kore & Aoede across 4-line and 3+ speaker dialogues", () => {
    const deTurns = assignDialogueLineVoices(
      [
        { speaker: "Anna", text: "Guten Tag! Ich heiße Anna. Wie heißen Sie?" },
        { speaker: "Nam", text: "Guten Tag! Mein Name ist Nam." },
        { speaker: "Anna", text: "Freut mich, Nam!" },
        { speaker: "Nam", text: "Ja, ein bisschen." },
      ],
      "de"
    );
    expect(deTurns.map((t) => t.voiceName)).toEqual(["Kore", "Aoede", "Kore", "Aoede"]);

    const zhThreeSpeakers = assignDialogueLineVoices(
      [
        { speaker: "Lý Lôi", text: "你好！" },
        { speaker: "Hàn Mai Mai", text: "你好！" },
        { speaker: "Thầy Vương", text: "请进！" },
        { speaker: "Hàn Mai Mai", text: "谢谢！" },
      ],
      "zh"
    );
    expect(zhThreeSpeakers.map((t) => t.voiceName)).toEqual(["Aoede", "Kore", "Aoede", "Kore"]);
    expect(new Set(zhThreeSpeakers.map((t) => t.voiceName))).toEqual(new Set(["Kore", "Aoede"]));
  });

  it("matches client WebCrypto SHA-256 dialogue cache path bit-for-bit with server buildDialogueTtsCachePath", async () => {
    const dialogueInput = {
      language: "de" as const,
      variant: "standard" as const,
      lines: [
        { voiceName: "Kore" as const, text: "Guten Tag! Ich heiße Anna. Wie heißen Sie?" },
        { voiceName: "Aoede" as const, text: "Guten Tag! Mein Name ist Nam. Ich komme aus Vietnam." },
        { voiceName: "Kore" as const, text: "Freut mich, Nam! Sprechen Sie Deutsch?" },
        { voiceName: "Aoede" as const, text: "Ja, ein bisschen. Ich lerne gerade Deutsch A1." },
      ],
    };

    const serverPath = buildDialogueTtsCachePath(dialogueInput);
    const clientPath = await buildClientDialogueTtsCachePath(dialogueInput);
    expect(serverPath.startsWith("tts-cache/v1/de-de/dialogue-kore-aoede/")).toBe(true);
    expect(clientPath).toBe(serverPath);
  });

  it("keeps background prefetch strictly CDN/Cache-only and never invokes /api/tts", async () => {
    if (typeof window === "undefined") return;
    clearClientAudioCache();
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 404 }));
    try {
      prefetchSpeech("Freut mich, Nam! Sprechen Sie Deutsch?", "de", { geminiVoice: "Kore" });
      await new Promise((r) => setTimeout(r, 25));
      const apiCalls = fetchSpy.mock.calls.filter(([url]) => String(url).includes("/api/tts"));
      expect(apiCalls.length).toBe(0);
    } finally {
      fetchSpy.mockRestore();
      clearClientAudioCache();
    }
  });

  it("matches client WebCrypto SHA-256 cache path bit-for-bit with server buildTtsCachePath", async () => {
    const cases = [
      { language: "de" as const, variant: "standard" as const, voiceName: "Kore" as const, text: "  Guten   Tag! " },
      { language: "zh" as const, variant: "standard" as const, voiceName: "Aoede" as const, text: "你好，很高兴认识你" },
      { language: "zh" as const, variant: "taiwan" as const, voiceName: "Aoede" as const, text: "請問捷運站在哪裡？" },
    ];

    for (const c of cases) {
      const serverPath = buildTtsCachePath(c);
      const clientPath = await buildClientTtsCachePath(c);
      expect(clientPath).toBe(serverPath);
    }
  });

  it("prioritizes low-latency gemini-3.8-flash-lite-tts first in model chain", () => {
    expect(GEMINI_TTS_MODEL_CHAIN[0]).toBe("gemini-3.8-flash-lite-tts");
    expect(GEMINI_TTS_MODEL_CHAIN).toContain("gemini-3.8-flash-tts");
    expect(GEMINI_TTS_MODEL_CHAIN).toContain("gemini-2.5-flash-preview-tts");
  });

  it("migrates legacy v2/v3 browser_speech preferences to Kore & Aoede Gemini ONLY while preserving speed", () => {
    if (typeof window === "undefined") return;
    localStorage.removeItem("chmany_audio_preferences_v4");
    localStorage.removeItem("chmany_audio_preferences_v3");
    localStorage.setItem(
      "chmany_audio_preferences_v2",
      JSON.stringify({
        voiceEngine: "browser_speech",
        gender: "male",
        geminiVoice: "Kore",
        speed: 0.85,
      })
    );

    const migrated = getAudioPreferences();
    expect(migrated.voiceEngine).toBe("gemini_tts");
    expect(migrated.geminiVoiceMode).toBe("auto");
    expect(migrated.speed).toBe(0.85);
    expect(resolvePreferredGeminiVoice("de", migrated)).toBe("Kore");
    expect(resolvePreferredGeminiVoice("zh", migrated)).toBe("Aoede");
  });
});
