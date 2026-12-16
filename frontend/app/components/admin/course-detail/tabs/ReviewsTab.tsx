"use client";

import { useEffect, useState } from "react";
import type { Course } from "@/app/types/CourseBuilder";
import type { PerformanceStatus } from "@/app/types/AssignmentAdmin";
import { getCourseStudents, getAdminAssignments, type CourseStudent } from "@/app/lib/adminApi";
import StatusBadge, { getPerformanceStatusVariant, formatStatusLabel } from "@/app/components/ui/StatusBadge";
import tableStyles from "@/app/components/ui/DataTable.module.css";
import styles from "../TabPanel.module.css";

interface Props {
  course: Course;
}

function derivePerformanceStatus(progress: number, pending: number, revision: number): PerformanceStatus {
  if (revision > 0) return "revision-required";
  if (progress >= 100) return "course-completed";
  if (pending > 0) return "assignment-pending";
  if (progress < 30) return "needs-attention";
  return "on-track";
}

const fmtDate = (d?: string) => (d ? new Date(d).toLocaleDateString("en-IN") : "—");

export default function ReviewsTab({ course }: Props) {
  const [rows, setRows] = useState<CourseStudent[]>([]);
  const [totalAssignments, setTotalAssignments] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getCourseStudents(course.id),
      getAdminAssignments({ courseId: course.id }),
    ])
      .then(([students, assignments]) => {
        if (cancelled) return;
        setRows(students);
        setTotalAssignments(assignments.length);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [course.id]);

  if (loading) {
    return (
      <div className={styles.panel}>
        <p className={styles.emptyState}>Loading…</p>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className={styles.panel}>
        <p className={styles.emptyState}>No student performance data yet for this course.</p>
      </div>
    );
  }

  return (
    <div className={styles.panel}>
      <div className={styles.card}>
        <h4 className={styles.cardTitle}>Student Performance</h4>
        <div className={tableStyles.tableWrap}>
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th>Student</th>
                <th>Progress</th>
                <th>Assignment Completion</th>
                <th>Avg Score</th>
                <th>Pending</th>
                <th>Revision Required</th>
                <th>Last Activity</th>
                <th>Performance</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => {
                const assignmentCompletion =
                  totalAssignments > 0
                    ? Math.round((s.assignmentsSubmitted / totalAssignments) * 100)
                    : 0;
                const performanceStatus = derivePerformanceStatus(
                  s.progressPercent,
                  s.assignmentsPending,
                  s.revisionRequired
                );
                return (
                  <tr key={s.studentId}>
                    <td style={{ fontWeight: 600 }}>{s.name || "—"}</td>
                    <td style={{ color: "#888" }}>{s.progressPercent}%</td>
                    <td style={{ color: "#888" }}>{assignmentCompletion}%</td>
                    <td style={{ color: "#888" }}>{s.avgScore ?? "—"}</td>
                    <td style={{ color: "#888" }}>{s.assignmentsPending}</td>
                    <td style={{ color: "#888" }}>{s.revisionRequired}</td>
                    <td style={{ color: "#888" }}>{fmtDate(s.lastActivity)}</td>
                    <td>
                      <StatusBadge label={formatStatusLabel(performanceStatus)} variant={getPerformanceStatusVariant(performanceStatus)} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
