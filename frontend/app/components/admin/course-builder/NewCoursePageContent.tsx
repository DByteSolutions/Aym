"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import CourseBuilderForm from "./CourseBuilderForm";
import { createAdminCourse } from "@/app/lib/adminApi";
import type { Course, CourseType } from "@/app/types/CourseBuilder";
import { toCoursePayload } from "@/app/lib/courseBuilderMap";
import styles from "./CourseBuilderPage.module.css";

interface Props {
  courseType: CourseType;
}

export default function NewCoursePageContent({ courseType }: Props) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (course: Course) => {
    setSaving(true);
    setError(null);
    try {
      const res: any = await createAdminCourse({ ...(toCoursePayload(course) as any), courseType: course.courseType, title: course.courseName } as any);
      const newId = res?.course?._id || res?.course?.id || res?._id || res?.id;
      const targetBase = course.courseType === "free" ? "/admin/free-courses" : "/admin/courses";
      router.push(newId ? `${targetBase}/${newId}` : targetBase);
    } catch (e: any) {
      setError(e?.message || "Failed to save course.");
      setSaving(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button type="button" className={styles.backBtn} onClick={() => router.back()} aria-label="Back">
          <ArrowLeft size={16} />
        </button>
        <div>
          <p className={styles.eyebrow}>{courseType === "free" ? "Free Course Management" : "Course Management"}</p>
          <h1 className={styles.title}>{courseType === "free" ? "Add New Free Course" : "Add New Course"}</h1>
        </div>
      </div>
      {error && <p style={{ color: "#e34848", fontWeight: 600 }}>{error}</p>}
      <CourseBuilderForm courseType={courseType} onSubmit={handleSubmit} saving={saving} />
    </div>
  );
}
