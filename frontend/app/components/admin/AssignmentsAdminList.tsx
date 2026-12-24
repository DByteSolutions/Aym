"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BarChart3, Trash2, Search, Plus } from "lucide-react";
import {
  getAdminAssignments,
  deleteAdminAssignmentApi,
  type AdminAssignment,
} from "@/app/lib/adminApi";
import StatusBadge, { formatStatusLabel } from "@/app/components/ui/StatusBadge";
import ConfirmDialog from "@/app/components/ui/ConfirmDialog";
import tableStyles from "@/app/components/ui/DataTable.module.css";
import styles from "./CoursesList.module.css";
import listStyles from "./AssignmentsAdminList.module.css";

export default function AssignmentsAdminList() {
  const router = useRouter();
  const [assignments, setAssignments] = useState<AdminAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const load = () => {
    getAdminAssignments()
      .then(setAssignments)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return assignments;
    return assignments.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        (a.courseTitle || "").toLowerCase().includes(q)
    );
  }, [assignments, search]);

  const deleteTarget = assignments.find((a) => a.id === deleteTargetId) ?? null;

  const confirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await deleteAdminAssignmentApi(deleteTargetId);
      setAssignments((prev) => prev.filter((a) => a.id !== deleteTargetId));
    } catch {
      // keep row; error surfaced by failed request
    }
    setDeleteTargetId(null);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>AYM Yoga School — Admin</p>
          <h2 className={styles.title}>Assignments</h2>
          <p className={styles.subtitle}>
            {filtered.length} assignment{filtered.length !== 1 ? "s" : ""} across all courses
          </p>
        </div>
        <div className={styles.headerActions}>
          <div className={styles.searchBox}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search by title or course"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            type="button"
            className={styles.addBtn}
            onClick={() => router.push("/admin/assignments/new")}
          >
            <Plus size={16} /> Add Assignment
          </button>
        </div>
      </div>

      <div className={tableStyles.tableWrap}>
        <table className={tableStyles.table}>
          <thead>
            <tr>
              <th>Assignment</th>
              <th>Course</th>
              <th>Module</th>
              <th>Total</th>
              <th>Submitted</th>
              <th>Pending</th>
              <th>Under Review</th>
              <th>Revision Req.</th>
              <th>Avg Score</th>
              <th>Due Date</th>
              <th>Status</th>
              <th className={tableStyles.actionsHead}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((a) => {
              const stats = a.stats;
              return (
                <tr key={a.id}>
                  <td className={listStyles.cellStrong}>{a.title}</td>
                  <td className={listStyles.cellMuted}>{a.courseTitle || "—"}</td>
                  <td className={listStyles.cellMuted}>{a.moduleTitle || "—"}</td>
                  <td className={listStyles.cellMuted}>{stats?.totalStudents ?? "—"}</td>
                  <td className={listStyles.cellMuted}>{stats?.submitted ?? 0}</td>
                  <td className={listStyles.cellMuted}>{stats?.pending ?? "—"}</td>
                  <td className={listStyles.cellMuted}>{stats?.underReview ?? 0}</td>
                  <td className={listStyles.cellMuted}>{stats?.revisionRequired ?? 0}</td>
                  <td className={listStyles.cellMuted}>{stats?.avgScore ?? "—"}</td>
                  <td className={listStyles.cellMuted}>
                    {a.dueDate ? new Date(a.dueDate).toLocaleDateString("en-IN") : "—"}
                  </td>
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
                    <button
                      type="button"
                      className={`${tableStyles.iconBtn} ${tableStyles.iconBtnDanger}`}
                      onClick={() => setDeleteTargetId(a.id)}
                      aria-label={`Delete ${a.title}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              );
            })}
            {!loading && filtered.length === 0 && (
              <tr>
                <td colSpan={12} className={tableStyles.emptyCell}>No assignments found.</td>
              </tr>
            )}
            {loading && (
              <tr>
                <td colSpan={12} className={tableStyles.emptyCell}>Loading…</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete assignment?"
        message={`This will permanently remove "${deleteTarget?.title}". This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
