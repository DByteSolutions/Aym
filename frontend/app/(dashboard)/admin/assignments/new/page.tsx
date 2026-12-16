"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  getAdminCourses,
  createAdminAssignment,
  type AdminCourse,
} from "@/app/lib/adminApi";
import type { SubmissionType, AdminAssignmentStatus } from "@/app/types/AssignmentAdmin";
import Button from "@/app/components/ui/Button";
import sectionStyles from "@/app/components/admin/course-builder/sections/Section.module.css";
import pageStyles from "@/app/components/admin/course-builder/CourseBuilderPage.module.css";

const emptyForm = {
  title: "",
  courseId: "",
  moduleId: "",
  lessonId: "",
  description: "",
  instructions: "",
  attachmentName: "",
  dueDate: "",
  maxScore: 20,
  passingScore: 12,
  submissionType: "text" as SubmissionType,
  allowResubmission: true,
  maxAttempts: 2,
  status: "draft" as AdminAssignmentStatus,
};

export default function NewAssignmentPage() {
  const router = useRouter();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAdminCourses()
      .then(setCourses)
      .catch(() => {});
  }, []);

  const courseList = courses as any[];
  const selectedCourse = courseList.find((c) => (c._id || c.id) === form.courseId);
  const selectedModule = (selectedCourse?.modules || []).find((m: any) => String(m.id || m._id) === form.moduleId);

  const set = <K extends keyof typeof emptyForm>(key: K, value: (typeof emptyForm)[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setError(null);
  };

  const handleSave = async () => {
    if (!form.title.trim()) return setError("Assignment title is required.");
    if (!form.courseId) return setError("Please select a course.");
    if (!form.moduleId) return setError("Please select a module.");
    if (!form.dueDate) return setError("Please set a due date.");

    setSaving(true);
    setError(null);
    try {
      await createAdminAssignment({
        title: form.title.trim(),
        courseId: form.courseId,
        moduleId: form.moduleId,
        lessonId: form.lessonId || undefined,
        description: form.description,
        instructions: form.instructions,
        attachmentName: form.attachmentName || undefined,
        dueDate: new Date(form.dueDate).toISOString(),
        maxScore: form.maxScore,
        passingScore: form.passingScore,
        submissionType: form.submissionType,
        allowResubmission: form.allowResubmission,
        maxAttempts: form.maxAttempts,
        status: form.status,
      });
      router.push("/admin/assignments");
    } catch (e: any) {
      setError(e?.message || "Failed to create assignment.");
      setSaving(false);
    }
  };

  return (
    <div className={pageStyles.page}>
      <div className={pageStyles.header}>
        <button type="button" className={pageStyles.backBtn} onClick={() => router.back()} aria-label="Back">
          <ArrowLeft size={16} />
        </button>
        <div>
          <p className={pageStyles.eyebrow}>Assignment Management</p>
          <h1 className={pageStyles.title}>New Assignment</h1>
        </div>
      </div>

      <div className={sectionStyles.section} style={{ background: "#fff", border: "1px solid #f0ece5", borderRadius: 14, padding: 20 }}>
        <div className={sectionStyles.formRow}>
          <label className={sectionStyles.formLabel}>
            Assignment Title
            <input className={sectionStyles.formInput} value={form.title} onChange={(e) => set("title", e.target.value)} />
          </label>
        </div>

        <div className={sectionStyles.formRow3}>
          <label className={sectionStyles.formLabel}>
            Course
            <select
              className={sectionStyles.formSelect}
              value={form.courseId}
              onChange={(e) => set("courseId", e.target.value)}
            >
              <option value="">Select course</option>
              {courseList.map((c: any) => (
                <option key={c._id || c.id} value={c._id || c.id}>
                  {c.courseName || c.title}
                </option>
              ))}
            </select>
          </label>
          <label className={sectionStyles.formLabel}>
            Module
            <select
              className={sectionStyles.formSelect}
              value={form.moduleId}
              onChange={(e) => set("moduleId", e.target.value)}
              disabled={!selectedCourse}
            >
              <option value="">Select module</option>
              {(selectedCourse?.modules || []).map((m: any) => (
                <option key={String(m.id || m._id)} value={String(m.id || m._id)}>
                  {m.title}
                </option>
              ))}
            </select>
          </label>
          <label className={sectionStyles.formLabel}>
            Lesson (optional)
            <select
              className={sectionStyles.formSelect}
              value={form.lessonId}
              onChange={(e) => set("lessonId", e.target.value)}
              disabled={!selectedModule}
            >
              <option value="">Select lesson</option>
              {(selectedModule?.lessons || []).map((l: any) => (
                <option key={String(l.id || l._id)} value={String(l.id || l._id)}>
                  {l.title}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className={sectionStyles.formRow}>
          <label className={sectionStyles.formLabel}>
            Description
            <textarea className={sectionStyles.formTextarea} value={form.description} onChange={(e) => set("description", e.target.value)} />
          </label>
        </div>

        <div className={sectionStyles.formRow}>
          <label className={sectionStyles.formLabel}>
            Instructions
            <textarea className={sectionStyles.formTextarea} value={form.instructions} onChange={(e) => set("instructions", e.target.value)} />
          </label>
        </div>

        <div className={sectionStyles.formRow2}>
          <label className={sectionStyles.formLabel}>
            Attachment (mock file name)
            <input
              className={sectionStyles.formInput}
              placeholder="e.g. assignment-brief.pdf"
              value={form.attachmentName}
              onChange={(e) => set("attachmentName", e.target.value)}
            />
          </label>
          <label className={sectionStyles.formLabel}>
            Due Date
            <input type="date" className={sectionStyles.formInput} value={form.dueDate} onChange={(e) => set("dueDate", e.target.value)} />
          </label>
        </div>

        <div className={sectionStyles.formRow3}>
          <label className={sectionStyles.formLabel}>
            Maximum Score
            <input type="number" className={sectionStyles.formInput} value={form.maxScore} onChange={(e) => set("maxScore", Number(e.target.value))} />
          </label>
          <label className={sectionStyles.formLabel}>
            Passing Score
            <input type="number" className={sectionStyles.formInput} value={form.passingScore} onChange={(e) => set("passingScore", Number(e.target.value))} />
          </label>
          <label className={sectionStyles.formLabel}>
            Maximum Attempts
            <input type="number" className={sectionStyles.formInput} value={form.maxAttempts} onChange={(e) => set("maxAttempts", Number(e.target.value))} />
          </label>
        </div>

        <div className={sectionStyles.formRow3}>
          <label className={sectionStyles.formLabel}>
            Submission Type
            <select className={sectionStyles.formSelect} value={form.submissionType} onChange={(e) => set("submissionType", e.target.value as SubmissionType)}>
              <option value="file">File</option>
              <option value="text">Text</option>
              <option value="file+text">File + Text</option>
            </select>
          </label>
          <label className={sectionStyles.formLabel}>
            Allow Resubmission
            <select
              className={sectionStyles.formSelect}
              value={form.allowResubmission ? "yes" : "no"}
              onChange={(e) => set("allowResubmission", e.target.value === "yes")}
            >
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </label>
          <label className={sectionStyles.formLabel}>
            Status
            <select className={sectionStyles.formSelect} value={form.status} onChange={(e) => set("status", e.target.value as AdminAssignmentStatus)}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="closed">Closed</option>
            </select>
          </label>
        </div>

        {error && <p style={{ color: "#e34848", fontSize: 12.5, fontWeight: 600 }}>{error}</p>}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>
          <Button variant="secondary" onClick={() => router.back()}>Cancel</Button>
          <Button variant="primary" onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save Assignment"}</Button>
        </div>
      </div>
    </div>
  );
}
