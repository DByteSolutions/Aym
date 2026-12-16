"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Circle, Download } from "lucide-react";
import type { CourseEnrollment } from "@/app/data/studentsData";
import type { Course } from "@/app/types/CourseBuilder";
import { getAdminCourseJSON } from "@/app/lib/adminApi";
import { toBuilderCourse } from "@/app/lib/courseBuilderMap";
import type { StudentDetailSubmission } from "@/app/lib/adminApi";
import Tabs from "@/app/components/ui/Tabs";
import StatusBadge, { getSubmissionStatusVariant, formatStatusLabel } from "@/app/components/ui/StatusBadge";
import { deriveLessonProgress, deriveAttendance, deriveActivity } from "./deriveProgress";
import tableStyles from "@/app/components/ui/DataTable.module.css";
import panelStyles from "@/app/components/admin/course-detail/TabPanel.module.css";

interface Props {
  studentId?: string;
  enrollment: CourseEnrollment;
  submissions?: StudentDetailSubmission[];
}

const SUB_TABS = [
  { id: "overview", label: "Course Overview" },
  { id: "lessons", label: "Lesson Progress" },
  { id: "assignments", label: "Assignment Progress" },
  { id: "attendance", label: "Attendance" },
  { id: "certificate", label: "Certificate" },
  { id: "activity", label: "Activity" },
];

