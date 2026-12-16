"use client";

import { useEffect, useState } from "react";
import type { Course } from "@/app/types/CourseBuilder";
import { getAdminSubmissions, type AdminSubmission } from "@/app/lib/adminApi";
import styles from "../TabPanel.module.css";

interface Props {
  course: Course;
}

export default function OverviewTab({ course }: Props) {
  const [subs, setSubs] = useState<AdminSubmission[]>([]);

  useEffect(() => {
    let cancelled = false;
    getAdminSubmissions({ courseId: course.id })
      .then((list) => {
        if (!cancelled) setSubs(list);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [course.id]);

  const totalLessons = course.modules.reduce((sum, m) => sum + m.lessons.length, 0);
  const scored = subs.filter((s) => typeof s.score === "number");
  const avgScore = scored.length
    ? Math.round(scored.reduce((sum, s) => sum + (s.score ?? 0), 0) / scored.length)
    : 0;
  const pendingAssignments = subs.filter((s) =>
    ["submitted", "under-review", "revision-required", "resubmitted"].includes(s.reviewStatus || "")
  ).length;
  const completedAssignments = subs.filter((s) => ["approved", "completed"].includes(s.reviewStatus || "")).length;

  return (
    <div className={styles.panel}>
      <div className={styles.card}>
        <h4 className={styles.cardTitle}>Course Information</h4>
        <p className={styles.description}>{course.fullDescription || course.shortDescription || "No description added yet."}</p>
      </div>

      <div className={styles.card}>
        <h4 className={styles.cardTitle}>Course Statistics</h4>
        <div className={styles.statGrid}>
          <div className={styles.statBox}>
            <div className={styles.statValue}>{course.modules.length}</div>
            <div className={styles.statLabel}>Total Modules</div>
          </div>
          <div className={styles.statBox}>
            <div className={styles.statValue}>{totalLessons}</div>
            <div className={styles.statLabel}>Total Lessons</div>
          </div>
          <div className={styles.statBox}>
            <div className={styles.statValue}>{course.studentsEnrolled}</div>
            <div className={styles.statLabel}>Enrolled Students</div>
          </div>
          <div className={styles.statBox}>
            <div className={styles.statValue}>{course.completionRate}%</div>
            <div className={styles.statLabel}>Average Completion</div>
          </div>
          <div className={styles.statBox}>
            <div className={styles.statValue}>{avgScore}</div>
            <div className={styles.statLabel}>Average Assignment Score</div>
          </div>
          <div className={styles.statBox}>
            <div className={styles.statValue}>{pendingAssignments}</div>
            <div className={styles.statLabel}>Pending Assignments</div>
          </div>
          <div className={styles.statBox}>
            <div className={styles.statValue}>{completedAssignments}</div>
            <div className={styles.statLabel}>Completed Assignments</div>
          </div>
        </div>
      </div>
    </div>
  );
}
