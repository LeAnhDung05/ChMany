import { describe, it, expect } from "vitest";
import {
  gradeSingleQuestion,
  gradeExaminationAttempt,
} from "@/services/scoring/scoring-engine";
import { Examination, QuestionBankItem } from "@/types";

describe("Deterministic Scoring Engine", () => {
  it("grades single-choice questions with exact and case-insensitive matching", () => {
    const q: QuestionBankItem = {
      id: "q1",
      languageCode: "de",
      levelCode: "A1",
      skill: "grammar",
      questionType: "single_choice",
      difficulty: "easy",
      promptVi: "Chọn quán từ cho 'Tisch'",
      options: ["der", "die", "das"],
      correctAnswer: "der",
      defaultPoints: 1.0,
      isPublished: true,
    };

    const correctRes = gradeSingleQuestion({
      question: q,
      studentAnswer: "der",
      points: 1.0,
    });
    expect(correctRes.isCorrect).toBe(true);
    expect(correctRes.scoreEarned).toBe(1.0);

    const wrongRes = gradeSingleQuestion({
      question: q,
      studentAnswer: "die",
      points: 1.0,
    });
    expect(wrongRes.isCorrect).toBe(false);
    expect(wrongRes.scoreEarned).toBe(0);

    const unansweredRes = gradeSingleQuestion({
      question: q,
      studentAnswer: null,
      points: 1.0,
    });
    expect(unansweredRes.isUnanswered).toBe(true);
    expect(unansweredRes.scoreEarned).toBe(0);
  });

  it("calculates partial credit for multiple-choice questions", () => {
    const q: QuestionBankItem = {
      id: "q2",
      languageCode: "de",
      levelCode: "A1",
      skill: "vocabulary",
      questionType: "multiple_choice",
      difficulty: "medium",
      promptVi: "Chọn các từ giống cái",
      options: ["Frau", "Zeitung", "Tisch"],
      correctAnswer: ["Frau", "Zeitung"],
      defaultPoints: 2.0,
      isPublished: true,
    };

    // Full match
    const fullMatch = gradeSingleQuestion({
      question: q,
      studentAnswer: ["Zeitung", "Frau"],
      points: 2.0,
    });
    expect(fullMatch.isCorrect).toBe(true);
    expect(fullMatch.scoreEarned).toBe(2.0);

    // Partial match (1 correct out of 2)
    const partialMatch = gradeSingleQuestion({
      question: q,
      studentAnswer: ["Frau"],
      points: 2.0,
    });
    expect(partialMatch.scoreEarned).toBe(1.0);
    expect(partialMatch.isCorrect).toBe(false);
  });

  it("normalizes text input for German umlauts and whitespace", () => {
    const q: QuestionBankItem = {
      id: "q3",
      languageCode: "de",
      levelCode: "A1",
      skill: "grammar",
      questionType: "text_input",
      difficulty: "easy",
      promptVi: "Chia động từ heißen",
      correctAnswer: "heiße",
      defaultPoints: 1.5,
      isPublished: true,
    };

    const res = gradeSingleQuestion({
      question: q,
      studentAnswer: "  heiße  ",
      points: 1.5,
    });
    expect(res.isCorrect).toBe(true);
    expect(res.scoreEarned).toBe(1.5);
  });

  it("accurately calculates total score, passing rule and section breakdowns in full exam", () => {
    const mockExam: Examination = {
      id: "exam_test",
      languageCode: "de",
      examFramework: "goethe",
      levelCode: "A1",
      title: "Bài thi kiểm tra Unit Test",
      descriptionVi: "Mô tả",
      durationMinutes: 30,
      passingScore: 60,
      totalScore: 100,
      isPublished: true,
      sections: [
        {
          id: "sec_1",
          examinationId: "exam_test",
          titleVi: "Phần 1",
          skill: "grammar",
          durationMinutes: 15,
          sectionOrder: 1,
          weightPercentage: 50,
          questions: [
            {
              id: "q1",
              languageCode: "de",
              levelCode: "A1",
              skill: "grammar",
              questionType: "single_choice",
              difficulty: "easy",
              promptVi: "C1",
              correctAnswer: "A",
              defaultPoints: 50,
              isPublished: true,
              points: 50,
              orderIndex: 1,
            },
          ],
        },
        {
          id: "sec_2",
          examinationId: "exam_test",
          titleVi: "Phần 2",
          skill: "reading",
          durationMinutes: 15,
          sectionOrder: 2,
          weightPercentage: 50,
          questions: [
            {
              id: "q2",
              languageCode: "de",
              levelCode: "A1",
              skill: "reading",
              questionType: "single_choice",
              difficulty: "easy",
              promptVi: "C2",
              correctAnswer: "B",
              defaultPoints: 50,
              isPublished: true,
              points: 50,
              orderIndex: 1,
            },
          ],
        },
      ],
    };

    const answers = {
      q1: { studentAnswer: "A", isFlagged: false },
      q2: { studentAnswer: "wrong", isFlagged: false },
    };

    const { result } = gradeExaminationAttempt(mockExam, answers, "att_1", "user_1");

    expect(result.totalScore).toBe(50);
    expect(result.maxScore).toBe(100);
    expect(result.percentage).toBe(50);
    expect(result.isPassed).toBe(false); // 50 < 60 passingScore
    expect(result.correctCount).toBe(1);
    expect(result.incorrectCount).toBe(1);
    expect(result.sectionScores["sec_1"].score).toBe(50);
    expect(result.sectionScores["sec_2"].score).toBe(0);
  });

  it("marks the exam result pending when a subjective answer needs human or AI review", () => {
    const exam: Examination = {
      id: "exam_pending_review",
      languageCode: "de",
      examFramework: "goethe",
      levelCode: "A1",
      title: "Bài luyện cần chấm viết",
      descriptionVi: "Bài luyện",
      durationMinutes: 20,
      passingScore: 60,
      totalScore: 100,
      isPublished: true,
      sections: [{
        id: "sec_pending",
        examinationId: "exam_pending_review",
        titleVi: "Viết",
        skill: "writing",
        durationMinutes: 20,
        sectionOrder: 1,
        weightPercentage: 100,
        questions: [{
          id: "q_pending",
          languageCode: "de",
          levelCode: "A1",
          skill: "writing",
          questionType: "short_response",
          difficulty: "medium",
          promptVi: "Viết email",
          correctAnswer: { rubric: "Chấm nội dung và ngữ pháp." },
          defaultPoints: 100,
          points: 100,
          orderIndex: 1,
          isPublished: true,
        }],
      }],
    };

    const { result, questionResults } = gradeExaminationAttempt(
      exam,
      { q_pending: { studentAnswer: "Ich möchte einen Termin vereinbaren.", isFlagged: false } },
      "attempt_pending",
      "student_1"
    );

    expect(result.gradingStatus).toBe("pending_review");
    expect(result.pendingReviewCount).toBe(1);
    expect(result.isPassed).toBe(false);
    expect(typeof result.isPassed).toBe("boolean");
    expect(questionResults[0].scoreEarned).toBe(0);
  });
});

