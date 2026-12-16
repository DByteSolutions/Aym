"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, FileText, CheckCircle2, RotateCcw, Flag } from "lucide-react";
import {
  getAdminAssignment,
  getAdminSubmission,
  getAdminSubmissions,
  reviewAdminSubmission,
  type AdminAssignment,
  type AdminSubmission,
} from "@/app/lib/adminApi";
import StatusBadge, { getSubmissionStatusVariant, formatStatusLabel } from "@/app/components/ui/StatusBadge";
import Button from "@/app/components/ui/Button";
import sectionStyles from "@/app/components/admin/course-builder/sections/Section.module.css";
import panelStyles from "@/app/components/admin/course-detail/TabPanel.module.css";
import pageStyles from "@/app/components/admin/course-builder/CourseBuilderPage.module.css";

export default function SubmissionReviewPage() {
  const params = useParams<{ id: string; submissionId: string }>();
  const router = useRouter();
  const [submission, setSubmission] = useState<AdminSubmission | null>(null);
  const [assignment, setAssignment] = useState<AdminAssignment | null>(null);
  const [allSubs, setAllSubs] = useState<AdminSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showResubmitForm, setShowResubmitForm] = useState(false);
  const [score, setScore] = useState<number>(0);
  const [grade, setGrade] = useState("");
  const [feedback, setFeedback] = useState("");
  const [revisionReason, setRevisionReason] = useState("");

  const load = () => {
    Promise.all([
      getAdminSubmission(params.submissionId),
      getAdminAssignment(params.id),
      getAdminSubmissions({ assignmentId: params.id }),
    ])
      .then(([sub, asg, subs]) => {
        setSubmission(sub ?? null);
        setAssignment(asg ?? null);
        setAllSubs(subs);
        if (sub) {
          setScore(typeof sub.score === "number" ? sub.score : 0);
          setGrade(sub.grade || "");
          setFeedback(sub.instructorFeedback || "");
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.submissionId, params.id]);

  if (loading) {
    return (
      <div className={pageStyles.page}>
        <p>Loading…</p>
      </div>
    );
  }

  if (!submission || !assignment) {
    return (
      <div className={pageStyles.page}>
        <p>Submission not found.</p>
      </div>
    );
  }

  const studentName = submission.studentName || "—";
  const studentEmail = submission.studentEmail || "—";
  const previousAttempts = allSubs.filter(
    (s) =>
      s.assignmentId === submission.assignmentId &&
      s.studentId === submission.studentId &&
      (s.attemptNumber ?? 1) < (submission.attemptNumber ?? 1)
  );

  const review = async (payload: Parameters<typeof reviewAdminSubmission>[1]) => {
    setSaving(true);
    try {
      const updated = await reviewAdminSubmission(submission.id, payload);
      if (updated) setSubmission({ ...submission, ...updated });
      load();
    } catch {
      // surfaced via unchanged state
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = () =>
    review({
      score: score || submission.score || 0,
      grade: grade || submission.grade || "",
      feedback: feedback || submission.instructorFeedback || "",
      reviewStatus: "approved",
    });

  const handleMarkCompleted = () => review({ reviewStatus: "completed" });

  const handleSubmitResubmission = () => {
    review({
      feedback,
      revisionReason,
      reviewStatus: "revision-required",
    }).then(() => setShowResubmitForm(false));
  };

  return (
    <div className={pageStyles.page}>
      <div className={pageStyles.header}>
        <button type="button" className={pageStyles.backBtn} onClick={() => router.back()} aria-label="Back">
          <ArrowLeft size={16} />
        </button>
        <div>
          <p className={pageStyles.eyebrow}>Submission Review</p>
          <h1 className={pageStyles.title}>{assignment.title}</h1>
        </div>
      </div>

      <div className={panelStyles.panel}>
        <div className={panelStyles.card}>
          <h4 className={panelStyles.cardTitle}>Student Information</h4>
          <div className={panelStyles.statGrid}>
            <div className={panelStyles.statBox}><div className={panelStyles.statValue} style={{ fontSize: 14 }}>{studentName}</div><div className={panelStyles.statLabel}>Name</div></div>
            <div className={panelStyles.statBox}><div className={panelStyles.statValue} style={{ fontSize: 14 }}>{studentEmail}</div><div className={panelStyles.statLabel}>Email</div></div>
          </div>
        </div>

        <div className={panelStyles.card}>
          <h4 className={panelStyles.cardTitle}>Course & Assignment Information</h4>
          <div className={panelStyles.statGrid}>
            <div className={panelStyles.statBox}><div className={panelStyles.statValue} style={{ fontSize: 14 }}>{submission.courseTitle || assignment.courseTitle || "—"}</div><div className={panelStyles.statLabel}>Course</div></div>
            <div className={panelStyles.statBox}><div className={panelStyles.statValue} style={{ fontSize: 14 }}>{assignment.moduleTitle || "—"}</div><div className={panelStyles.statLabel}>Module</div></div>
            <div className={panelStyles.statBox}><div className={panelStyles.statValue} style={{ fontSize: 14 }}>{submission.createdAt ? new Date(submission.createdAt).toLocaleDateString("en-IN") : "—"}</div><div className={panelStyles.statLabel}>Assigned Date</div></div>
            <div className={panelStyles.statBox}><div className={panelStyles.statValue} style={{ fontSize: 14 }}>{assignment.dueDate ? new Date(assignment.dueDate).toLocaleDateString("en-IN") : "—"}</div><div className={panelStyles.statLabel}>Due Date</div></div>
          </div>
          <p className={panelStyles.description} style={{ marginTop: 12 }}><strong>Instructions:</strong> {assignment.instructions}</p>
        </div>

        <div className={panelStyles.card}>
          <h4 className={panelStyles.cardTitle}>Submission</h4>
          <div className={panelStyles.statGrid}>
            <div className={panelStyles.statBox}><div className={panelStyles.statValue} style={{ fontSize: 14 }}>{submission.submittedAt ?? "Not submitted"}</div><div className={panelStyles.statLabel}>Submission Date</div></div>
            <div className={panelStyles.statBox}><div className={panelStyles.statValue} style={{ fontSize: 14 }}>#{submission.attemptNumber ?? 1}</div><div className={panelStyles.statLabel}>Attempt Number</div></div>
          </div>
          {submission.fileName && (
            <p style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 700, color: "#ff7a00", marginTop: 12 }}>
              <FileText size={14} /> {submission.fileName}
            </p>
          )}
          {(submission.submissionText || (submission.answers && submission.answers.length)) && (
            <p className={panelStyles.description} style={{ marginTop: 10 }}>{submission.submissionText || JSON.stringify(submission.answers || [])}</p>
          )}
          {previousAttempts.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: "#888", marginBottom: 6 }}>Previous Submission(s)</p>
              {previousAttempts.map((prev) => (
                <p key={prev.id} className={panelStyles.description} style={{ fontSize: 12.5 }}>
                  Attempt #{prev.attemptNumber} — {prev.fileName || prev.submissionText || "No content"} ({formatStatusLabel(prev.reviewStatus || "submitted")})
                </p>
              ))}
            </div>
          )}
        </div>

        <div className={panelStyles.card}>
          <h4 className={panelStyles.cardTitle}>Evaluation</h4>
          <div style={{ marginBottom: 12 }}>
            <StatusBadge label={formatStatusLabel(submission.reviewStatus || "submitted")} variant={getSubmissionStatusVariant(submission.reviewStatus || "submitted")} />
          </div>

          <div className={sectionStyles.formRow3}>
            <label className={sectionStyles.formLabel}>
              Score (out of {assignment.maxScore})
              <input type="number" className={sectionStyles.formInput} value={score || submission.score || 0} onChange={(e) => setScore(Number(e.target.value))} />
            </label>
            <label className={sectionStyles.formLabel}>
              Grade
              <input className={sectionStyles.formInput} value={grade || submission.grade || ""} onChange={(e) => setGrade(e.target.value)} />
            </label>
          </div>
          <div className={sectionStyles.formRow}>
            <label className={sectionStyles.formLabel}>
              Instructor / Admin Feedback
              <textarea
                className={sectionStyles.formTextarea}
                value={feedback || submission.instructorFeedback || ""}
                onChange={(e) => setFeedback(e.target.value)}
              />
            </label>
          </div>

          {showResubmitForm && (
            <div className={sectionStyles.formRow} style={{ marginTop: 4 }}>
              <label className={sectionStyles.formLabel}>
                Resubmission Reason
                <textarea
                  className={sectionStyles.formTextarea}
                  value={revisionReason}
                  onChange={(e) => setRevisionReason(e.target.value)}
                  placeholder="Explain what needs to change before resubmission"
                />
              </label>
              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                <Button variant="secondary" onClick={() => setShowResubmitForm(false)}>Cancel</Button>
                <Button variant="danger" icon={<RotateCcw size={14} />} onClick={handleSubmitResubmission}>Submit Review</Button>
              </div>
            </div>
          )}

          {!showResubmitForm && (
            <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
              <Button variant="primary" icon={<CheckCircle2 size={14} />} onClick={handleApprove} disabled={saving}>Approve</Button>
              <Button variant="outline" icon={<RotateCcw size={14} />} onClick={() => setShowResubmitForm(true)} disabled={saving}>Request Resubmission</Button>
              <Button variant="secondary" icon={<Flag size={14} />} onClick={handleMarkCompleted} disabled={saving}>Mark Completed</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
