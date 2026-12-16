"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FileText, Eye, X, ArrowLeft, StickyNote } from "lucide-react";
import { getNotes, getEnrollments, type Note, type Enrollment } from "@/app/lib/studentApi";
import styles from "./page.module.css";

export default function CourseNotesPage() {
  const params = useParams<{ courseId: string }>();
  const router = useRouter();
  const [notes, setNotes] = useState<Note[]>([]);
  const [courseName, setCourseName] = useState("");
  const [activeNote, setActiveNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getNotes(params.courseId), getEnrollments()])
      .then(([notesList, enrollments]) => {
        if (cancelled) return;
        setNotes(notesList);
        const enr = enrollments.find(
          (e: Enrollment) =>
            e.courseId === params.courseId ||
            e.course?._id === params.courseId ||
            e.course?.id === params.courseId,
        );
        setCourseName(enr?.course?.title || "Course Notes");
      })
      .catch(() => !cancelled && setNotes([]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [params.courseId]);

  return (
    <div>
      <button className={styles.backBtn} onClick={() => router.back()}>
        <ArrowLeft size={16} />
        Back to courses
      </button>

      <h1 className={styles.title}>{courseName}</h1>
      <p className={styles.subtitle}>
        {notes.length} note{notes.length !== 1 ? "s" : ""} available
      </p>

      {loading ? (
        <p className={styles.subtitle}>Loading…</p>
      ) : notes.length === 0 ? (
        <p className={styles.empty}>No notes found for this course.</p>
      ) : (
        <div className={styles.list}>
          {notes.map((note) => (
            <div key={note.id} className={styles.row}>
              <div className={styles.iconWrap}>
                {note.fileUrl ? <FileText size={18} /> : <StickyNote size={18} />}
              </div>
              <div className={styles.info}>
                <h4 className={styles.noteTitle}>{note.title}</h4>
                <span className={styles.size}>
                  {note.fileUrl ? `${note.sizeMb} MB` : "Text note"}
                </span>
              </div>
              <button
                className={styles.viewBtn}
                onClick={() => setActiveNote(note)}
              >
                <Eye size={16} />
                View
              </button>
            </div>
          ))}
        </div>
      )}

      {activeNote && (
        <div
          className={styles.modalOverlay}
          onClick={() => setActiveNote(null)}
        >
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h4 className={styles.modalTitle}>{activeNote.title}</h4>
              <button
                className={styles.closeBtn}
                onClick={() => setActiveNote(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className={styles.modalBody}>
              {activeNote.fileUrl ? (
                <iframe
                  src={`${activeNote.fileUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                  className={styles.pdfFrame}
                  title={activeNote.title}
                />
              ) : (
                <p style={{ whiteSpace: "pre-wrap", padding: "1rem" }}>
                  {activeNote.content || "(empty note)"}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
