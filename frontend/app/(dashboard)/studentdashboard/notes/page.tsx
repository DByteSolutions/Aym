"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText } from "lucide-react";
import { getEnrollments, getNotes, type Enrollment } from "@/app/lib/studentApi";
import type { CourseSummary } from "@/app/types/classItem";
import styles from "./page.module.css";

export default function NotesCoursesPage() {
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getEnrollments(), getNotes()])
      .then(([enrollments, notes]) => {
        const countByCourse = new Map<string, number>();
        for (const n of notes) {
          countByCourse.set(n.courseId, (countByCourse.get(n.courseId) || 0) + 1);
        }
        const list: CourseSummary[] = enrollments
          .filter((e: Enrollment) => e.course)
          .map((e: Enrollment) => ({
            courseId: e.courseId || e.course?._id || e.course?.id || "",
            courseName: e.course?.title || "Course",
            thumbnail: e.course?.thumbnail || "",
            notesCount: countByCourse.get(e.courseId || e.course?._id || "") || 0,
          }))
          .filter((c) => c.courseId);
        setCourses(list);
      })
      .catch(() => setCourses([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className={styles.title}>Course Notes</h1>
      <p className={styles.subtitle}>Select a course to view its notes</p>

      {loading ? (
        <p className={styles.subtitle}>Loading…</p>
      ) : courses.length === 0 ? (
        <p className={styles.subtitle}>No enrolled courses yet.</p>
      ) : (
        <div className={styles.grid}>
          {courses.map((course) => (
            <Link
              key={course.courseId}
              href={`/studentdashboard/notes/${course.courseId}`}
              className={styles.card}
            >
              <div className={styles.thumbWrap}>
                <img
                  src={course.thumbnail}
                  alt={course.courseName}
                  className={styles.thumb}
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              </div>
              <div className={styles.cardBody}>
                <h4 className={styles.courseName}>{course.courseName}</h4>
                <span className={styles.notesCount}>
                  <FileText size={13} />
                  {course.notesCount} note{course.notesCount !== 1 ? "s" : ""}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
