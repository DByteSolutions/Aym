"use client";

import { Plus, Trash2, ChevronUp, ChevronDown } from "lucide-react";
import type { CourseModule, CourseLesson, QuizQuestion } from "@/app/types/CourseBuilder";
import MediaUpload from "../MediaUpload";
import sharedStyles from "./Section.module.css";
import styles from "./SyllabusSection.module.css";

interface Props {
  courseId: string;
  modules: CourseModule[];
  onChange: (modules: CourseModule[]) => void;
}

function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export default function SyllabusSection({ courseId, modules, onChange }: Props) {
  const updateModule = (moduleId: string, patch: Partial<CourseModule>) => {
    onChange(modules.map((m) => (m.id === moduleId ? { ...m, ...patch } : m)));
  };

  const addModule = () => {
    const newModule: CourseModule = {
      id: `mod${Date.now()}`,
      courseId,
      moduleNumber: modules.length + 1,
      title: `Module ${modules.length + 1}`,
      description: "",
      duration: "",
      lessons: [],
    };
    onChange([...modules, newModule]);
  };

  const removeModule = (moduleId: string) => {
    onChange(
      modules
        .filter((m) => m.id !== moduleId)
        .map((m, i) => ({ ...m, moduleNumber: i + 1 }))
    );
  };

  const moveModule = (index: number, direction: -1 | 1) => {
    onChange(moveItem(modules, index, direction).map((m, i) => ({ ...m, moduleNumber: i + 1 })));
  };

  const addLesson = (moduleId: string) => {
    const module = modules.find((m) => m.id === moduleId);
    if (!module) return;
    const newLesson: CourseLesson = {
      id: `les${Date.now()}`,
      moduleId,
      title: `Lesson ${module.lessons.length + 1}`,
      description: "",
      videoUrl: "",
      resources: [],
      order: module.lessons.length + 1,
      status: "draft",
      type: "video",
      isPreview: false,
      quiz: null,
    };
    updateModule(moduleId, { lessons: [...module.lessons, newLesson] });
  };

  const updateLesson = (moduleId: string, lessonId: string, patch: Partial<CourseLesson>) => {
    const module = modules.find((m) => m.id === moduleId);
    if (!module) return;
    updateModule(moduleId, {
      lessons: module.lessons.map((l) => (l.id === lessonId ? { ...l, ...patch } : l)),
    });
  };

  const removeLesson = (moduleId: string, lessonId: string) => {
    const module = modules.find((m) => m.id === moduleId);
    if (!module) return;
    updateModule(moduleId, {
      lessons: module.lessons.filter((l) => l.id !== lessonId).map((l, i) => ({ ...l, order: i + 1 })),
    });
  };

  const moveLesson = (moduleId: string, index: number, direction: -1 | 1) => {
    const module = modules.find((m) => m.id === moduleId);
    if (!module) return;
    updateModule(moduleId, {
      lessons: moveItem(module.lessons, index, direction).map((l, i) => ({ ...l, order: i + 1 })),
    });
  };

  return (
    <div className={sharedStyles.section}>
      <h3 className={sharedStyles.sectionTitle}>Syllabus & Modules</h3>
      <p className={sharedStyles.sectionHint}>Build the course curriculum. All changes here are local state until Save.</p>

      <div className={sharedStyles.repeatList}>
        {modules.map((module, mIndex) => (
          <div key={module.id} className={styles.moduleCard}>
            <div className={styles.moduleHeader}>
              <span className={styles.moduleNumber}>{module.moduleNumber}</span>
              <input
                className={styles.moduleTitleInput}
                value={module.title}
                onChange={(e) => updateModule(module.id, { title: e.target.value })}
                placeholder="Module title"
              />
              <div className={sharedStyles.iconGroup}>
                <button type="button" className={sharedStyles.iconBtn} onClick={() => moveModule(mIndex, -1)} aria-label="Move module up" disabled={mIndex === 0}>
                  <ChevronUp size={14} />
                </button>
                <button type="button" className={sharedStyles.iconBtn} onClick={() => moveModule(mIndex, 1)} aria-label="Move module down" disabled={mIndex === modules.length - 1}>
                  <ChevronDown size={14} />
                </button>
                <button type="button" className={`${sharedStyles.iconBtn} ${sharedStyles.iconBtnDanger}`} onClick={() => removeModule(module.id)} aria-label="Remove module">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className={styles.moduleBody}>
              <div className={sharedStyles.formRow2}>
                <label className={sharedStyles.formLabel}>
                  Module Description
                  <input
                    className={sharedStyles.formInput}
                    value={module.description}
                    onChange={(e) => updateModule(module.id, { description: e.target.value })}
                  />
                </label>
                <label className={sharedStyles.formLabel}>
                  Module Duration
                  <input
                    className={sharedStyles.formInput}
                    value={module.duration}
                    onChange={(e) => updateModule(module.id, { duration: e.target.value })}
                  />
                </label>
              </div>

              <div className={sharedStyles.repeatList}>
                {module.lessons.map((lesson, lIndex) => (
                  <div key={lesson.id} className={styles.lessonRow}>
                    <div className={styles.lessonOrderControls}>
                      <button type="button" className={sharedStyles.iconBtn} onClick={() => moveLesson(module.id, lIndex, -1)} aria-label="Move lesson up" disabled={lIndex === 0}>
                        <ChevronUp size={12} />
                      </button>
                      <button type="button" className={sharedStyles.iconBtn} onClick={() => moveLesson(module.id, lIndex, 1)} aria-label="Move lesson down" disabled={lIndex === module.lessons.length - 1}>
                        <ChevronDown size={12} />
                      </button>
                    </div>
                    <div className={styles.lessonFields}>
                      <label className={sharedStyles.formLabel}>
                        Lesson Title
                        <input
                          className={sharedStyles.formInput}
                          value={lesson.title}
                          onChange={(e) => updateLesson(module.id, lesson.id, { title: e.target.value })}
                        />
                      </label>
                      {(lesson.type ?? "video") === "video" && (
                        <MediaUpload
                          label="Lesson Video"
                          type="video"
                          value={lesson.videoUrl}
                          onChange={(url) => updateLesson(module.id, lesson.id, { videoUrl: url })}
                        />
                      )}
                      {(lesson.type ?? "video") === "quiz" && (
                        <QuizEditor
                          quiz={lesson.quiz}
                          onChange={(quiz) => updateLesson(module.id, lesson.id, { quiz })}
                        />
                      )}
                      <label className={sharedStyles.formLabel}>
                        Lesson Description
                        <input
                          className={sharedStyles.formInput}
                          value={lesson.description}
                          onChange={(e) => updateLesson(module.id, lesson.id, { description: e.target.value })}
                        />
                      </label>
                      <div className={sharedStyles.formRow2}>
                        <label className={sharedStyles.formLabel}>
                          Lesson Type
                          <select
                            className={sharedStyles.formSelect}
                            value={lesson.type ?? "video"}
                            onChange={(e) => {
                              const type = e.target.value as CourseLesson["type"];
                              updateLesson(module.id, lesson.id, {
                                type,
                                quiz: type === "quiz" ? lesson.quiz ?? { questions: [] } : null,
                                videoUrl: type === "quiz" ? "" : lesson.videoUrl,
                              });
                            }}
                          >
                            <option value="video">Video</option>
                            <option value="quiz">Quiz</option>
                          </select>
                        </label>
                        <label className={sharedStyles.formLabel}>
                          Lesson Status
                          <select
                            className={sharedStyles.formSelect}
                            value={lesson.status}
                            onChange={(e) => updateLesson(module.id, lesson.id, { status: e.target.value as CourseLesson["status"] })}
                          >
                            <option value="draft">Draft</option>
                            <option value="published">Published</option>
                          </select>
                        </label>
                        <label className={sharedStyles.formLabel}>
                          Resources (comma-separated)
                          <input
                            className={sharedStyles.formInput}
                            value={lesson.resources.join(", ")}
                            onChange={(e) =>
                              updateLesson(module.id, lesson.id, {
                                resources: e.target.value.split(",").map((r) => r.trim()).filter(Boolean),
                              })
                            }
                          />
                        </label>
                      </div>
                      <label className={sharedStyles.formLabel} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                        <input
                          type="checkbox"
                          checked={!!lesson.isPreview}
                          onChange={(e) => updateLesson(module.id, lesson.id, { isPreview: e.target.checked })}
                        />
                        Free preview (visible to non-enrolled visitors)
                      </label>
                    </div>
                    <button
                      type="button"
                      className={`${sharedStyles.iconBtn} ${sharedStyles.iconBtnDanger}`}
                      onClick={() => removeLesson(module.id, lesson.id)}
                      aria-label="Remove lesson"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <button type="button" className={sharedStyles.addBtn} onClick={() => addLesson(module.id)}>
                <Plus size={14} /> Add Lesson
              </button>
            </div>
          </div>
        ))}
      </div>

      <button type="button" className={sharedStyles.addBtn} onClick={addModule}>
        <Plus size={14} /> Add Module
      </button>
    </div>
  );
}

interface QuizEditorProps {
  quiz: CourseLesson["quiz"];
  onChange: (quiz: CourseLesson["quiz"]) => void;
}

function QuizEditor({ quiz, onChange }: QuizEditorProps) {
  const questions: QuizQuestion[] = quiz?.questions || [];

  const setQuestions = (next: QuizQuestion[]) =>
    onChange({ ...(quiz || {}), questions: next });

  const updateQuestion = (index: number, patch: Partial<QuizQuestion>) =>
    setQuestions(questions.map((q, i) => (i === index ? { ...q, ...patch } : q)));

  const addQuestion = () =>
    setQuestions([
      ...questions,
      {
        id: `q${Date.now()}`,
        question: "",
        options: ["", "", "", ""],
        correctAnswer: 0,
        points: 10,
      },
    ]);

  const removeQuestion = (index: number) =>
    setQuestions(questions.filter((_, i) => i !== index));

  return (
    <div className={styles.quizEditor}>
      <div className={sharedStyles.formRow2}>
        <label className={sharedStyles.formLabel}>
          Passing Score (%)
          <input
            className={sharedStyles.formInput}
            type="number"
            min={0}
            max={100}
            value={quiz?.passingScore ?? ""}
            onChange={(e) =>
              onChange({
                ...(quiz || { questions }),
                passingScore: e.target.value === "" ? undefined : Number(e.target.value),
              })
            }
          />
        </label>
      </div>

      {questions.map((q, qi) => (
        <div key={q.id || qi} className={styles.quizQuestionCard}>
          <div className={styles.quizQuestionHeader}>
            <span className={styles.quizQuestionNum}>Q{qi + 1}</span>
            <button
              type="button"
              className={`${sharedStyles.iconBtn} ${sharedStyles.iconBtnDanger}`}
              onClick={() => removeQuestion(qi)}
              aria-label="Remove question"
            >
              <Trash2 size={12} />
            </button>
          </div>
          <label className={sharedStyles.formLabel}>
            Question
            <input
              className={sharedStyles.formInput}
              value={q.question}
              onChange={(e) => updateQuestion(qi, { question: e.target.value })}
            />
          </label>
          {q.options.map((opt, oi) => (
            <div key={oi} className={styles.quizOptionRow}>
              <input
                type="radio"
                name={`correct-${q.id || qi}`}
                checked={q.correctAnswer === oi}
                onChange={() => updateQuestion(qi, { correctAnswer: oi })}
                title="Mark as correct answer"
              />
              <input
                className={sharedStyles.formInput}
                value={opt}
                placeholder={`Option ${oi + 1}`}
                onChange={(e) =>
                  updateQuestion(qi, {
                    options: q.options.map((o, i) => (i === oi ? e.target.value : o)),
                  })
                }
              />
            </div>
          ))}
          <div className={sharedStyles.formRow2}>
            <label className={sharedStyles.formLabel}>
              Explanation (shown after submit)
              <input
                className={sharedStyles.formInput}
                value={q.explanation || ""}
                onChange={(e) => updateQuestion(qi, { explanation: e.target.value })}
              />
            </label>
            <label className={sharedStyles.formLabel}>
              Points
              <input
                className={sharedStyles.formInput}
                type="number"
                min={0}
                value={q.points ?? 10}
                onChange={(e) => updateQuestion(qi, { points: Number(e.target.value) || 0 })}
              />
            </label>
          </div>
        </div>
      ))}

      <button type="button" className={sharedStyles.addBtn} onClick={addQuestion}>
        <Plus size={14} /> Add Question
      </button>
    </div>
  );
}
