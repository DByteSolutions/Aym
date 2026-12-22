"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ChevronLeft,
  FileText,
  Calendar,
  CheckCircle2,
  Clock3,
  ChevronRight,
} from "lucide-react";
import {
  getMyAssignments,
  getEnrollments,
  type MyAssignment,
  type Enrollment,
} from "@/app/lib/studentApi";
import styles from "./page.module.css";

export default function AssignmentsCoursePage() {
  const params = useParams();
  const router = useRouter();
  const classId = params.classId as string;
  const [course, setCourse] = useState<{
    title: string;
    subtitle?: string;
    thumbnail: string;
    assignments: MyAssignment[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getMyAssignments(classId), getEnrollments()])
      .then(([assignments, enrollments]) => {
        if (cancelled) return;
        const enr = (enrollments as Enrollment[]).find(
          (e) => e.courseId === classId || e.course?._id === classId || e.course?.id === classId || e.course?.slug === classId,
        );
        const title =
          enr?.course?.title || assignments[0]?.courseTitle || "Assignments";
        const thumbnail = enr?.course?.thumbnail || "";
        setCourse({ title, thumbnail, assignments });
        if (!enr && assignments.length === 0) setNotFound(true);
      })
      .catch(() => !cancelled && setNotFound(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [classId]);

  if (loading) {
    return (
      <div className={styles.notFound}>
        <p>Loading…</p>
      </div>
    );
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

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button
          className={styles.backBtn}
          onClick={() => router.push("/studentdashboard/assignments")}
        >
          <ChevronLeft size={18} />
          Back to Assignments
        </button>

        <div className={styles.headerInfo}>
          <h1 className={styles.title}>{course.title}</h1>
          {course.subtitle && (
            <p className={styles.subtitle}>{course.subtitle}</p>
          )}
        </div>
      </div>

      <div className={styles.assignmentList}>
        {course.assignments.length === 0 && (
          <p>No assignments for this course yet.</p>
        )}
        {course.assignments.map((assignment, index) => {
          const questionCount = (assignment as any).questions?.length ?? 0;
          const totalPoints = questionCount
            ? (assignment as any).questions.reduce(
                (s: number, q: any) => s + (q.points || 0),
                0,
              )
            : assignment.maxScore;
          const isSubmitted = !!assignment.mySubmission;

          return (
            <Link
              key={assignment.id}
              href={`/studentdashboard/assignments/${classId}/${assignment.id}`}
              className={styles.assignmentCard}
            >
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
                    {questionCount > 0 && (
                      <span className={styles.metaItem}>
                        <FileText size={13} />
                        {questionCount} questions
                      </span>
                    )}
                    <span className={styles.metaItem}>
                      <Clock3 size={13} />
                      {totalPoints} points
                    </span>
                    {assignment.dueDate && (
                      <span className={styles.metaItem}>
                        <Calendar size={13} />
                        Due {new Date(assignment.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className={styles.cardRight}>
                {isSubmitted ? (
                  <span className={styles.statusSubmitted}>
                    <CheckCircle2 size={14} />
                    {assignment.mySubmission!.reviewStatus === "completed"
                      ? "Completed"
                      : "Submitted"}
                  </span>
                ) : (
                  <span className={styles.statusPending}>Pending</span>
                )}
                <ChevronRight size={18} className={styles.chevron} />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
