import { ContentDeduplicationCheck, GeneratedLearningContent } from "@/types/research";
import { repository } from "@/lib/db/repository";

export class Deduplicator {
  private normalize(str: string): string {
    return str
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  private calculateSimilarity(a: string, b: string): number {
    const normA = this.normalize(a);
    const normB = this.normalize(b);
    if (normA === normB) return 100;
    if (!normA || !normB) return 0;

    const wordsA = new Set(normA.split(" "));
    const wordsB = new Set(normB.split(" "));
    const intersection = new Set([...wordsA].filter((x) => wordsB.has(x)));
    const union = new Set([...wordsA, ...wordsB]);

    if (union.size === 0) return 0;
    return Math.round((intersection.size / union.size) * 100);
  }

  async checkDuplicate(content: Partial<GeneratedLearningContent>): Promise<ContentDeduplicationCheck> {
    const existingList = await repository.getGeneratedLearningContent({ language: content.language });
    const contentTitle = content.title || "";

    let highestScore = 0;
    let matchedItem: GeneratedLearningContent | null = null;

    for (const item of existingList) {
      if (item.id === content.id) continue;
      const sim = this.calculateSimilarity(contentTitle, item.title);
      if (sim > highestScore) {
        highestScore = sim;
        matchedItem = item;
      }
    }

    // Also check if any vocabulary items are 100% duplicate in repository
    if (content.contentType === "vocabulary_pack" && content.structuredContent?.vocabularyItems) {
      const existingVocab = await repository.getVocabulary({ language: content.language });
      const existingWordSet = new Set(existingVocab.map((v) => v.word.toLowerCase()));

      let duplicateWordCount = 0;
      for (const v of content.structuredContent.vocabularyItems) {
        if (existingWordSet.has(v.word.toLowerCase())) {
          duplicateWordCount++;
        }
      }

      const totalWords = content.structuredContent.vocabularyItems.length;
      if (totalWords > 0) {
        const vocabOverlapScore = Math.round((duplicateWordCount / totalWords) * 100);
        if (vocabOverlapScore > highestScore) {
          highestScore = vocabOverlapScore;
        }
      }
    }

    const isDuplicate = highestScore >= 75;
    let recommendation: "none" | "merge" | "update" | "reject" = "none";

    if (highestScore >= 90) {
      recommendation = "reject";
    } else if (highestScore >= 75) {
      recommendation = "update";
    } else if (highestScore >= 50) {
      recommendation = "merge";
    }

    return {
      isDuplicate,
      similarityScore: highestScore,
      matchedContentId: matchedItem ? matchedItem.id : undefined,
      matchedContentTitle: matchedItem ? matchedItem.title : undefined,
      recommendation,
    };
  }
}

export const deduplicator = new Deduplicator();
