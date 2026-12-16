"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import CourseBuilderForm from "./CourseBuilderForm";
import { getAdminCourseJSON, updateAdminCourse } from "@/app/lib/adminApi";
import type { Course } from "@/app/types/CourseBuilder";
import { toBuilderCourse, toCoursePayload } from "@/app/lib/courseBuilderMap";
import styles from "./CourseBuilderPage.module.css";


export default function EditCoursePageContent() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getAdminCourseJSON(params.id)
      .then((api) => {
        if (cancelled) return;
        if (!api) {
          setNotFound(true);
          return;
        }
        setCourse(toBuilderCourse(api));
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  const handleSubmit = async (updated: Course) => {
    setSaving(true);
    setError(null);
    try {
      await updateAdminCourse(params.id, { ...toCoursePayload(updated), courseType: updated.courseType });
      const basePath = updated.courseType === "free" ? "/admin/free-courses" : "/admin/courses";
      router.push(`${basePath}/${params.id}`);
    } catch (e: any) {
      setError(e?.message || "Failed to update course.");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.page}>
        <p>Loading course…</p>
      </div>
    );
  }

  if (notFound || !course) {
    return (
      <div className={styles.page}>
        <p>Course not found.</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button type="button" className={styles.backBtn} onClick={() => router.back()} aria-label="Back">
          <ArrowLeft size={16} />
        </button>
        <div>
          <p className={styles.eyebrow}>{course.courseType === "free" ? "Free Course Management" : "Course Management"}</p>
          <h1 className={styles.title}>Edit {course.courseName}</h1>
        </div>
      </div>
      {error && <p style={{ color: "#e34848", fontWeight: 600 }}>{error}</p>}
      <CourseBuilderForm courseType={course.courseType} initialData={course} onSubmit={handleSubmit} saving={saving} />
    </div>
  );
}
