"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3 } from "lucide-react";
import type { Course } from "@/app/types/CourseBuilder";
import { getAdminAssignments, type AdminAssignment } from "@/app/lib/adminApi";
import StatusBadge, { formatStatusLabel } from "@/app/components/ui/StatusBadge";
import tableStyles from "@/app/components/ui/DataTable.module.css";
import styles from "../TabPanel.module.css";

interface Props {
  course: Course;
}

const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString("en-IN") : "—");

export default function AssignmentsTab({ course }: Props) {
  const [assignments, setAssignments] = useState<AdminAssignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getAdminAssignments({ courseId: course.id })
      .then((list) => {
        if (!cancelled) setAssignments(list);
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
        <p className={styles.emptyState}>Loading assignments…</p>
      </div>
    );
  }

  if (assignments.length === 0) {
    return (
      <div className={styles.panel}>
        <p className={styles.emptyState}>No assignments created for this course yet.</p>
      </div>
    );
  }

  return (
    <div className={styles.panel}>
      <div className={tableStyles.tableWrap}>
        <table className={tableStyles.table}>
          <thead>
            <tr>
              <th>Assignment</th>
              <th>Due Date</th>
              <th>Submitted</th>
              <th>Under Review</th>
              <th>Revision Required</th>
              <th>Status</th>
              <th className={tableStyles.actionsHead}>Action</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((a) => {
              const stats = a.stats;
              return (
                <tr key={a.id}>
                  <td style={{ fontWeight: 600 }}>{a.title}</td>
                  <td style={{ color: "#888" }}>{fmtDate(a.dueDate)}</td>
                  <td style={{ color: "#888" }}>{stats?.submitted ?? 0}</td>
                  <td style={{ color: "#888" }}>{stats?.underReview ?? 0}</td>
                  <td style={{ color: "#888" }}>{stats?.revisionRequired ?? 0}</td>
                  <td>
                    <StatusBadge
                      label={formatStatusLabel(a.status || "draft")}
                      variant={a.status === "published" ? "success" : a.status === "closed" ? "danger" : "neutral"}
                    />
                  </td>
                  <td className={tableStyles.actionsCell}>
                    <Link href={`/admin/assignments/manage/${a.id}`} className={tableStyles.iconBtn} aria-label={`Analytics for ${a.title}`}>
                      <BarChart3 size={15} />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
