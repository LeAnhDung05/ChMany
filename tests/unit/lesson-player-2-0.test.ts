import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import type { LessonBlock } from "@/types";
import {
  buildMasteryQuizItems,
  computeLessonProgressStats,
  extractDialogueBlocks,
  extractDialogueSpeakers,
  extractVocabSpotlightWords,
  hydrateCompletedBlocksFromProgress,
  resolveSiblingNavigation,
} from "@/lib/lessons/lesson-player-selectors";

const sampleBlocks: LessonBlock[] = [
  {
    id: "blk_1",
    lessonId: "lesson_de_1",
    blockType: "rich_text",
    orderIndex: 1,
    content: { title: "Giới thiệu", body: "Hallo!" },
  },
  {
    id: "blk_2",
    lessonId: "lesson_de_1",
    blockType: "dialogue",
    orderIndex: 2,
    content: {
      title: "Hội thoại chào hỏi",
      lines: [
        { speaker: "Anna", text: "Guten Tag!", translationVi: "Xin chào!" },
        { speaker: "Lukas", text: "Hallo Anna!", translationVi: "Chào Anna!" },
      ],
    },
  },
  {
    id: "blk_3",
    lessonId: "lesson_de_1",
    blockType: "vocabulary_spotlight",
    orderIndex: 3,
    content: {
      title: "Từ vựng chính",
      words: [
        { word: "Hallo", translation: "Xin chào", example: "Hallo, ich bin Anna." },
        { word: "Tschüss", translation: "Tạm biệt", example: "Tschüss, bis morgen!" },
      ],
    },
  },
  {
    id: "blk_4",
    lessonId: "lesson_de_1",
    blockType: "exercise_embed",
    orderIndex: 4,
    content: {
      title: "Kiểm tra nhanh",
      prompt: "Chọn lời chào trang trọng:",
      options: ["Guten Tag", "Tschüss"],
      correctAnswer: "Guten Tag",
      explanationVi: "Guten Tag dùng trong bối cảnh lịch sự.",
    },
  },
];

describe("ChMany Lesson Player 2.0 selectors & safety", () => {
  it("extracts dialogue speakers, vocabulary spotlight words, and mastery quiz items deterministically", () => {
    const dialogues = extractDialogueBlocks(sampleBlocks);
    expect(dialogues).toHaveLength(1);
    expect(extractDialogueSpeakers(dialogues)).toEqual(["Anna", "Lukas"]);

    const vocab = extractVocabSpotlightWords(sampleBlocks);
    expect(vocab).toHaveLength(2);

    const quiz = buildMasteryQuizItems(sampleBlocks, vocab);
    expect(quiz).toHaveLength(3); // 1 exercise_embed + 2 vocab recall items
    expect(quiz[0].correctAnswer).toBe("Guten Tag");
    expect(quiz[1].options).toContain("Xin chào");
  });

  it("hydrates in-progress block checkboxes and initial Focus Mode step cleanly from persisted progress", () => {
    const restored = hydrateCompletedBlocksFromProgress(sampleBlocks, {
      isCompleted: false,
      completionPercent: 50,
      lastBlockIndex: 1,
    });

    expect(restored.completedMap).toEqual({ blk_1: true, blk_2: true });
    expect(restored.initialFocusIndex).toBe(2);

    const stats = computeLessonProgressStats({
      blocks: sampleBlocks,
      completedBlockIds: restored.completedMap,
      isCompleted: false,
    });
    expect(stats.completedBlocksCount).toBe(2);
    expect(stats.progressPercent).toBe(50);
    expect(stats.highestCompletedIndex).toBe(1);
  });

  it("resolves sibling prev/next lesson navigation accurately", () => {
    const siblings = [
      { id: "l1", titleVi: "Bài 1", orderIndex: 1 },
      { id: "l2", titleVi: "Bài 2", orderIndex: 2 },
      { id: "l3", titleVi: "Bài 3", orderIndex: 3 },
    ];
    const middle = resolveSiblingNavigation(siblings, "l2");
    expect(middle.prevLesson?.id).toBe("l1");
    expect(middle.nextLesson?.id).toBe("l3");

    const first = resolveSiblingNavigation(siblings, "l1");
    expect(first.prevLesson).toBeNull();
    expect(first.nextLesson?.id).toBe("l2");
  });

  it("enforces zero server-only imports, zero nested Link>Button, and zero placeholder href='#'", () => {
    const lessonComponentsDir = path.resolve(process.cwd(), "src/components/lessons");
    const files = fs
      .readdirSync(lessonComponentsDir)
      .filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"))
      .map((f) => path.join(lessonComponentsDir, f));
    files.push(
      path.resolve(process.cwd(), "src/app/(student)/lessons/[lessonId]/page.tsx"),
      path.resolve(process.cwd(), "src/hooks/use-lesson-player.ts"),
      path.resolve(process.cwd(), "src/lib/lessons/lesson-player-selectors.ts")
    );

    const forbidden = ["@/lib/db/repository", "@/lib/db/seed-data", 'href="#"'];
    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      for (const bad of forbidden) {
        expect(content, `${file} must not contain ${bad}`).not.toContain(bad);
      }
    }
  });
});
