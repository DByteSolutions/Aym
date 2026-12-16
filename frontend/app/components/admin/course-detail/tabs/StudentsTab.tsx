"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye } from "lucide-react";
import type { Course } from "@/app/types/CourseBuilder";
import { getCourseStudents, type CourseStudent } from "@/app/lib/adminApi";
import StatusBadge, { getEnrollmentStatusVariant, formatStatusLabel } from "@/app/components/ui/StatusBadge";
import ProgressBar from "@/app/components/ui/ProgressBar";
import tableStyles from "@/app/components/ui/DataTable.module.css";
import styles from "../TabPanel.module.css";

interface Props {
  course: Course;
}

const fmtDate = (d?: string) => (d ? new Date(d).toLocaleDateString("en-IN") : "—");

export default function StudentsTab({ course }: Props) {
  const [rows, setRows] = useState<CourseStudent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getCourseStudents(course.id)
      .then((list) => {
        if (!cancelled) setRows(list);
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
        <p className={styles.emptyState}>Loading students…</p>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className={styles.panel}>
        <p className={styles.emptyState}>No students enrolled in this course yet.</p>
      </div>
    );
  }

  return (
    <div className={styles.panel}>
      <div className={tableStyles.tableWrap}>
        <table className={tableStyles.table}>
          <thead>
            <tr>
              <th>Student</th>
              <th>Email</th>
              <th>Enrollment Date</th>
              <th>Progress</th>
              <th>Lessons</th>
              <th>Assign. Submitted</th>
              <th>Assign. Pending</th>
              <th>Avg Score</th>
              <th>Last Activity</th>
              <th>Status</th>
              <th className={tableStyles.actionsHead}>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.studentId}>
                <td style={{ fontWeight: 600 }}>{s.name || "—"}</td>
                <td style={{ color: "#888" }}>{s.email || "—"}</td>
                <td style={{ color: "#888" }}>{fmtDate(s.enrolledAt)}</td>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 100 }}>
                    <ProgressBar value={s.progressPercent} />
                    <span style={{ fontSize: 12, color: "#888" }}>{s.progressPercent}%</span>
                  </div>
                </td>
                <td style={{ color: "#888" }}>{s.completedLessons} / {s.totalLessons}</td>
                <td style={{ color: "#888" }}>{s.assignmentsSubmitted}</td>
                <td style={{ color: "#888" }}>{s.assignmentsPending}</td>
                <td style={{ color: "#888" }}>{s.avgScore ?? "—"}</td>
                <td style={{ color: "#888" }}>{fmtDate(s.lastActivity)}</td>
                <td>
                  <StatusBadge label={formatStatusLabel(s.status)} variant={getEnrollmentStatusVariant(s.status)} />
                </td>
                <td className={tableStyles.actionsCell}>
                  <Link href={`/admin/students/${s.studentId}`} className={tableStyles.iconBtn} aria-label={`View ${s.name}`}>
                    <Eye size={15} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
