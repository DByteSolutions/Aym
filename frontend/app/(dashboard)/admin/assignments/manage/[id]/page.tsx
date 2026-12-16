"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Eye } from "lucide-react";
import {
  getAdminAssignment,
  getAdminSubmissions,
  getAssignmentAnalytics,
  type AdminAssignment,
  type AdminSubmission,
} from "@/app/lib/adminApi";
import StatusBadge, { getSubmissionStatusVariant, formatStatusLabel } from "@/app/components/ui/StatusBadge";
import ProgressBar from "@/app/components/ui/ProgressBar";
import tableStyles from "@/app/components/ui/DataTable.module.css";
import panelStyles from "@/app/components/admin/course-detail/TabPanel.module.css";
import pageStyles from "@/app/components/admin/course-builder/CourseBuilderPage.module.css";

export default function AssignmentAnalyticsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [assignment, setAssignment] = useState<AdminAssignment | null>(null);
  const [subs, setSubs] = useState<AdminSubmission[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getAdminAssignment(params.id),
      getAdminSubmissions({ assignmentId: params.id }),
      getAssignmentAnalytics(params.id).catch(() => null),
    ])
      .then(([a, s, an]) => {
        if (cancelled) return;
        setAssignment(a ?? null);
        setSubs(s);
        setAnalytics(an);
      })
      .catch(() => {})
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
        <p>Loading…</p>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className={pageStyles.page}>
        <p>Assignment not found.</p>
      </div>
    );
  }

  const assignmentSubmissions = subs;

  const totalAssigned = analytics?.totalAssigned ?? assignmentSubmissions.length;
  const totalSubmitted = analytics?.totalSubmitted ?? assignmentSubmissions.length;
  const pending = analytics?.pending ?? 0;
  const underReview = analytics?.underReview ?? 0;
  const approved = analytics?.approved ?? 0;
  const revisionRequired = analytics?.revisionRequired ?? 0;
  const averageScore = analytics?.averageScore ?? 0;
  const passRate = analytics?.passRate ?? 0;

  return (
    <div className={pageStyles.page}>
      <div className={pageStyles.header}>
        <button type="button" className={pageStyles.backBtn} onClick={() => router.back()} aria-label="Back">
          <ArrowLeft size={16} />
        </button>
        <div>
          <p className={pageStyles.eyebrow}>{assignment.courseTitle} · {assignment.moduleTitle || ""}</p>
          <h1 className={pageStyles.title}>{assignment.title}</h1>
        </div>
      </div>

      <div className={panelStyles.panel}>
        <div className={panelStyles.card}>
          <h4 className={panelStyles.cardTitle}>Assignment Analytics</h4>
          <div className={panelStyles.statGrid}>
            <div className={panelStyles.statBox}><div className={panelStyles.statValue}>{totalAssigned}</div><div className={panelStyles.statLabel}>Total Assigned</div></div>
            <div className={panelStyles.statBox}><div className={panelStyles.statValue}>{totalSubmitted}</div><div className={panelStyles.statLabel}>Total Submitted</div></div>
            <div className={panelStyles.statBox}><div className={panelStyles.statValue}>{pending}</div><div className={panelStyles.statLabel}>Pending Submission</div></div>
            <div className={panelStyles.statBox}><div className={panelStyles.statValue}>{underReview}</div><div className={panelStyles.statLabel}>Under Review</div></div>
            <div className={panelStyles.statBox}><div className={panelStyles.statValue}>{approved}</div><div className={panelStyles.statLabel}>Approved</div></div>
            <div className={panelStyles.statBox}><div className={panelStyles.statValue}>{revisionRequired}</div><div className={panelStyles.statLabel}>Revision Required</div></div>
            <div className={panelStyles.statBox}><div className={panelStyles.statValue}>{averageScore}/{assignment.maxScore}</div><div className={panelStyles.statLabel}>Average Score</div></div>
            <div className={panelStyles.statBox}>
              <ProgressBar value={passRate} />
              <div className={panelStyles.statLabel} style={{ marginTop: 6 }}>{passRate}% Pass Rate</div>
            </div>
          </div>
        </div>

        <div className={panelStyles.card}>
          <h4 className={panelStyles.cardTitle}>Submissions</h4>
          <div className={tableStyles.tableWrap}>
            <table className={tableStyles.table}>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Attempt</th>
                  <th>Submitted</th>
                  <th>Score</th>
                  <th>Status</th>
                  <th className={tableStyles.actionsHead}>Action</th>
                </tr>
              </thead>
              <tbody>
                {assignmentSubmissions.map((s) => {
                  return (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 600 }}>{s.studentName || "—"}</td>
                      <td style={{ color: "#888" }}>#{s.attemptNumber ?? 1}</td>
                      <td style={{ color: "#888" }}>{s.submittedAt ? new Date(s.submittedAt).toLocaleDateString("en-IN") : "—"}</td>
                      <td style={{ color: "#888" }}>{s.score ?? "—"}</td>
                      <td>
                        <StatusBadge label={formatStatusLabel(s.reviewStatus || "submitted")} variant={getSubmissionStatusVariant(s.reviewStatus || "submitted")} />
                      </td>
                      <td className={tableStyles.actionsCell}>
                        <Link href={`/admin/assignments/manage/${assignment.id}/submission/${s.id}`} className={tableStyles.iconBtn} aria-label="View submission">
                          <Eye size={15} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {assignmentSubmissions.length === 0 && (
                  <tr><td colSpan={6} className={tableStyles.emptyCell}>No submissions yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
