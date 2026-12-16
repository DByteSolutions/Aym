"use client";

import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import {
  ChevronLeft,
  FileText,
  Calendar,
  Clock3,
  Plus,
  Pencil,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  getAssignmentCourse,
  getCourseAssignments,
  deleteCourseAssignment,
  assignmentsBasePath,
} from "@/app/lib/courseAssignments";
import type { Assignment, AssignmentCourse } from "@/app/types/Assignment";
import styles from "./page.module.css";

export default function AdminCourseAssignmentsPage() {
  const params = useParams();
  const router = useRouter();
  const classId = params.classId as string;

  const [course, setCourse] = useState<AssignmentCourse | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [base, setBase] = useState("/admin");
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const load = async () => {
    setLoading(true);
    const [c, list, b] = await Promise.all([
      getAssignmentCourse(classId),
      getCourseAssignments(classId).catch(() => []),
      assignmentsBasePath(),
    ]);
    setBase(b);
    if (!c) {
      setNotFound(true);
    } else {
      setCourse({ ...c, assignments: list });
      setAssignments(list);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classId]);

  if (loading) {
    return <div className={styles.page}><p className={styles.subtitle}>Loading…</p></div>;
  }

  if (notFound || !course) {
    return (
      <div className={styles.notFound}>
        <p>Course not found.</p>
        <button className={styles.backBtn} onClick={() => router.back()}>
          <ChevronLeft size={18} />
          Go Back
        </button>
      </div>
    );
  }

  const handleDelete = async (assignmentId: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await deleteCourseAssignment(classId, assignmentId);
      setAssignments((prev) => prev.filter((a) => a.id !== assignmentId));
    } catch (e: any) {
      alert(e?.message || "Failed to delete assignment");
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button
          className={styles.backBtn}
          onClick={() => router.push(`${base}/assignments`)}
        >
          <ChevronLeft size={18} />
          Back to Courses
        </button>

        <div className={styles.headerRow}>
          <div className={styles.headerInfo}>
            <h1 className={styles.title}>{course.title}</h1>
            {course.subtitle && (
              <p className={styles.subtitle}>{course.subtitle}</p>
            )}
          </div>
          <Link
            href={`${base}/assignments/${classId}/new`}
            className={styles.addBtn}
          >
            <Plus size={16} />
            Add Assignment
          </Link>
        </div>
      </div>

      {assignments.length === 0 ? (
        <div className={styles.empty}>
          <FileText size={40} />
          <p>No assignments yet for this course.</p>
        </div>
      ) : (
        <div className={styles.assignmentList}>
          {assignments.map((assignment, index) => {
            const totalPoints = assignment.questions.reduce(
              (sum, q) => sum + q.points,
              0,
            );
            const dueLabel = (assignment as any).dueDateLabel || assignment.dueDate;

            return (
              <div key={assignment.id} className={styles.assignmentCard}>
                <div className={styles.cardLeft}>
                  <span className={styles.cardIndex}>{index + 1}</span>
                  <div className={styles.cardInfo}>
                    <h3 className={styles.cardTitle}>{assignment.title}</h3>
                    {assignment.description && (
                      <p className={styles.cardDescription}>
                        {assignment.description}
                      </p>
                    )}
                    <div className={styles.cardMeta}>
                      <span className={styles.metaItem}>
                        <FileText size={13} />
                        {assignment.questions.length} questions
                      </span>
                      <span className={styles.metaItem}>
                        <Clock3 size={13} />
                        {totalPoints} points
                      </span>
                      {dueLabel && (
                        <span className={styles.metaItem}>
                          <Calendar size={13} />
                          Due {dueLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className={styles.cardRight}>
                  <Link
                    href={
                      base === "/instructor"
                        ? `/instructor/assignments/${classId}/edit/${assignment.id}`
                        : `/admin/assignments/${classId}/${assignment.id}/edit`
                    }
                    className={styles.iconBtn}
                    title="Edit"
                  >
                    <Pencil size={16} />
                  </Link>
                  <button
                    className={styles.iconBtnDanger}
                    title="Delete"
                    onClick={() => handleDelete(assignment.id, assignment.title)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
