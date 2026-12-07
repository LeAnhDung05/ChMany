import type { LanguageCode } from "@/types";

export type FourSkillType = "reading" | "listening" | "writing" | "speaking";

export interface FourSkillTask {
  id: string;
  languageCode: LanguageCode;
  skill: FourSkillType;
  levelCode: string;
  topicLabel: string;
  taskKind: "mcq" | "open_response";
  promptVi: string;
  passageText?: string;
  audioTranscript?: string;
  options?: string[];
  correctAnswer: string;
  explanationVi: string;
}

/**
 * Client-safe task representation with solutions stripped until submitted.
 */
export type PublicFourSkillTask = Omit<FourSkillTask, "correctAnswer" | "explanationVi">;
