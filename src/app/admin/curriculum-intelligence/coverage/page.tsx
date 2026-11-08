"use client";

import { useEffect, useState } from "react";
import { CurriculumHeader } from "@/components/admin/curriculum/CurriculumHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Layers,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  HelpCircle,
  FileText,
  BookOpen,
  Eye,
  Info,
  ShieldCheck,
} from "lucide-react";
import {
  CurriculumCoverage,
  CurriculumObjective,
  CurriculumRequirement,
  LanguageCode,
  CurriculumFramework,
  CurriculumSkill,
} from "@/types";

export default function CurriculumCoveragePage() {
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState<LanguageCode | "all">("all");
  const [framework, setFramework] = useState<string>("all");
  const [level, setLevel] = useState<string>("all");
  const [skill, setSkill] = useState<string>("all");
  const [searchKeyword, setSearchKeyword] = useState<string>("");

  const [coverages, setCoverages] = useState<CurriculumCoverage[]>([]);
  const [requirements, setRequirements] = useState<CurriculumRequirement[]>([]);
  const [selectedCoverage, setSelectedCoverage] = useState<CurriculumCoverage | null>(null);

  const fetchCoverageData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (language !== "all") params.append("language", language);
      if (framework !== "all") params.append("framework", framework);
      if (level !== "all") params.append("level", level);
      if (skill !== "all") params.append("skill", skill);

      const res = await fetch(`/api/curriculum/coverage?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setCoverages(data.coverages || []);
        setRequirements(data.requirements || []);
      }
    } catch (e) {
      console.error("Failed to load coverage matrix:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoverageData();
  }, [language, framework, level, skill]);

  const filteredCoverages = coverages.filter((cov) => {
    if (!searchKeyword) return true;
    const lower = searchKeyword.toLowerCase();
    return (
      cov.topic.toLowerCase().includes(lower) ||
      cov.level.toLowerCase().includes(lower) ||
      cov.skill.toLowerCase().includes(lower)
    );
  });

  return (
    <div className="space-y-6">
      <CurriculumHeader onRefresh={fetchCoverageData} isRefreshing={loading} />

      {/* Filter and Search Bar */}
      <Card className="p-4 bg-white border-slate-200/80 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm kiếm theo chủ đề, mục tiêu, cấp độ..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Language filter */}
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as any)}
              className="text-xs rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">Mọi ngôn ngữ</option>
              <option value="de">🇩🇪 Tiếng Đức</option>
              <option value="zh">🇨🇳 Tiếng Trung</option>
            </select>

            {/* Framework filter */}
            <select
              value={framework}
              onChange={(e) => setFramework(e.target.value)}
              className="text-xs rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">Mọi khung chuẩn</option>
              <option value="cefr">CEFR 2020 (Đức)</option>
              <option value="hsk_legacy">HSK 2.0 (Hanban)</option>
              <option value="hsk_3_0">HSK 3.0 (Mới)</option>
              <option value="tocfl">TOCFL (Đài Loan)</option>
            </select>

            {/* Skill filter */}
            <select
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              className="text-xs rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">Tất cả 10 kỹ năng</option>
              <option value="vocabulary">Từ vựng (Vocabulary)</option>
              <option value="grammar">Ngữ pháp (Grammar)</option>
              <option value="listening">Nghe hiểu (Listening)</option>
              <option value="reading">Đọc hiểu (Reading)</option>
              <option value="writing">Viết luận (Writing)</option>
              <option value="speaking">Nói & Phát âm (Speaking)</option>
              <option value="communication">Giao tiếp (Communication)</option>
              <option value="exam_prep">Luyện thi (Exam Prep)</option>
              <option value="cultural">Văn hóa (Cultural)</option>
            </select>
          </div>
        </div>

        {/* Rule explanation note */}
        <div className="p-2.5 bg-indigo-50/70 rounded-lg border border-indigo-100 flex items-start gap-2 text-[11px] text-indigo-900 leading-relaxed">
          <Info className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
          <span>
            <strong>Quy chuẩn tính toán độ bao phủ:</strong> Điểm số được tính toán minh bạch dựa trên tỷ trọng thành phần bắt buộc:
            Bài giảng đã xuất bản (30%) + Giải thích lý thuyết (20%) + Bài tập thực hành (30%) + Bài đánh giá (20%).
            <em> Bản thảo chưa xuất bản không được tính vào độ bao phủ giáo trình chính thức.</em>
          </span>
        </div>
      </Card>

      {/* Coverage Matrix Table & Inspection Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Table View (2 Cols) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>Tìm thấy <strong>{filteredCoverages.length}</strong> mục tiêu giáo trình</span>
            <span>Nhấp vào mục để xem chứng cứ đối sánh</span>
          </div>

          <div className="space-y-2.5">
            {filteredCoverages.map((cov) => {
              const isSelected = selectedCoverage?.id === cov.id;

              return (
                <div
                  key={cov.id}
                  onClick={() => setSelectedCoverage(cov)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer bg-white ${
                    isSelected
                      ? "border-indigo-500 ring-2 ring-indigo-500/10 shadow-sm"
                      : "border-slate-200/80 hover:border-indigo-200 shadow-xs"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">{cov.topic}</span>
                        <Badge variant="outline" className="text-[10px] uppercase font-bold text-slate-700">
                          {cov.language === "de" ? "🇩🇪" : "🇨🇳"} {cov.level}
                        </Badge>
                        <Badge className="bg-slate-100 text-slate-600 text-[10px] capitalize">
                          {cov.skill}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500">
                        <span>Khung chuẩn: {cov.framework.toUpperCase()}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`text-base font-extrabold ${
                          cov.coverageScore >= 80
                            ? "text-emerald-600"
                            : cov.coverageScore >= 40
                            ? "text-amber-600"
                            : "text-red-600"
                        }`}
                      >
                        {cov.coverageScore}%
                      </span>
                      <span className="block text-[10px] text-slate-400">Độ bao phủ</span>
                    </div>
                  </div>

                  <Progress value={cov.coverageScore} className="h-1.5 mb-2.5" />

                  {/* 5 Status Flags */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100 text-[10px]">
                    <span
                      className={`px-2 py-0.5 rounded-md font-medium ${
                        cov.exists ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {cov.exists ? "✓ Đã có học liệu" : "✗ Chưa có học liệu"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md font-medium ${
                        cov.isComplete ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {cov.isComplete ? "✓ Đủ cấu phần" : "✗ Thiếu cấu phần"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md font-medium ${
                        cov.passedQualityReview ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {cov.passedQualityReview ? "✓ Đã duyệt chất lượng" : "✗ Chưa duyệt"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md font-medium ${
                        cov.isPublished ? "bg-indigo-50 text-indigo-700" : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {cov.isPublished ? "✓ Đã xuất bản" : "⚠ Chưa xuất bản (Draft)"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md font-medium ${
                        cov.isActivelyUsed ? "bg-purple-50 text-purple-700" : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {cov.isActivelyUsed ? "✓ Học viên đang học" : "○ Chưa có lượt học"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Detailed Inspection Drawer / Side Panel (1 Col) */}
        <div>
          {selectedCoverage ? (
            <Card className="p-5 bg-white border-slate-200/80 shadow-xs space-y-4 sticky top-6">
              <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{selectedCoverage.topic}</h3>
                  <p className="text-[11px] text-slate-500">
                    Mã mục tiêu: {selectedCoverage.objectiveId}
                  </p>
                </div>
                <Badge
                  className={`text-xs font-bold ${
                    selectedCoverage.coverageScore >= 80
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {selectedCoverage.coverageScore}%
                </Badge>
              </div>

              {/* Component Breakdown */}
              <div className="space-y-2 text-xs">
                <span className="font-bold text-slate-700 block">Thành phần cấu thành đã đối soát:</span>
                <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-600">Bài học đã xuất bản:</span>
                    <span className="font-bold text-slate-900">
                      {selectedCoverage.publishedLessonsCount} / {selectedCoverage.lessonsCount} (Tối thiểu 1)
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-600">Giải thích lý thuyết:</span>
                    <span className="font-bold text-slate-900">
                      {selectedCoverage.explanationsCount > 0 ? "✓ Có bài giải thích" : "✗ Chưa có"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-600">Bài tập thực hành:</span>
                    <span className="font-bold text-slate-900">
                      {selectedCoverage.publishedPracticeCount} bài tập (Chuẩn: 3-5 câu)
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-slate-600">Bài kiểm tra / Đề thi:</span>
                    <span className="font-bold text-slate-900">
                      {selectedCoverage.publishedAssessmentsCount > 0 ? "✓ Có bài test" : "✗ Thiếu bài kiểm tra"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Evidence IDs in Database */}
              <div className="space-y-2 text-xs">
                <span className="font-bold text-slate-700 block">Chứng cứ ID nội dung thực tế (DB Evidence):</span>
                <div className="space-y-1 max-h-48 overflow-y-auto p-2 bg-slate-900 text-slate-300 rounded-lg text-[10px] font-mono">
                  <div>
                    <span className="text-indigo-400">Matched Lessons:</span>{" "}
                    {selectedCoverage.evidence.matchedLessonIds.length > 0
                      ? selectedCoverage.evidence.matchedLessonIds.join(", ")
                      : "None"}
                  </div>
                  <div>
                    <span className="text-purple-400">Matched Grammar:</span>{" "}
                    {selectedCoverage.evidence.matchedGrammarTopicIds.length > 0
                      ? selectedCoverage.evidence.matchedGrammarTopicIds.join(", ")
                      : "None"}
                  </div>
                  <div>
                    <span className="text-emerald-400">Matched Questions:</span>{" "}
                    {selectedCoverage.evidence.matchedQuestionIds.length > 0
                      ? `${selectedCoverage.evidence.matchedQuestionIds.length} items (${selectedCoverage.evidence.matchedQuestionIds.slice(0, 3).join(", ")}...)`
                      : "None"}
                  </div>
                  <div>
                    <span className="text-amber-400">Matched Exams:</span>{" "}
                    {selectedCoverage.evidence.matchedExamIds.length > 0
                      ? selectedCoverage.evidence.matchedExamIds.join(", ")
                      : "None"}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              {selectedCoverage.coverageScore < 90 && (
                <div className="pt-2">
                  <a
                    href={`/admin/curriculum-intelligence/gaps?search=${encodeURIComponent(selectedCoverage.topic)}`}
                  >
                    <Button className="w-full text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white">
                      Xem lỗ hổng & Tạo kế hoạch bổ sung
                    </Button>
                  </a>
                </div>
              )}
            </Card>
          ) : (
            <div className="p-8 rounded-xl border border-dashed border-slate-300 text-center text-slate-400 text-xs">
              <Eye className="h-6 w-6 mx-auto mb-2 text-slate-300" />
              Chọn một mục tiêu trong ma trận bên trái để xem phân tích bằng chứng và chi tiết thành phần.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

