"use client";

import { useEffect, useState } from "react";
import CourseCard from "@/app/components/courses/CourseCard";
import type { Course } from "@/app/types/course";
import { getEnrollments, type Enrollment } from "@/app/lib/studentApi";
import styles from "./page.module.css";

export default function MyCoursesPage() {
  const [tab, setTab] = useState<"enrolled" | "completed">("enrolled");
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEnrollments()
      .then((enrollments) => {
        const list: Course[] = (enrollments as Enrollment[])
          .filter((e) => e.course)
          .map((e) => ({
            id: e.course?.slug || e.course?.id || e.courseId || e.id,
            courseId: e.courseId,
            title: e.course?.courseName || e.course?.title || "Course",
            instructor: e.course?.instructorName || "",
            thumbnail: e.course?.thumbnail || "",
            progress: e.progressPercent || 0,
            status: e.status === "completed" ? "completed" : "enrolled",
          })) as Course[];
        setCourses(list);
      })
      .catch(() => setCourses([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = courses.filter((c) => c.status === tab);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>My Courses</h1>

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${tab === "enrolled" ? styles.activeTab : ""}`}
          onClick={() => setTab("enrolled")}
        >
          Enrolled Courses
        </button>
        <button
          className={`${styles.tab} ${tab === "completed" ? styles.activeTab : ""}`}
          onClick={() => setTab("completed")}
        >
          Completed Courses
        </button>
      </div>

      {loading ? (
        <p className={styles.empty}>Loading…</p>
      ) : filtered.length === 0 ? (
        <p className={styles.empty}>No courses in this tab yet.</p>
      ) : (
        <div className={styles.grid}>
          {filtered.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}

      <div className={styles.activitySection}>
        <h4 className={styles.sectionTitle}>Recent Activity</h4>
        <div className={styles.activityCard}>
          {courses.slice(0, 5).map((c, i) => (
            <div key={c.id} className={styles.activityRow}>
              <span
                className={styles.activityDot}
                style={{ background: c.status === "completed" ? "#22c55e" : "#ff7a00" }}
              />
              <span>
                {c.status === "completed"
                  ? `Completed "${c.title}"`
                  : `Enrolled in "${c.title}"`}
              </span>
              <span className={styles.activityTime}>{c.progress}%</span>
            </div>
          ))}
          {courses.length === 0 && (
            <div className={styles.activityRow}>
              <span>No activity yet.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
