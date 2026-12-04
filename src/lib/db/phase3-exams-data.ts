import type { Examination, QuestionBankItem } from "@/types";
import phase3GoetheJson from "../../../content/data/phase3_goethe_exams.json";
import phase3HskJson from "../../../content/data/phase3_hsk_exams.json";
import {
  SPEAKING_RUBRIC_CRITERIA,
  WRITING_RUBRIC_CRITERIA,
} from "@/lib/exams/exam-blueprints";

interface Phase3ExamFile {
  examinations: Examination[];
}

const goetheBundle = phase3GoetheJson as unknown as Phase3ExamFile;
const hskBundle = phase3HskJson as unknown as Phase3ExamFile;

function normalizeExam(exam: Examination): Examination {
  return {
    ...exam,
    sections: (exam.sections ?? []).map((sec) => ({
      ...sec,
      examinationId: exam.id,
      questions: (sec.questions ?? []).map((q, idx) => {
        const rubricCriteria =
          q.rubricCriteria ??
          (q.questionType === "essay" || q.skill === "writing"
            ? WRITING_RUBRIC_CRITERIA.map(({ criterionVi, maxPoints, descriptionVi }) => ({
                criterionVi,
                maxPoints,
                descriptionVi,
              }))
            : q.questionType === "audio_recording" || q.skill === "speaking"
              ? SPEAKING_RUBRIC_CRITERIA.map(({ criterionVi, maxPoints, descriptionVi }) => ({
                  criterionVi,
                  maxPoints,
                  descriptionVi,
                }))
              : undefined);

        return {
          ...q,
          points: q.points ?? q.defaultPoints ?? 10,
          orderIndex: q.orderIndex ?? idx + 1,
          rubricCriteria,
          materialOrigin: q.materialOrigin ?? "original_practice",
        };
      }),
    })),
  };
}

export const PHASE3_EXPANSION_EXAMINATIONS: Examination[] = [
  ...goetheBundle.examinations,
  ...hskBundle.examinations,
].map(normalizeExam);

export const PHASE3_EXPANSION_QUESTIONS: QuestionBankItem[] =
  PHASE3_EXPANSION_EXAMINATIONS.flatMap((exam) =>
    (exam.sections ?? []).flatMap((sec) => sec.questions ?? [])
  );
