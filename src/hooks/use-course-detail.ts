"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Course, CourseUnit, Profile } from "@/types";
import type { LessonProgressDetail } from "@/lib/db/persistence-errors";
import { browserCatalogClient } from "@/lib/db/browser-catalog-client";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { studentDataReadiness } from "@/config/student-data-readiness";
import {
  classifyPersistenceError,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";
import { buildCourseDetailSummary } from "@/lib/courses/course-explorer-selectors";

export function useCourseDetail(courseId: string, user: Profile | null) {
  const [courseData, setCourseData] = useState<{ course: Course; units: CourseUnit[] } | null>(
    null
  );
  const [progressDetails, setProgressDetails] = useState<LessonProgressDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [progressStatus, setProgressStatus] = useState<PersistenceStatusInfo>({ state: "idle" });

  const requestCounterRef = useRef(0);

  const load = useCallback(async () => {
    const reqId = ++requestCounterRef.current;
    setLoading(true);
    setLoadError(null);

    try {
      const data = await browserCatalogClient.getCourseById(courseId);
      if (reqId !== requestCounterRef.current) return;
      setCourseData(data);

      if (data && user && studentDataReadiness.durablePersistence) {
        setProgressStatus({ state: "syncing", message: "Đang tải tiến độ bài học..." });
        try {
          const details = await browserLearningClient.getUserLessonProgressDetails();
          if (reqId !== requestCounterRef.current) return;
          setProgressDetails(details);
          setProgressStatus({ state: "idle" });
        } catch (err) {
          if (reqId !== requestCounterRef.current) return;
          setProgressDetails([]);
          setProgressStatus(classifyPersistenceError(err));
        }
      } else {
        setProgressDetails([]);
        setProgressStatus({ state: "idle" });
      }
    } catch {
      if (reqId !== requestCounterRef.current) return;
      setCourseData(null);
      setLoadError("Không thể tải khóa học lúc này. Vui lòng thử lại.");
    } finally {
      if (reqId === requestCounterRef.current) {
        setLoading(false);
      }
    }
  }, [courseId, user]);

  useEffect(() => {
    void load();
  }, [load]);

  const detailSummary = useMemo(() => {
    if (!courseData) return null;
    return buildCourseDetailSummary({
      course: courseData.course,
      units: courseData.units,
      progressDetails,
    });
  }, [courseData, progressDetails]);

  return {
    courseData,
    detailSummary,
    loading,
    loadError,
    progressStatus,
    reload: load,
  };
}
