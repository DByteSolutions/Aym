"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ChevronLeft,
  Calendar,
  Award,
  CheckCircle,
  X,
  AlertCircle,
  Send,
} from "lucide-react";
import {
  getMyAssignment,
  submitAssignment,
  type AssignmentDetail,
} from "@/app/lib/studentApi";
import type { QuestionAnswer } from "@/app/types/Assignment";
import styles from "./page.module.css";

export default function AssignmentPage() {
  const params = useParams();
  const router = useRouter();
  const classId = params.classId as string;
  const assignmentId = params.assignmentId as string;

  const [assignment, setAssignment] = useState<AssignmentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // mcqAnswers: questionId -> selected option index
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  // textAnswers: questionId -> written answer
  const [textAnswers, setTextAnswers] = useState<Record<string, string>>({});
  const [justSubmitted, setJustSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getMyAssignment(assignmentId)
      .then((data) => {
        if (cancelled) return;
        if (data) setAssignment(data);
        else setNotFound(true);
      })
      .catch(() => !cancelled && setNotFound(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [assignmentId]);

  if (loading) {
    return (
      <div className={styles.notFound}>
        <p>Loading…</p>
      </div>
    );
  }

  if (notFound || !assignment) {
    return (
      <div className={styles.notFound}>
        <p>Assignment not found.</p>
        <button className={styles.backBtn} onClick={() => router.back()}>
          <ChevronLeft size={18} />
          Go Back
        </button>
      </div>
    );
  }

  const questions = assignment.questions || [];
  const submitted = justSubmitted || !!assignment.mySubmission;
  const mcqQuestions = questions.filter((q) => q.type === "mcq");
  const textQuestions = questions.filter((q) => q.type === "text");

  const totalPoints = questions.reduce((s, q) => s + (q.points || 0), 0);
  const mcqTotalPoints = mcqQuestions.reduce((s, q) => s + (q.points || 0), 0);
  const mcqScore = mcqQuestions.reduce(
    (s, q) => (mcqAnswers[q.id] === q.correctAnswer ? s + (q.points || 0) : s),
    0,
  );

  const allAnswered =
    questions.length === 0 ||
    (mcqQuestions.every((q) => mcqAnswers[q.id] !== undefined) &&
      textQuestions.every((q) => (textAnswers[q.id] || "").trim().length > 0));

  const handleMcqSelect = (questionId: string, optionIndex: number) => {
    if (submitted) return;
    setMcqAnswers({ ...mcqAnswers, [questionId]: optionIndex });
  };

  const handleTextChange = (questionId: string, value: string) => {
    if (submitted) return;
    setTextAnswers({ ...textAnswers, [questionId]: value });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError("");

    const answers: QuestionAnswer[] = questions.map((q) => ({
      questionId: q.id,
      mcqAnswer: q.type === "mcq" ? mcqAnswers[q.id] : undefined,
      textAnswer: q.type === "text" ? textAnswers[q.id] : undefined,
    }));

    try {
      await submitAssignment(assignmentId, { answers });
      setJustSubmitted(true);
    } catch (err: any) {
      setSubmitError(err?.message || "Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const displayMcqScore =
    assignment.mySubmission?.mcqScore ?? assignment.mySubmission?.score ?? mcqScore;

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <button
          className={styles.backBtn}
          onClick={() => router.push(`/assignments/${classId}`)}
        >
          <ChevronLeft size={18} />
          Back to Assignments
        </button>

        <div className={styles.headerInfo}>
          <h1 className={styles.title}>{assignment.title}</h1>
          {assignment.description && (
            <p className={styles.subtitle}>{assignment.description}</p>
          )}
          <div className={styles.headerMeta}>
            {assignment.dueDate && (
              <span className={styles.metaItem}>
                <Calendar size={14} />
                Due {new Date(assignment.dueDate).toLocaleDateString()}
              </span>
            )}
            <span className={styles.metaItem}>
              <Award size={14} />
              {totalPoints} points
            </span>
          </div>
        </div>
      </div>

      {/* Result banner after submit */}
      {submitted && (
        <div className={styles.resultBanner}>
          <Award size={28} className={styles.resultIcon} />
          <div>
            <h3 className={styles.resultTitle}>Assignment Submitted!</h3>
            <p className={styles.resultText}>
              MCQ Score: {displayMcqScore} / {mcqTotalPoints} points
              {textQuestions.length > 0 &&
                " · Written answers submitted for review"}
              {assignment.mySubmission?.instructorFeedback &&
                ` · Feedback: ${assignment.mySubmission.instructorFeedback}`}
            </p>
          </div>
        </div>
      )}

      {/* Questions */}
      <div className={styles.questionsList}>
        {questions.map((q, index) => (
          <div key={q.id} className={styles.questionCard}>
            <div className={styles.questionHeader}>
              <span className={styles.questionNumber}>
                Q{index + 1}
                <span className={styles.questionType}>
                  {q.type === "mcq" ? "MCQ" : "Written"}
                </span>
              </span>
              <span className={styles.questionPoints}>{q.points} pts</span>
            </div>

            <p className={styles.questionText}>{q.question}</p>

            {q.type === "mcq" && q.options && (
              <div className={styles.options}>
                {q.options.map((option, optIndex) => {
                  const isSelected = mcqAnswers[q.id] === optIndex;
                  const isCorrect = optIndex === q.correctAnswer;

                  return (
                    <label
                      key={optIndex}
                      className={`${styles.option} ${
                        submitted && isSelected
                          ? isCorrect
                            ? styles.correct
                            : styles.wrong
                          : ""
                      } ${submitted && isCorrect ? styles.correct : ""}`}
                    >
                      <input
                        type="radio"
                        name={`q-${q.id}`}
                        checked={isSelected}
                        onChange={() => handleMcqSelect(q.id, optIndex)}
                        disabled={submitted}
                      />
                      <span>{option}</span>
                      {submitted && isCorrect && (
                        <CheckCircle size={16} className={styles.checkIcon} />
                      )}
                      {submitted && isSelected && !isCorrect && (
                        <X size={16} className={styles.xIcon} />
                      )}
                    </label>
                  );
                })}
                {submitted && q.explanation && (
                  <div className={styles.explanation}>
                    <AlertCircle size={16} />
                    <span>{q.explanation}</span>
                  </div>
                )}
              </div>
            )}

            {q.type === "text" && (
              <textarea
                className={styles.textAnswer}
                placeholder="Write your answer here..."
                value={textAnswers[q.id] || ""}
                onChange={(e) => handleTextChange(q.id, e.target.value)}
                disabled={submitted}
                rows={4}
              />
            )}
          </div>
        ))}
      </div>

      {/* Submit bar */}
      {!submitted && (
        <div className={styles.submitBar}>
          <span className={styles.submitHint}>
            {allAnswered
              ? "All questions answered"
              : "Please answer all questions before submitting"}
          </span>
          {submitError && <span className={styles.submitHint}>{submitError}</span>}
          <button
            className={styles.submitBtn}
            onClick={handleSubmit}
            disabled={!allAnswered || submitting}
          >
            <Send size={16} />
            {submitting ? "Submitting..." : "Submit Assignment"}
          </button>
        </div>
      )}
    </div>
  );
}
