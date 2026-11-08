import { describe, it, expect } from "vitest";
import { repository } from "@/lib/db/repository";

describe("Exam Lifecycle Integration Test", () => {
  it("executes complete attempt creation, autosave, submission, and grading flow", async () => {
    const userId = "test_student_integration";
    const examId = "exam_goethe_a1_mock";

    // 1. Fetch exam for taking (Answers must be sanitized/hidden)
    const takingExam = await repository.getExaminationById(examId, true);
    expect(takingExam).not.toBeNull();
    const firstQ = takingExam?.sections?.[0]?.questions?.[0];
    expect(firstQ?.correctAnswer).toBeUndefined(); // Answer must NOT leak!

    // 2. Create attempt
    const attempt = await repository.createExamAttempt(userId, examId);
    expect(attempt.status).toBe("in_progress");
    expect(attempt.id).toBeDefined();

    // 3. Autosave answers
    const savedAttempt = await repository.saveExamAnswers(attempt.id, {
      [firstQ!.id]: { studentAnswer: "Gleis 4 (Đường ray 4)", isFlagged: false },
    });
    expect(savedAttempt.answers?.[firstQ!.id]?.studentAnswer).toBe("Gleis 4 (Đường ray 4)");

    // 4. Submit attempt & deterministic grading
    const { result, attempt: finishedAttempt } = await repository.submitExamAttempt(attempt.id);
    expect(finishedAttempt.status).toBe("graded");
    expect(finishedAttempt.submittedAt).toBeDefined();

    expect(result.attemptId).toBe(attempt.id);
    expect(result.userId).toBe(userId);
    expect(result.totalScore).toBeGreaterThanOrEqual(0);
    expect(result.maxScore).toBe(100);
    expect(result.sectionScores).toBeDefined();

    // 5. Query user results history
    const userResults = await repository.getExamResultsByUserId(userId);
    expect(userResults.length).toBeGreaterThanOrEqual(1);
    expect(userResults[0].id).toBe(result.id);
  });
});

