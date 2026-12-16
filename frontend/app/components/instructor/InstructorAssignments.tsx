"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  getInstructorCourses,
  getInstructorAssignments,
  deleteInstructorAssignment,
} from "@/app/lib/instructorApi";
import styles from "./InstructorAssignments.module.css";

interface CourseAssignments {
  id: string;
  title: string;
  assignments: any[];
}

export default function InstructorAssignments() {
  const [courses, setCourses] = useState<CourseAssignments[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const courseList: any[] = await getInstructorCourses();
      const withAssignments = await Promise.all(
        (courseList || []).map(async (c: any) => {
          const id = c.id || c._id;
          const assignments = await getInstructorAssignments({ courseId: id }).catch(() => []);
          return {
            id,
            title: c.title || c.courseName || "",
            assignments: assignments || [],
          };
        })
      );
      setCourses(withAssignments);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (assignmentId: string) => {
    if (!confirm("Delete this assignment?")) return;
    try {
      await deleteInstructorAssignment(assignmentId);
      await load();
    } catch (e: any) {
      alert(e?.message || "Failed to delete assignment");
    }
  };

  if (loading) {
    return <div className={styles.page}><p className={styles.subtitle}>Loading…</p></div>;
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Assignments</h1>
      <p className={styles.subtitle}>Assignments for your courses. Students enrolled in the course will see them.</p>

      {courses.length === 0 && (
        <p className={styles.empty}>You are not assigned to any courses yet.</p>
      )}

      {courses.map((course) => (
        <div key={course.id} className={styles.courseCard}>
          <div className={styles.courseHead}>
            <h2 className={styles.courseTitle}>{course.title}</h2>
            <Link href={`/instructor/assignments/${course.id}/new`} className={styles.newBtn}>
              <Plus size={14} /> New assignment
            </Link>
          </div>

          {course.assignments.length === 0 && <p className={styles.empty}>No assignments yet for this course.</p>}

          {course.assignments.map((a: any) => (
            <div key={a.id} className={styles.row}>
              <div className={styles.rowMain}>
                <p className={styles.rowTitle}>{a.title}</p>
                <p className={styles.rowMeta}>
                  {(a.questions || []).length} questions
                  {a.dueDate ? ` · Due ${String(a.dueDate).slice(0, 10)}` : ""}
                </p>
              </div>
              <div className={styles.actions}>
                <Link
                  href={`/instructor/assignments/${course.id}/edit/${a.id}`}
                  className={styles.iconBtn}
                  aria-label="Edit assignment"
                >
                  <Pencil size={14} />
                </Link>
                <button
                  type="button"
                  className={`${styles.iconBtn} ${styles.danger}`}
                  onClick={() => handleDelete(a.id)}
                  aria-label="Delete assignment"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
