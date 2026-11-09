import { describe, it, expect, beforeEach } from "vitest";
import {
  cleanTextForSpeech,
  isSpeechSupported,
  categorizeVoice,
  getAudioPreferences,
  setAudioPreferences,
  DEFAULT_AUDIO_PREFERENCES,
} from "@/lib/speech";

describe("Speech Synthesis Audio Engine", () => {
  it("verifies speech support detection helper", () => {
    // In node/vitest environment, window.speechSynthesis may be undefined or mockable
    expect(typeof isSpeechSupported()).toBe("boolean");
  });

  it("defaults to browser speech synthesis and does not claim a recorded studio voice", () => {
    expect(DEFAULT_AUDIO_PREFERENCES.voiceEngine).toBe("browser_speech");
  });

  it("sanitizes German text by removing Vietnamese translations and IPA notations", () => {
    const rawGerman = "der Tisch (cái bàn) [tɪʃ]";
    const cleaned = cleanTextForSpeech(rawGerman);
    expect(cleaned).toBe("der Tisch");
  });

  it("sanitizes Chinese text by removing parenthetical translations and pinyin duplicates", () => {
    const rawChinese = "你好 (Xin chào) (nǐ hǎo)";
    const cleaned = cleanTextForSpeech(rawChinese);
    expect(cleaned).toBe("你好");
  });

  it("removes markdown formatting characters (*, _, #, `) before speech", () => {
    const rawMarkdown = "**Guten Tag!** Wie _geht's_?";
    const cleaned = cleanTextForSpeech(rawMarkdown);
    expect(cleaned).toBe("Guten Tag! Wie geht's?");
  });

  it("handles complex dialogue strings cleanly", () => {
    const dialogueLine = "Anna: Guten Tag! Ich heiße Anna. (Xin chào! Tôi tên là Anna.)";
    const cleaned = cleanTextForSpeech(dialogueLine);
    expect(cleaned).toBe("Anna: Guten Tag! Ich heiße Anna.");
  });

  it("categorizes voices with gender and neural quality detection", () => {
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

    const catYannick = categorizeVoice(mockYannick);
    expect(catYannick.gender).toBe("male");

    const mockTingTing: SpeechSynthesisVoice = {
      default: false,
      lang: "zh-CN",
      localService: true,
      name: "Ting-Ting (Chinese Female)",
      voiceURI: "Ting-Ting",
    };

    const catTingTing = categorizeVoice(mockTingTing);
    expect(catTingTing.gender).toBe("female");
  });

  it("manages and persists user audio preferences", () => {
    const prefs = getAudioPreferences();
    expect(prefs).toHaveProperty("voiceEngine");
    expect(prefs).toHaveProperty("gender");
    expect(prefs).toHaveProperty("speed");

    const updated = setAudioPreferences({
      voiceEngine: "browser_speech",
      gender: "female",
      speed: 0.85,
    });

    expect(updated.voiceEngine).toBe("browser_speech");
    expect(updated.gender).toBe("female");
    expect(updated.speed).toBe(0.85);
  });
});
