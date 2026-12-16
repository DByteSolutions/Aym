"use client";

import { useEffect, useMemo, useState } from "react";
import { Eye, Trash2, Search, Mail, Phone, Plus } from "lucide-react";
import type { Instructor } from "@/app/data/instructorsData";
import {
  deleteInstructor,
  getInstructors,
  type InstructorCredentials,
} from "@/app/lib/adminApi";
import InstructorDetailsModal from "./InstructorDetailsModal";
import AddInstructorModal from "./AddInstructorModal";
import CredentialsModal from "./CredentialsModal";
import styles from "./InstructorsList.module.css";

export default function InstructorsList() {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [createdInfo, setCreatedInfo] = useState<{
    name: string;
    credentials: InstructorCredentials;
  } | null>(null);

  useEffect(() => {
    let active = true;
    getInstructors()
      .then((list) => {
        if (active) setInstructors(list);
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof Error ? err.message : "Could not load instructors");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredInstructors = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return instructors;
    return instructors.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.email.toLowerCase().includes(q) ||
        i.mobile.toLowerCase().includes(q) ||
        i.specializations.some((s) => s.toLowerCase().includes(q)) ||
        (i.courses ?? []).some((c) => c.title.toLowerCase().includes(q))
    );
  }, [instructors, search]);

  const selectedInstructor = instructors.find((i) => i.id === selectedId) ?? null;
  const deleteTarget = instructors.find((i) => i.id === deleteTargetId) ?? null;

  const emptyMessage = loading
    ? "Loading instructors…"
    : loadError
    ? loadError
    : "No instructors found.";

  const handleCreated = (newInstructor: Instructor, credentials: InstructorCredentials) => {
    setInstructors((prev) => [newInstructor, ...prev]);
    setShowAddModal(false);
    setSearch("");
    setCreatedInfo({ name: newInstructor.name, credentials });
  };

  const confirmDelete = async () => {
    if (!deleteTargetId) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteInstructor(deleteTargetId);
      setInstructors((prev) => prev.filter((i) => i.id !== deleteTargetId));
      if (selectedId === deleteTargetId) setSelectedId(null);
      setDeleteTargetId(null);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Could not delete instructor");
    } finally {
      setDeleting(false);
    }
  };

  const closeDeleteModal = () => {
    setDeleteTargetId(null);
    setDeleteError(null);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>AYM Yoga School — Admin</p>
          <h2 className={styles.title}>Instructors</h2>
          <p className={styles.subtitle}>
            {instructors.length} instructor{instructors.length !== 1 ? "s" : ""} on the platform
          </p>
        </div>

        <div className={styles.headerActions}>
          <div className={styles.searchBox}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder="Search by name, email, mobile, course or specialization"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="button" className={styles.addBtn} onClick={() => setShowAddModal(true)}>
            <Plus size={16} />
            <span className={styles.addBtnLabel}>Add Instructor</span>
          </button>
        </div>
      </div>

      {/* Desktop table */}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Instructor</th>
              <th>Type</th>
              <th>Specialization</th>
              <th>Mobile</th>
              <th>Email</th>
              <th>Courses</th>
              <th className={styles.actionsHead}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredInstructors.map((i) => {
              const courses = i.courses ?? [];
              return (
                <tr key={i.id}>
                  <td className={styles.instructorCell}>
                    <span className={styles.avatar}>{initials(i.name)}</span>
                    <span>{i.name}</span>
                  </td>
                  <td>
                    <span
                      className={`${styles.typeBadge} ${
                        i.type === "full-time" ? styles.typeFullTime : styles.typeGuest
                      }`}
                    >
                      {i.type === "full-time" ? "Full-time" : "Guest"}
                    </span>
                  </td>
                  <td>
                    <div className={styles.specTags}>
                      {i.specializations.slice(0, 2).map((s) => (
                        <span key={s} className={styles.specTag}>{s}</span>
                      ))}
                      {i.specializations.length > 2 && (
                        <span className={styles.specTag}>+{i.specializations.length - 2}</span>
                      )}
                    </div>
                  </td>
                  <td className={styles.mutedCell}>{i.mobile}</td>
                  <td className={styles.mutedCell}>{i.email}</td>
                  <td>
                    <div className={styles.specTags}>
                      {courses.slice(0, 1).map((c) => (
                        <span key={c.id} className={styles.specTag}>{c.title}</span>
                      ))}
                      {courses.length > 1 && (
                        <span className={styles.specTag}>+{courses.length - 1}</span>
                      )}
                      {courses.length === 0 && <span className={styles.mutedCell}>—</span>}
                    </div>
                  </td>
                  <td className={styles.actionsCell}>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={() => setSelectedId(i.id)}
                      aria-label={`View ${i.name}`}
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      type="button"
                      className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                      onClick={() => setDeleteTargetId(i.id)}
                      aria-label={`Delete ${i.name}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
            {filteredInstructors.length === 0 && (
              <tr>
                <td colSpan={7} className={styles.emptyCell}>
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className={styles.mobileList}>
        {filteredInstructors.map((i) => (
          <div key={i.id} className={styles.mobileCard}>
            <div className={styles.mobileCardTop}>
              <div className={styles.mobileInstructorInfo}>
                <span className={styles.avatar}>{initials(i.name)}</span>
                <div>
                  <div className={styles.mobileName}>{i.name}</div>
                  <span
                    className={`${styles.typeBadge} ${
                      i.type === "full-time" ? styles.typeFullTime : styles.typeGuest
                    }`}
                  >
                    {i.type === "full-time" ? "Full-time" : "Guest"}
                  </span>
                </div>
              </div>
              <div className={styles.mobileActions}>
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={() => setSelectedId(i.id)}
                  aria-label={`View ${i.name}`}
                >
                  <Eye size={16} />
                </button>
                <button
                  type="button"
                  className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                  onClick={() => setDeleteTargetId(i.id)}
                  aria-label={`Delete ${i.name}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            <div className={styles.specTags}>
              {i.specializations.map((s) => (
                <span key={s} className={styles.specTag}>{s}</span>
              ))}
            </div>

            <div className={styles.mobileRow}>
              <Phone size={13} /> {i.mobile}
            </div>
            <div className={styles.mobileRow}>
              <Mail size={13} /> {i.email}
            </div>
            {(i.courses ?? []).length > 0 && (
              <div className={styles.specTags}>
                {(i.courses ?? []).map((c) => (
                  <span key={c.id} className={styles.specTag}>{c.title}</span>
                ))}
              </div>
            )}
          </div>
        ))}
        {filteredInstructors.length === 0 && <p className={styles.emptyCell}>{emptyMessage}</p>}
      </div>

      {selectedInstructor && (
        <InstructorDetailsModal
          instructor={selectedInstructor}
          onClose={() => setSelectedId(null)}
        />
      )}

      {showAddModal && (
        <AddInstructorModal onClose={() => setShowAddModal(false)} onCreated={handleCreated} />
      )}

      {createdInfo && (
        <CredentialsModal
          instructorName={createdInfo.name}
          credentials={createdInfo.credentials}
          onClose={() => setCreatedInfo(null)}
        />
      )}

      {deleteTarget && (
        <div className={styles.confirmOverlay} onClick={closeDeleteModal}>
          <div className={styles.confirmBox} onClick={(e) => e.stopPropagation()}>
            <h4 className={styles.confirmTitle}>Delete instructor?</h4>
            <p className={styles.confirmText}>
              This will remove <strong>{deleteTarget.name}</strong> and their login access.
              This action cannot be undone.
            </p>
            {deleteError && <p className={styles.confirmText}>{deleteError}</p>}
            <div className={styles.confirmActions}>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={closeDeleteModal}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className={styles.deleteConfirmBtn}
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting…" : "Delete"}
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