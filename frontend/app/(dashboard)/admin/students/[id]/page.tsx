"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getStudentDetail, type StudentDetail } from "@/app/lib/adminApi";
import type { Student, CourseEnrollment } from "@/app/data/studentsData";
import StudentProfileHeader from "@/app/components/admin/student-detail/StudentProfileHeader";
import PurchasedCoursesList from "@/app/components/admin/student-detail/PurchasedCoursesList";
import CourseProgressPanel from "@/app/components/admin/student-detail/CourseProgressPanel";
import AssignmentHistoryTable from "@/app/components/admin/student-detail/AssignmentHistoryTable";
import panelStyles from "@/app/components/admin/course-detail/TabPanel.module.css";
import pageStyles from "@/app/components/admin/course-builder/CourseBuilderPage.module.css";

const fmtDate = (d?: string) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

export default function StudentDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [detail, setDetail] = useState<StudentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getStudentDetail(params.id)
      .then((d) => {
        if (cancelled) return;
        setDetail(d);
        setSelectedEnrollmentId(d.enrollments[0]?.id ?? null);
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  if (loading) {
    return (
      <div className={pageStyles.page}>
        <p>Loading student…</p>
      </div>
    );
  }

  if (notFound || !detail) {
    return (
      <div className={pageStyles.page}>
        <p>Student not found.</p>
      </div>
    );
  }

  const student: Student = {
    id: detail.student.id,
    name: detail.student.name,
    email: detail.student.email,
    mobile: detail.student.mobile || "—",
    joinedOn: fmtDate(detail.student.joinedOn),
    accountStatus:
      detail.student.accountStatus === "disabled" ? "inactive" : "active",
    enrollments: detail.enrollments.map(
      (e): CourseEnrollment => ({
        id: e.id,
        courseId: e.courseId,
        courseName: e.courseName,
        courseThumbnail: e.courseThumbnail,
        enrolledOn: fmtDate(e.enrolledOn),
        purchaseDate: fmtDate(e.purchaseDate || e.enrolledOn),
        amountPaid: e.amountPaid || 0,
        progress: e.progress,
        status: e.status === "completed" ? "completed" : "in-progress",
        certificateFileName: e.certificateFileName ?? null,
        certificateUrl: e.certificateUrl ?? null,
        completedLessons: e.completedLessons,
        totalLessons: e.totalLessons,
        assignmentsSubmitted: e.assignmentsSubmitted,
        assignmentsPending: e.assignmentsPending,
        lessonProgress: e.lessonProgress as any,
      })
    ),
  };

  const selectedEnrollment =
    student.enrollments.find((e) => e.id === selectedEnrollmentId) ?? null;

  return (
    <div className={pageStyles.page}>
      <div className={pageStyles.header}>
        <button type="button" className={pageStyles.backBtn} onClick={() => router.back()} aria-label="Back">
          <ArrowLeft size={16} />
        </button>
        <div>
          <p className={pageStyles.eyebrow}>Student Management</p>
          <h1 className={pageStyles.title}>Student Profile</h1>
        </div>
      </div>

      <StudentProfileHeader student={student} />

      <div className={panelStyles.card}>
        <h4 className={panelStyles.cardTitle}>Purchased / Enrolled Courses</h4>
        {student.enrollments.length > 0 ? (
          <PurchasedCoursesList
            enrollments={student.enrollments}
            selectedId={selectedEnrollmentId}
            onSelect={setSelectedEnrollmentId}
          />
        ) : (
          <p className={panelStyles.emptyState}>No courses purchased yet.</p>
        )}
      </div>

      {selectedEnrollment && (
        <CourseProgressPanel studentId={student.id} enrollment={selectedEnrollment} submissions={detail.submissions as any} />
      )}

      <div className={panelStyles.card}>
        <h4 className={panelStyles.cardTitle}>Assignment History</h4>
        <AssignmentHistoryTable submissions={detail.submissions as any} />
      </div>
    </div>
  );
}