export default function CourseProgressPanel({ enrollment, submissions = [] }: Props) {
  const [subTab, setSubTab] = useState("overview");
  const [course, setCourse] = useState<Course | null>(null);

  useEffect(() => {
    let cancelled = false;
    getAdminCourseJSON(enrollment.courseId)
      .then((api) => {
        if (!cancelled && api) setCourse(toBuilderCourse(api));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [enrollment.courseId]);

  if (!course) {
    return (
      <div className={panelStyles.card}>
        <p className={panelStyles.emptyState}>Loading course…</p>
      </div>
    );
  }

  const lessonProgress = deriveLessonProgress(course, enrollment);
  const attendance = deriveAttendance(course, enrollment);
  const courseSubmissions = (submissions as any[]).filter(
    (s) => s.courseId === enrollment.courseId
  );
  const activity = deriveActivity(enrollment, courseSubmissions as any);
  const certificate = enrollment.certificateFileName
    ? {
        certificateNumber: enrollment.certificateFileName,
        issuedOn: enrollment.purchaseDate ?? enrollment.enrolledOn,
        fileName: enrollment.certificateFileName,
        fileUrl: enrollment.certificateUrl ?? "#",
      }
    : null;

  return (
    <div className={panelStyles.card}>
      <h4 className={panelStyles.cardTitle}>{enrollment.courseName} — Progress Detail</h4>
      <Tabs tabs={SUB_TABS} activeTab={subTab} onChange={setSubTab} />

      <div style={{ marginTop: 16 }}>
        {subTab === "overview" && (
          <div className={panelStyles.statGrid}>
            <div className={panelStyles.statBox}>
              <div className={panelStyles.statValue}>{enrollment.progress}%</div>
              <div className={panelStyles.statLabel}>Course Progress</div>
            </div>
            <div className={panelStyles.statBox}>
              <div className={panelStyles.statValue}>{enrollment.completedLessons ?? 0}/{enrollment.totalLessons ?? 0}</div>
              <div className={panelStyles.statLabel}>Lessons Completed</div>
            </div>
            <div className={panelStyles.statBox}>
              <div className={panelStyles.statValue}>{enrollment.assignmentsSubmitted ?? 0}</div>
              <div className={panelStyles.statLabel}>Assignments Submitted</div>
            </div>
            <div className={panelStyles.statBox}>
              <div className={panelStyles.statValue}>{enrollment.assignmentsPending ?? 0}</div>
              <div className={panelStyles.statLabel}>Assignments Pending</div>
            </div>
            <div className={panelStyles.statBox}>
              <div className={panelStyles.statValue}>{enrollment.amountPaid ? `₹${enrollment.amountPaid.toLocaleString("en-IN")}` : "Free"}</div>
              <div className={panelStyles.statLabel}>Amount Paid</div>
            </div>
          </div>
        )}

        {subTab === "lessons" && (
          <div className={tableStyles.tableWrap}>
            <table className={tableStyles.table}>
              <thead>
                <tr>
                  <th>Module</th>
                  <th>Lesson</th>
                  <th>Status</th>
                  <th>Completion Date</th>
                  <th>Last Accessed</th>
                </tr>
              </thead>
              <tbody>
                {lessonProgress.map((lp) => (
                  <tr key={lp.lessonId}>
                    <td style={{ color: "#888" }}>{lp.moduleTitle}</td>
                    <td style={{ fontWeight: 600 }}>{lp.lessonTitle}</td>
                    <td>
                      {lp.completed ? (
                        <span style={{ display: "flex", alignItems: "center", gap: 6, color: "#2f9e44" }}>
                          <CheckCircle2 size={14} /> Completed
                        </span>
                      ) : (
                        <span style={{ display: "flex", alignItems: "center", gap: 6, color: "#888" }}>
                          <Circle size={14} /> Pending
                        </span>
                      )}
                    </td>
                    <td style={{ color: "#888" }}>{lp.completionDate ?? "—"}</td>
                    <td style={{ color: "#888" }}>{lp.lastAccessed ?? "—"}</td>
                  </tr>
                ))}
                {lessonProgress.length === 0 && (
                  <tr><td colSpan={5} className={tableStyles.emptyCell}>No lessons in this course yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {subTab === "assignments" && (
          <div className={tableStyles.tableWrap}>
            <table className={tableStyles.table}>
              <thead>
                <tr>
                  <th>Attempt</th>
                  <th>Submitted</th>
                  <th>Score</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {courseSubmissions.map((s) => (
                  <tr key={s.id}>
                    <td>#{s.attemptNumber}</td>
                    <td style={{ color: "#888" }}>{s.submittedAt ?? "Not submitted"}</td>
                    <td style={{ color: "#888" }}>{s.score ?? "—"}</td>
                    <td>
                      <StatusBadge label={formatStatusLabel(s.reviewStatus || "submitted")} variant={getSubmissionStatusVariant(s.reviewStatus || "submitted")} />
                    </td>
                  </tr>
                ))}
                {courseSubmissions.length === 0 && (
                  <tr><td colSpan={4} className={tableStyles.emptyCell}>No assignment activity yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {subTab === "attendance" && (
          <div className={tableStyles.tableWrap}>
            <table className={tableStyles.table}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Session</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((a) => (
                  <tr key={a.id}>
                    <td style={{ color: "#888" }}>{a.date}</td>
                    <td style={{ fontWeight: 600 }}>{a.sessionTitle}</td>
                    <td>
                      <StatusBadge
                        label={formatStatusLabel(a.status)}
                        variant={a.status === "present" ? "success" : a.status === "late" ? "warning" : "danger"}
                      />
                    </td>
                  </tr>
                ))}
                {attendance.length === 0 && (
                  <tr><td colSpan={3} className={tableStyles.emptyCell}>No attendance recorded yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {subTab === "certificate" && (
          <div>
            {certificate ? (
              <div className={panelStyles.statBox} style={{ maxWidth: 360 }}>
                <div className={panelStyles.statValue} style={{ fontSize: 15 }}>{certificate.certificateNumber}</div>
                <div className={panelStyles.statLabel}>Issued on {certificate.issuedOn}</div>
                <a href={certificate.fileUrl} style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 10, fontSize: 12.5, fontWeight: 700, color: "#ff7a00" }}>
                  <Download size={14} /> {certificate.fileName}
                </a>
              </div>
            ) : (
              <p className={panelStyles.emptyState}>No certificate issued yet — available once the course is completed.</p>
            )}
          </div>
        )}

        {subTab === "activity" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {activity.map((a) => (
              <div key={a.id} style={{ display: "flex", gap: 10, fontSize: 12.5, color: "#444", borderBottom: "1px solid #f0ece5", paddingBottom: 8 }}>
                <span style={{ color: "#888", flexShrink: 0, minWidth: 90 }}>{a.date}</span>
                <span>{a.message}</span>
              </div>
            ))}
            {activity.length === 0 && <p className={panelStyles.emptyState}>No activity recorded yet.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
