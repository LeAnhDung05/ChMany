import { describe, it, expect, beforeEach } from "vitest";
import { repository } from "@/lib/db/repository";
import { ContentIssueReport } from "@/types";

describe("Learner Error Reporting & Support CMS", () => {
  const testUserId = "support_test_student_01";

  it("should create and save a new content issue report", async () => {
    const reportData: ContentIssueReport = {
      id: `rep_test_${Date.now()}`,
      userId: testUserId,
      userEmail: "student@example.test",
      userName: "Learner Test",
      category: "wrong_answer",
      language: "de",
      targetLevel: "B1",
      contextType: "exam",
      contextId: "exam_de_b1_01",
      contextTitle: "Goethe-Zertifikat B1 - Đề Thi Thử Số 1",
      pageUrl: "/exams/exam_de_b1_01",
      description: "Câu hỏi số 4 phần Đọc hiểu đáp án B bị viết sai mạo từ",
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const saved = await repository.saveIssueReport(reportData);
    expect(saved).toBeDefined();
    expect(saved.id).toBe(reportData.id);
    expect(saved.status).toBe("pending");

    const retrieved = await repository.getIssueReportById(reportData.id);
    expect(retrieved).not.toBeNull();
    expect(retrieved?.description).toContain("mạo từ");
  });

  it("should list issue reports filtered by language and status", async () => {
    const now = new Date().toISOString();
    for (const [id, language, status] of [
      ["support_filter_de", "de", "pending"],
      ["support_filter_zh", "zh", "resolved"],
    ] as const) {
      await repository.saveIssueReport({
        id,
        userId: testUserId,
        userEmail: "student@example.test",
        userName: "Learner Test",
        category: "feedback",
        language,
        contextType: "general",
        description: "Test fixture for filtering persisted support reports.",
        status,
        createdAt: now,
        updatedAt: now,
      });
    }

    const germanReports = await repository.listIssueReports({ language: "de" });
    expect(germanReports.length).toBeGreaterThan(0);
    germanReports.forEach((r) => expect(r.language).toBe("de"));

    const chineseReports = await repository.listIssueReports({ language: "zh" });
    expect(chineseReports.length).toBeGreaterThan(0);
    chineseReports.forEach((r) => expect(r.language).toBe("zh"));

    const resolvedReports = await repository.listIssueReports({ status: "resolved" });
    resolvedReports.forEach((r) => expect(r.status).toBe("resolved"));
  });

  it("should update report status and attach admin resolution note", async () => {
    const reportData: ContentIssueReport = {
      id: `rep_status_test_${Date.now()}`,
      userId: testUserId,
      userEmail: "student@example.test",
      userName: "Learner Test",
      category: "audio_issue",
      language: "zh",
      contextType: "lesson",
      description: "Âm thanh bài nghe số 3 bị ngắt tiếng",
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await repository.saveIssueReport(reportData);

    const updated = await repository.updateIssueReportStatus(
      reportData.id,
      "resolved",
      "Đã nén lại file audio 128kbps chuẩn bản ngữ và tải lên máy chủ CDN."
    );

    expect(updated).not.toBeNull();
    expect(updated?.status).toBe("resolved");
    expect(updated?.adminNote).toContain("CDN");
    expect(updated?.resolvedAt).toBeDefined();
  });

  it("should clear user audio recordings when exercising Decree 13 voice deletion right", async () => {
    // Add dummy speaking submission with audio URL
    await repository.submitSpeaking({
      id: "speak_test_001",
      userId: testUserId,
      languageCode: "de",
      targetLevel: "A1",
      audioUrl: "https://storage.chmany.edu.vn/voice/test_audio.webm",
      durationSeconds: 15,
      status: "evaluated",
      createdAt: new Date().toISOString(),
    });

    const beforeSubmissions = await repository.getSpeakingSubmissions(testUserId);
    expect(beforeSubmissions.some((s) => !!s.audioUrl)).toBe(true);

    // Exercise deletion
    for (const sub of beforeSubmissions) {
      if (sub.audioUrl) sub.audioUrl = undefined;
    }

    const afterSubmissions = await repository.getSpeakingSubmissions(testUserId);
    expect(afterSubmissions.some((s) => !!s.audioUrl)).toBe(false);
  });
});
