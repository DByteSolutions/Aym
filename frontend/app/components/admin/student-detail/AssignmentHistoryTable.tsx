"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { Eye, ChevronDown, ChevronUp, FileText } from "lucide-react";
import StatusBadge, { getSubmissionStatusVariant, formatStatusLabel } from "@/app/components/ui/StatusBadge";
import type { StudentDetailSubmission } from "@/app/lib/adminApi";
import tableStyles from "@/app/components/ui/DataTable.module.css";
import panelStyles from "@/app/components/admin/course-detail/TabPanel.module.css";

interface Props {
  submissions: StudentDetailSubmission[];
}

const fmtDate = (d?: string) => (d ? new Date(d).toLocaleDateString("en-IN") : "Not submitted");

export default function AssignmentHistoryTable({ submissions }: Props) {
  const rows = submissions.map((s) => ({
    submission: s,
    previousAttempts: submissions.filter(
      (p) =>
        p.assignmentId === s.assignmentId &&
        (p.attemptNumber ?? 1) < (s.attemptNumber ?? 1)
    ),
  }));

  const firstAnswered = rows.find((r) => r.submission.submissionText || r.submission.submittedFileName);
  const [expandedId, setExpandedId] = useState<string | null>(firstAnswered?.submission.id ?? null);

  if (rows.length === 0) {
    return <p className={panelStyles.emptyState}>No assignment history for this student yet.</p>;
  }

  return (
    <div className={tableStyles.tableWrap}>
      <table className={tableStyles.table}>
        <thead>
          <tr>
            <th></th>
            <th>Assignment</th>
            <th>Course</th>
            <th>Module</th>
            <th>Submitted</th>
            <th>Status</th>
            <th>Score</th>
            <th className={tableStyles.actionsHead}>Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ submission: s, previousAttempts }) => {
            const isOpen = expandedId === s.id;
            const hasAnswer = s.submissionText || s.submittedFileName || (s.answers && s.answers.length > 0);
            return (
              <Fragment key={s.id}>
                <tr>
                  <td style={{ width: 32 }}>
                    {hasAnswer && (
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : s.id)}
                        aria-label={isOpen ? "Collapse answer" : "Show answer"}
                        style={{ background: "none", border: "none", cursor: "pointer", color: "#ff7a00", display: "flex" }}
                      >
                        {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                    )}
                  </td>
                  <td style={{ fontWeight: 600 }}>{s.assignmentTitle || "—"}</td>
                  <td style={{ color: "#888" }}>{s.courseName || "—"}</td>
                  <td style={{ color: "#888" }}>{s.moduleTitle || "—"}</td>
                  <td style={{ color: "#888" }}>{fmtDate(s.submittedAt)}</td>
                  <td>
                    <StatusBadge
                      label={formatStatusLabel(s.reviewStatus || "submitted")}
                      variant={getSubmissionStatusVariant(s.reviewStatus || "submitted")}
                    />
                  </td>
                  <td style={{ color: "#888" }}>{s.score ?? "—"}</td>
                  <td className={tableStyles.actionsCell}>
                    <Link
                      href={`/admin/assignments/manage/${s.assignmentId}/submission/${s.id}`}
                      className={tableStyles.iconBtn}
                      aria-label="Open full review page"
                      title="Open full review page"
                    >
                      <Eye size={15} />
                    </Link>
                  </td>
                </tr>
                {isOpen && (
                  <tr>
                    <td colSpan={8} style={{ background: "#fafaf9", padding: "14px 16px" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        <div>
                          <p style={{ fontSize: 11, fontWeight: 700, color: "#aaa", textTransform: "uppercase", margin: "0 0 4px" }}>
                            Student&apos;s Answer (Attempt #{s.attemptNumber ?? 1})
                          </p>
                          {s.submittedFileName && (
                            <p style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 700, color: "#ff7a00", margin: "0 0 6px" }}>
                              <FileText size={14} /> {s.submittedFileName}
                            </p>
                          )}
                          {s.submissionText ? (
                            <p style={{ fontSize: 13, color: "#444", lineHeight: 1.6, margin: 0, whiteSpace: "pre-wrap" }}>{s.submissionText}</p>
                          ) : s.answers && s.answers.length > 0 ? (
                            <div style={{ fontSize: 13, color: "#444" }}>
                              {s.answers.map((a: any, i: number) => (
                                <p key={i} style={{ margin: "0 0 4px" }}>
                                  {a.questionId}: {a.mcqAnswer !== undefined ? `Option ${a.mcqAnswer + 1}` : a.textAnswer}
                                </p>
                              ))}
                            </div>
                          ) : (
                            !s.submittedFileName && <p style={{ fontSize: 12.5, color: "#888", margin: 0 }}>No answer submitted yet.</p>
                          )}
                        </div>

                        {s.instructorFeedback && (
                          <div>
                            <p style={{ fontSize: 11, fontWeight: 700, color: "#aaa", textTransform: "uppercase", margin: "0 0 4px" }}>Instructor Feedback</p>
                            <p style={{ fontSize: 13, color: "#444", margin: 0 }}>{s.instructorFeedback}</p>
                          </div>
                        )}

                        {s.revisionReason && (
                          <div>
                            <p style={{ fontSize: 11, fontWeight: 700, color: "#aaa", textTransform: "uppercase", margin: "0 0 4px" }}>Resubmission Reason</p>
                            <p style={{ fontSize: 13, color: "#e34848", margin: 0 }}>{s.revisionReason}</p>
                          </div>
                        )}

                        {previousAttempts.length > 0 && (
                          <div>
                            <p style={{ fontSize: 11, fontWeight: 700, color: "#aaa", textTransform: "uppercase", margin: "0 0 4px" }}>Earlier Attempts</p>
                            {previousAttempts.map((prev) => (
                              <p key={prev.id} style={{ fontSize: 12.5, color: "#888", margin: "0 0 4px" }}>
                                Attempt #{prev.attemptNumber ?? 1}: {prev.submissionText || prev.submittedFileName || "No content"} — {formatStatusLabel(prev.reviewStatus || "submitted")}
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
