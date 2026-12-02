"use client";

import type {
  Course,
  CourseUnit,
  Examination,
  GrammarTopic,
  LanguageCode,
  Lesson,
  ProficiencyLevel,
  VocabularyItem,
} from "@/types";

export interface CourseDetail {
  course: Course;
  units: CourseUnit[];
}

export interface CoursesWithStructure {
  courses: Course[];
  units: CourseUnit[];
  lessons: Lesson[];
}

export interface LearnCatalogPayload {
  levels: ProficiencyLevel[];
  courses: Course[];
  units: CourseUnit[];
  lessons: Lesson[];
  exams: Examination[];
  wave1Levels: ProficiencyLevel[];
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(
      typeof errBody?.error === "string" ? errBody.error : `Catalog request failed (${res.status})`
    );
  }
  return (await res.json()) as T;
}

export const browserCatalogClient = {
  async getCourses(language?: LanguageCode, includeUnpublished = false): Promise<Course[]> {
    const params = new URLSearchParams();
    if (language) params.set("lang", language);
    if (includeUnpublished) params.set("includeUnpublished", "true");
    const q = params.toString() ? `?${params.toString()}` : "";
    const data = await fetchJson<{ courses: Course[] }>(`/api/catalog/courses${q}`);
    return data.courses ?? [];
  },

  async getCoursesWithStructure(
    language?: LanguageCode,
    includeUnpublished = true
  ): Promise<CoursesWithStructure> {
    const params = new URLSearchParams({ withStructure: "true" });
    if (language) params.set("lang", language);
    if (includeUnpublished) params.set("includeUnpublished", "true");
    return fetchJson<CoursesWithStructure>(`/api/catalog/courses?${params.toString()}`);
  },

  async getCourseById(courseId: string): Promise<CourseDetail | null> {
    try {
      return await fetchJson<CourseDetail>(
        `/api/catalog/courses/${encodeURIComponent(courseId)}`
      );
    } catch {
      return null;
    }
  },

  async getLessonById(lessonId: string): Promise<{
    lesson: Lesson;
    course: Course | null;
    siblingLessons: Array<{ id: string; titleVi: string; orderIndex: number }>;
  } | null> {
    try {
      return await fetchJson(`/api/catalog/lessons/${encodeURIComponent(lessonId)}`);
    } catch {
      return null;
    }
  },

  async getVocabulary(options?: {
    language?: LanguageCode;
    level?: string;
    frameworkId?: string;
    topic?: string;
    search?: string;
    all?: boolean;
    page?: number;
    pageSize?: number;
  }): Promise<VocabularyItem[]> {
    const params = new URLSearchParams();
    if (options?.language) params.set("lang", options.language);
    if (options?.level) params.set("level", options.level);
    if (options?.frameworkId) params.set("frameworkId", options.frameworkId);
    if (options?.topic) params.set("topic", options.topic);
    if (options?.search) params.set("search", options.search);
    if (options?.all !== false) params.set("all", "true");
    if (options?.page) params.set("page", String(options.page));
    if (options?.pageSize) params.set("pageSize", String(options.pageSize));
    const q = params.toString() ? `?${params.toString()}` : "";
    const data = await fetchJson<{ items: VocabularyItem[] }>(`/api/catalog/vocabulary${q}`);
    return data.items ?? [];
  },

  async getGrammarTopics(
    language?: LanguageCode,
    level?: string,
    frameworkId?: string
  ): Promise<GrammarTopic[]> {
    const params = new URLSearchParams();
    if (language) params.set("lang", language);
    if (level) params.set("level", level);
    if (frameworkId) params.set("frameworkId", frameworkId);
    const q = params.toString() ? `?${params.toString()}` : "";
    const data = await fetchJson<{ topics: GrammarTopic[] }>(`/api/catalog/grammar${q}`);
    return data.topics ?? [];
  },

  async getPublishedExaminations(language?: LanguageCode): Promise<Examination[]> {
    const q = language ? `?lang=${encodeURIComponent(language)}` : "";
    const data = await fetchJson<{ exams: Examination[] }>(`/api/catalog/exams${q}`);
    return data.exams ?? [];
  },

  async getPublishedExaminationById(examId: string): Promise<Examination | null> {
    try {
      const data = await fetchJson<{ exam: Examination }>(
        `/api/catalog/exams/${encodeURIComponent(examId)}`
      );
      return data.exam ?? null;
    } catch {
      return null;
    }
  },

  async getLearnCatalog(language: LanguageCode): Promise<LearnCatalogPayload> {
    return fetchJson<LearnCatalogPayload>(
      `/api/catalog/learn?lang=${encodeURIComponent(language)}`
    );
  },
};
