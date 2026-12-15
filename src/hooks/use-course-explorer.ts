"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Course, CourseUnit, Lesson, Profile } from "@/types";
import type { LessonProgressDetail } from "@/lib/db/persistence-errors";
import { browserCatalogClient } from "@/lib/db/browser-catalog-client";
import { browserLearningClient } from "@/lib/db/browser-learning-client";
import { studentDataReadiness } from "@/config/student-data-readiness";
import {
  classifyPersistenceError,
  type PersistenceStatusInfo,
} from "@/components/shared/PersistenceStatusBanner";
import { buildCourseExplorerItems } from "@/lib/courses/course-explorer-selectors";

export function useCourseExplorer(user: Profile | null) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [units, setUnits] = useState<CourseUnit[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progressDetails, setProgressDetails] = useState<LessonProgressDetail[]>([]);

  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [progressStatus, setProgressStatus] = useState<PersistenceStatusInfo>({ state: "idle" });

  const requestCounterRef = useRef(0);

  const loadCatalog = useCallback(async () => {
    const reqId = ++requestCounterRef.current;
    setLoadingCatalog(true);
    setCatalogError(null);
    try {
      const payload = await browserCatalogClient.getCoursesWithStructure(undefined, false);
      if (reqId !== requestCounterRef.current) return;
      setCourses(payload.courses ?? []);
      setUnits(payload.units ?? []);
      setLessons(payload.lessons ?? []);
    } catch {
      if (reqId !== requestCounterRef.current) return;
      setCatalogError("Không thể tải danh sách khóa học lúc này. Vui lòng thử lại.");
    } finally {
      if (reqId === requestCounterRef.current) {
        setLoadingCatalog(false);
      }
    }
  }, []);

  const loadProgress = useCallback(async () => {
    if (!user || !studentDataReadiness.durablePersistence) {
      setProgressDetails([]);
      setProgressStatus({ state: "idle" });
      setLoadingProgress(false);
      return;
    }

    setLoadingProgress(true);
    setProgressStatus({ state: "idle" });
    try {
      const details = await browserLearningClient.getUserLessonProgressDetails();
      setProgressDetails(details);
      setProgressStatus({ state: "idle" });
    } catch (err) {
      setProgressDetails([]);
      setProgressStatus(classifyPersistenceError(err));
    } finally {
      setLoadingProgress(false);
    }
  }, [user]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    void loadProgress();
  }, [loadProgress]);

  const items = useMemo(
    () =>
      buildCourseExplorerItems({
        courses,
        units,
        lessons,
        progressDetails,
      }),
    [courses, units, lessons, progressDetails]
  );

  const hasProgressTracking = Boolean(user) && studentDataReadiness.durablePersistence;

  return {
    items,
    loadingCatalog,
    loadingProgress,
    catalogError,
    progressStatus,
    hasProgressTracking,
    retryCatalog: loadCatalog,
    retryProgress: loadProgress,
  };
}
