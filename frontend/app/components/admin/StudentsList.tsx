"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, Trash2, Search, Mail, Phone, UserX, UserCheck } from "lucide-react";
import { Student } from "@/app/data/studentsData";
import { deleteStudent, getStudents, updateStudentStatus } from "@/app/lib/adminApi";
import StudentDetailsModal from "./StudentDetailsModal";
import styles from "./StudentsList.module.css";

export default function StudentsList() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    getStudents()
      .then((list) => {
        if (active) setStudents(list);
      })
      .catch((err) => {
        if (active)
          setLoadError(err instanceof Error ? err.message : "Could not load students");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.mobile.toLowerCase().includes(q) ||
        s.enrollments.some((e) => e.courseName.toLowerCase().includes(q))
    );
  }, [students, search]);

  const selectedStudent = students.find((s) => s.id === selectedId) ?? null;
  const deleteTarget = students.find((s) => s.id === deleteTargetId) ?? null;

  const handleUploadCertificate = (
    studentId: string,
    enrollmentId: string,
    fileName: string,
    fileUrl: string
  ) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id !== studentId
          ? s
          : {
              ...s,
              enrollments: s.enrollments.map((e) =>
                e.id !== enrollmentId
                  ? e
                  : { ...e, certificateFileName: fileName, certificateUrl: fileUrl }
              ),
            }
      )
    );
  };

  const toggleStatus = async (s: Student) => {
    const next = s.accountStatus === "disabled" ? "active" : "disabled";
    if (next === "disabled" && !confirm(`Disable ${s.name}'s account? They will not be able to log in.`)) return;
    try {
      await updateStudentStatus(s.id, next);
      setStudents((prev) =>
        prev.map((x) => (x.id === s.id ? { ...x, accountStatus: next } : x))
      );
    } catch (e: any) {
      alert(e?.message || "Failed to update status");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTargetId || deleting) return;
    setDeleting(true);
    try {
      await deleteStudent(deleteTargetId);
      setStudents((prev) => prev.filter((s) => s.id !== deleteTargetId));
      if (selectedId === deleteTargetId) setSelectedId(null);
      setDeleteTargetId(null);
    } catch {
      // keep the dialog open; user can retry
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>AYM Yoga School — Admin</p>
          <h2 className={styles.title}>Students</h2>
          <p className={styles.subtitle}>
            {loading
              ? "Loading…"
              : loadError
                ? loadError
                : `${students.length} enrolled student${students.length !== 1 ? "s" : ""}`}
          </p>
        </div>

        <div className={styles.searchBox}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search by name, email, mobile or course"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Desktop table */}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Student</th>
              <th>Mobile</th>
              <th>Email</th>
              <th>Course(s)</th>
              <th>Enrolled On</th>
              <th>Status</th>
              <th className={styles.actionsHead}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((s) => {
              const primary = s.enrollments[0];
              const extraCount = s.enrollments.length - 1;
              const allCompleted = s.enrollments.every((e) => e.status === "completed");

              return (
                <tr key={s.id}>
                  <td className={styles.studentCell}>
                    <span className={styles.avatar}>{initials(s.name)}</span>
                    <span>{s.name}</span>
                  </td>
                  <td className={styles.mutedCell}>{s.mobile}</td>
                  <td className={styles.mutedCell}>{s.email}</td>
                  <td>
                    {primary?.courseName ?? "—"}
                    {extraCount > 0 && (
                      <span className={styles.extraBadge}>+{extraCount} more</span>
                    )}
                  </td>
                  <td className={styles.mutedCell}>{primary?.enrolledOn ?? "—"}</td>
                  <td>
                    <span
                      className={`${styles.statusBadge} ${
                        allCompleted ? styles.statusCompleted : styles.statusProgress
                      }`}
                    >
                      {allCompleted ? "Completed" : "In Progress"}
                      {s.accountStatus === "disabled" && (
                        <span className={styles.statusBadge} style={{ marginLeft: 6, background: "#fee2e2", color: "#b91c1c" }}>
                          Disabled
                        </span>
                      )}
                    </span>
                  </td>
                  <td className={styles.actionsCell}>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => setSelectedId(s.id)}
                      aria-label={`View ${s.name}`}
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => toggleStatus(s)}
                      aria-label={s.accountStatus === "disabled" ? `Enable ${s.name}` : `Disable ${s.name}`}
                      title={s.accountStatus === "disabled" ? "Enable account" : "Disable account"}
                    >
                      {s.accountStatus === "disabled" ? <UserCheck size={16} /> : <UserX size={16} />}
                    </button>
                    <button
                      type="button"
                      className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                      onClick={() => setDeleteTargetId(s.id)}
                      aria-label={`Delete ${s.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
            {filteredStudents.length === 0 && (
              <tr>
                <td colSpan={7} className={styles.emptyCell}>
                  No students found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className={styles.mobileList}>
        {filteredStudents.map((s) => {
          const primary = s.enrollments[0];
          const extraCount = s.enrollments.length - 1;
          const allCompleted = s.enrollments.every((e) => e.status === "completed");

          return (
            <div key={s.id} className={styles.mobileCard}>
              <div className={styles.mobileCardTop}>
                <div className={styles.mobileStudentInfo}>
                  <span className={styles.avatar}>{initials(s.name)}</span>
                  <div>
                    <div className={styles.mobileName}>{s.name}</div>
                    <span
                      className={`${styles.statusBadge} ${
                        allCompleted ? styles.statusCompleted : styles.statusProgress
                      }`}
                    >
                      {allCompleted ? "Completed" : "In Progress"}
                    </span>
                  </div>
                </div>
                <div className={styles.mobileActions}>
                  <button
                    type="button"
                    className={styles.iconBtn}
                    onClick={() => setSelectedId(s.id)}
                    aria-label={`View ${s.name}`}
                  >
                    <Eye size={16} />
                  </button>
                  <button
                    type="button"
                    className={styles.iconBtn}
                    onClick={() => toggleStatus(s)}
                    aria-label={s.accountStatus === "disabled" ? `Enable ${s.name}` : `Disable ${s.name}`}
                  >
                    {s.accountStatus === "disabled" ? <UserCheck size={16} /> : <UserX size={16} />}
                  </button>
                  <button
                    type="button"
                    className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                    onClick={() => setDeleteTargetId(s.id)}
                    aria-label={`Delete ${s.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className={styles.mobileRow}>
                <Phone size={13} /> {s.mobile}
              </div>
              <div className={styles.mobileRow}>
                <Mail size={13} /> {s.email}
              </div>
              <div className={styles.mobileRow}>
                {primary?.courseName ?? "—"}
                {extraCount > 0 && (
                  <span className={styles.extraBadge}>+{extraCount} more</span>
                )}
              </div>
            </div>
          );
        })}
        {filteredStudents.length === 0 && (
          <p className={styles.emptyCell}>No students found.</p>
        )}
      </div>

      {selectedStudent && (
        <StudentDetailsModal
          student={selectedStudent}
          onClose={() => setSelectedId(null)}
          onUploadCertificate={handleUploadCertificate}
        />
      )}

      {deleteTarget && (
        <div className={styles.confirmOverlay} onClick={() => setDeleteTargetId(null)}>
          <div className={styles.confirmBox} onClick={(e) => e.stopPropagation()}>
            <h4 className={styles.confirmTitle}>Delete student?</h4>
            <p className={styles.confirmText}>
              This will remove <strong>{deleteTarget.name}</strong> and all their enrollment
              records. This action cannot be undone.
            </p>
            <div className={styles.confirmActions}>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={() => setDeleteTargetId(null)}
              >
                Cancel
              </button>
              <button type="button" className={styles.deleteConfirmBtn} onClick={confirmDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}