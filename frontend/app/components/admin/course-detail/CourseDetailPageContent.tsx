"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAdminCourseJSON } from "@/app/lib/adminApi";
import { toBuilderCourse } from "@/app/lib/courseBuilderMap";
import type { Course } from "@/app/types/CourseBuilder";
import Tabs from "@/app/components/ui/Tabs";
import CourseDetailHeader from "./CourseDetailHeader";
import OverviewTab from "./tabs/OverviewTab";
import ContentTab from "./tabs/ContentTab";
import StudentsTab from "./tabs/StudentsTab";
import AssignmentsTab from "./tabs/AssignmentsTab";
import ScheduleTab from "./tabs/ScheduleTab";
import ReviewsTab from "./tabs/ReviewsTab";
import SettingsTab from "./tabs/SettingsTab";
import styles from "@/app/components/admin/course-builder/CourseBuilderPage.module.css";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "content", label: "Content" },
  { id: "students", label: "Students" },
  { id: "assignments", label: "Assignments" },
  { id: "schedule", label: "Schedule" },
  { id: "reviews", label: "Reviews" },
  { id: "settings", label: "Settings" },
];

export default function CourseDetailPageContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") ?? "overview");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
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

  const basePath = course.courseType === "free" ? "/admin/free-courses" : "/admin/courses";

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button type="button" className={styles.backBtn} onClick={() => router.back()} aria-label="Back">
          <ArrowLeft size={16} />
        </button>
        <div>
          <p className={styles.eyebrow}>{course.courseType === "free" ? "Free Course Management" : "Course Management"}</p>
          <h1 className={styles.title}>{course.courseName}</h1>
        </div>
      </div>

      <CourseDetailHeader course={course} basePath={basePath} />

      <Tabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === "overview" && <OverviewTab course={course} />}
      {activeTab === "content" && <ContentTab course={course} />}
      {activeTab === "students" && <StudentsTab course={course} />}
      {activeTab === "assignments" && <AssignmentsTab course={course} />}
      {activeTab === "schedule" && <ScheduleTab course={course} />}
      {activeTab === "reviews" && <ReviewsTab course={course} />}
      {activeTab === "settings" && <SettingsTab course={course} basePath={basePath} />}
    </div>
  );
}
