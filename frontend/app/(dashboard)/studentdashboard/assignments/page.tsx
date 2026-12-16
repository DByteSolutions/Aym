"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, FileCheck2 } from "lucide-react";
import {
  getMyAssignments,
  getEnrollments,
  type MyAssignment,
  type Enrollment,
} from "@/app/lib/studentApi";
import styles from "./page.module.css";

interface CourseGroup {
  id: string;
  title: string;
  subtitle?: string;
  thumbnail: string;
  assignments: MyAssignment[];
}

export default function AssignmentsPage() {
  const [courses, setCourses] = useState<CourseGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getMyAssignments(), getEnrollments()])
      .then(([assignments, enrollments]) => {
        const courseMap = new Map<string, { title: string; thumbnail: string }>();
        for (const e of enrollments as Enrollment[]) {
          if (e.courseId && e.course) {
            courseMap.set(e.courseId, {
              title: e.course.title || "Course",
              thumbnail: e.course.thumbnail || "",
            });
          }
        }

        const groups = new Map<string, CourseGroup>();
        for (const a of assignments) {
          const key = a.courseId || "general";
          if (!groups.has(key)) {
            const info = courseMap.get(a.courseId);
            groups.set(key, {
              id: key,
              title: a.courseTitle || info?.title || "General",
              thumbnail: info?.thumbnail || "",
              assignments: [],
            });
          }
          groups.get(key)!.assignments.push(a);
        }
        setCourses([...groups.values()]);
      })
      .catch(() => setCourses([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Assignments</h1>
        <p className={styles.subtitle}>
          Complete your course assignments and submit them for review.
        </p>
      </div>

      {loading ? (
        <div className={styles.empty}>
          <p>Loading…</p>
        </div>
      ) : courses.length === 0 ? (
        <div className={styles.empty}>
          <ClipboardList size={40} />
          <p>No assignments available yet.</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {courses.map((course) => {
            const total = course.assignments.length;
            const pending = course.assignments.filter(
              (a) => !a.mySubmission || ["submitted", "under-review", "revision-required", "resubmitted"].includes(a.mySubmission.reviewStatus),
            ).length;

            return (
              <Link
                key={course.id}
                href={`/studentdashboard/assignments/${course.id}`}
                className={styles.card}
              >
                <div className={styles.thumbWrap}>
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className={styles.thumb}
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                  <div className={styles.thumbOverlay}>
                    <ClipboardList size={40} />
                  </div>
                </div>

                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{course.title}</h3>
                  {course.subtitle && (
                    <p className={styles.cardSubtitle}>{course.subtitle}</p>
                  )}

                  <div className={styles.cardMeta}>
                    <span className={styles.metaItem}>
                      <FileCheck2 size={14} />
                      {total} assignments
                    </span>
                    {pending > 0 && (
                      <span className={styles.pendingBadge}>
                        {pending} pending
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
