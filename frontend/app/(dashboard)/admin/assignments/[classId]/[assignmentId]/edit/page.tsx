"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, Plus, Trash2, ListChecks, FileText } from "lucide-react";
import {
  getAssignmentCourse,
  getCourseAssignment,
  updateCourseAssignment,
  assignmentsBasePath,
} from "@/app/lib/courseAssignments";
import type { AssignmentQuestion as Question, Assignment } from "@/app/types/Assignment";
import type { AssignmentCourse } from "@/app/types/Assignment";
import styles from "../../new/page.module.css";

let idCounter = 0;
const genId = () => `q${Date.now()}_${idCounter++}`;

export default function EditAssignmentPage() {
  const params = useParams();
  const router = useRouter();
  const classId = params.classId as string;
  const assignmentId = params.assignmentId as string;

  const [course, setCourse] = useState<AssignmentCourse | null>(null);
  const [existing, setExisting] = useState<Assignment | null>(null);
  const [base, setBase] = useState("/admin");
  const [ready, setReady] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      getAssignmentCourse(classId),
      getCourseAssignment(classId, assignmentId),
      assignmentsBasePath(),
    ]).then(([c, a, b]) => {
      setCourse(c);
      setExisting(a);
      setBase(b);
      if (a) {
        setTitle(a.title);
        setDescription(a.description || "");
        setDueDate(a.dueDate || "");
        setQuestions(a.questions || []);
      }
      setReady(true);
    });
  }, [classId, assignmentId]);

  if (!ready) {
    return <div className={styles.page}><p className={styles.subtitle}>Loading…</p></div>;
  }

  if (!course) {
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

  if (!existing) {
    return (
      <div className={styles.notFound}>
        <p>Assignment not found.</p>
        <button
          className={styles.backBtn}
          onClick={() => router.push(`${base}/assignments/${classId}`)}
        >
          <ChevronLeft size={18} />
          Back to {course.title}
        </button>
      </div>
    );
  }

  const addMcqQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        id: genId(),
        type: "mcq",
        question: "",
        points: 5,
        options: ["", ""],
        correctAnswer: 0,
        explanation: "",
      },
    ]);
  };

  const addTextQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        id: genId(),
        type: "text",
        question: "",
        points: 10,
      },
    ]);
  };

  const removeQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const updateQuestion = (id: string, patch: Partial<Question>) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...patch } : q)),
    );
  };

  const addOption = (id: string) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === id && q.type === "mcq"
          ? { ...q, options: [...(q.options || []), ""] }
          : q,
      ),
    );
  };

  const removeOption = (id: string, optIndex: number) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== id || q.type !== "mcq" || !q.options) return q;
        const newOptions = q.options.filter((_, i) => i !== optIndex);
        let correctAnswer = q.correctAnswer ?? 0;
        if (correctAnswer >= newOptions.length) {
          correctAnswer = Math.max(0, newOptions.length - 1);
        }
        return { ...q, options: newOptions, correctAnswer };
      }),
    );
  };

  const updateOption = (id: string, optIndex: number, value: string) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== id || q.type !== "mcq" || !q.options) return q;
        const newOptions = [...q.options];
        newOptions[optIndex] = value;
        return { ...q, options: newOptions };
      }),
    );
  };

  const totalPoints = questions.reduce((s, q) => s + (q.points || 0), 0);

  const isValid =
    title.trim().length > 0 &&
    questions.length > 0 &&
    questions.every((q) => {
      if (!q.question.trim()) return false;
      if (q.type === "mcq") {
        return (
          (q.options || []).length >= 2 &&
          q.options!.every((o) => o.trim().length > 0)
        );
      }
      return true;
    });

  const handleSave = async () => {
    if (!isValid) return;
    setSaving(true);

    try {
      await updateCourseAssignment(classId, assignmentId, {
        title: title.trim(),
        description: description.trim(),
        dueDate: dueDate || "",
        questions,
      });
      setSaving(false);
      router.push(`${base}/assignments/${classId}`);
    } catch (e: any) {
      setSaving(false);
      alert(e?.message || "Failed to update assignment");
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button
          className={styles.backBtn}
          onClick={() => router.push(`${base}/assignments/${classId}`)}
        >
          <ChevronLeft size={18} />
          Back to {course.title}
        </button>
        <h1 className={styles.title}>Edit Assignment</h1>
      </div>

      {/* Basic info */}
      <div className={styles.section}>
        <label className={styles.label}>Assignment Title</label>
        <input
          className={styles.input}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Assignment 1 - Yoga Philosophy Basics"
        />

        <label className={styles.label}>Description</label>
        <textarea
          className={styles.textarea}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description of what this assignment covers"
          rows={2}
        />

        <label className={styles.label}>Due Date</label>
        <input
          className={styles.input}
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
      </div>

      {/* Questions */}
      <div className={styles.questionsSection}>
        <div className={styles.questionsSectionHeader}>
          <h2 className={styles.sectionTitle}>
            Questions ({questions.length}) · {totalPoints} pts
          </h2>
          <div className={styles.addQuestionBtns}>
            <button className={styles.addQBtn} onClick={addMcqQuestion}>
              <ListChecks size={15} />
              Add MCQ
            </button>
            <button className={styles.addQBtn} onClick={addTextQuestion}>
              <FileText size={15} />
              Add Written
            </button>
          </div>
        </div>

        {questions.length === 0 && (
          <p className={styles.emptyHint}>
            No questions added yet. Use the buttons above to add one.
          </p>
        )}

        {questions.map((q, index) => (
          <div key={q.id} className={styles.questionCard}>
            <div className={styles.questionCardHeader}>
              <span className={styles.questionBadge}>
                Q{index + 1} · {q.type === "mcq" ? "MCQ" : "Written"}
              </span>
              <button
                className={styles.removeBtn}
                onClick={() => removeQuestion(q.id)}
                title="Remove question"
              >
                <Trash2 size={15} />
              </button>
            </div>

            <label className={styles.label}>Question</label>
            <textarea
              className={styles.textarea}
              rows={2}
              value={q.question}
              onChange={(e) =>
                updateQuestion(q.id, { question: e.target.value })
              }
              placeholder="Type the question here"
            />

            <div className={styles.pointsRow}>
              <label className={styles.label}>Points</label>
              <input
                className={styles.pointsInput}
                type="number"
                min={1}
                value={q.points}
                onChange={(e) =>
                  updateQuestion(q.id, {
                    points: Number(e.target.value) || 0,
                  })
                }
              />
            </div>

            {q.type === "mcq" && (
              <div className={styles.optionsBlock}>
                <label className={styles.label}>
                  Options (select the correct one)
                </label>
                {(q.options || []).map((opt, optIndex) => (
                  <div key={optIndex} className={styles.optionRow}>
                    <input
                      type="radio"
                      name={`correct-${q.id}`}
                      checked={q.correctAnswer === optIndex}
                      onChange={() =>
                        updateQuestion(q.id, { correctAnswer: optIndex })
                      }
                    />
                    <input
                      className={styles.optionInput}
                      value={opt}
                      onChange={(e) =>
                        updateOption(q.id, optIndex, e.target.value)
                      }
                      placeholder={`Option ${optIndex + 1}`}
                    />
                    {(q.options?.length || 0) > 2 && (
                      <button
                        className={styles.removeOptBtn}
                        onClick={() => removeOption(q.id, optIndex)}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  className={styles.addOptBtn}
                  onClick={() => addOption(q.id)}
                >
                  <Plus size={13} />
                  Add option
                </button>

                <label className={styles.label}>Explanation (optional)</label>
                <input
                  className={styles.input}
                  value={q.explanation || ""}
                  onChange={(e) =>
                    updateQuestion(q.id, { explanation: e.target.value })
                  }
                  placeholder="Shown to student after they submit"
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className={styles.footerBar}>
        <span className={styles.footerHint}>
          {isValid
            ? "Ready to save"
            : "Add a title and at least one complete question"}
        </span>
        <button
          className={styles.saveBtn}
          disabled={!isValid || saving}
          onClick={handleSave}
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}