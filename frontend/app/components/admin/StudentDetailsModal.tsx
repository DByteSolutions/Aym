"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  X,
  Mail,
  Phone,
  CalendarDays,
  Award,
  UploadCloud,
  CheckCircle2,
  FileText,
  Clock,
  ExternalLink,
} from "lucide-react";
import { Student, formatCurrency } from "@/app/data/studentsData";
import styles from "./StudentDetailsModal.module.css";

interface Props {
  student: Student;
  onClose: () => void;
  onUploadCertificate: (
    studentId: string,
    enrollmentId: string,
    fileName: string,
    fileUrl: string
  ) => void;
}

export default function StudentDetailsModal({ student, onClose, onUploadCertificate }: Props) {
  const completedCount = student.enrollments.filter((e) => e.status === "completed").length;
  const totalPaid = student.enrollments.reduce((sum, e) => sum + e.amountPaid, 0);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className={styles.modalHeader}>
          <div className={styles.headerInfo}>
            <span className={styles.avatarLarge}>{initials(student.name)}</span>
            <div>
              <h3 className={styles.studentName}>{student.name}</h3>
              <div className={styles.contactRow}>
                <span className={styles.contactItem}>
                  <Mail size={13} /> {student.email}
                </span>
                <span className={styles.contactItem}>
                  <Phone size={13} /> {student.mobile}
                </span>
                <span className={styles.contactItem}>
                  <CalendarDays size={13} /> Joined {student.joinedOn}
                </span>
              </div>
            </div>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close" type="button">
            <X size={18} />
          </button>
        </div>

        <div className={styles.summaryRow}>
          <div className={styles.summaryChip}>
            <span className={styles.summaryValue}>{student.enrollments.length}</span>
            <span className={styles.summaryLabel}>
              Course{student.enrollments.length !== 1 ? "s" : ""} enrolled
            </span>
          </div>
          <div className={styles.summaryChip}>
            <span className={styles.summaryValue}>{completedCount}</span>
            <span className={styles.summaryLabel}>Completed</span>
          </div>
          <div className={styles.summaryChip}>
            <span className={styles.summaryValue}>{formatCurrency(totalPaid)}</span>
            <span className={styles.summaryLabel}>Total paid</span>
          </div>
          <Link
            href={`/admin/students/${student.id}`}
            style={{
              marginLeft: "auto",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12.5,
              fontWeight: 700,
              color: "#ff7a00",
            }}
          >
            Full Profile <ExternalLink size={13} />
          </Link>
        </div>

        <div className={styles.modalBody}>
          <h4 className={styles.sectionTitle}>Enrolled Courses</h4>
          <div className={styles.coursesGrid}>
            {student.enrollments.map((enrollment) => (
              <CourseCard
                key={enrollment.id}
                studentId={student.id}
                enrollment={enrollment}
                onUploadCertificate={onUploadCertificate}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function CourseCard({
  studentId,
  enrollment,
  onUploadCertificate,
}: {
  studentId: string;
  enrollment: Student["enrollments"][number];
  onUploadCertificate: Props["onUploadCertificate"];
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const isCompleted = enrollment.status === "completed";

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const url = URL.createObjectURL(file);
    setTimeout(() => {
      onUploadCertificate(studentId, enrollment.id, file.name, url);
      setUploading(false);
    }, 400);
    e.target.value = "";
  };

  return (
    <div className={styles.courseCard}>
      <div className={styles.courseCardTop}>
        <span
          className={`${styles.courseStatusBadge} ${
            isCompleted ? styles.badgeCompleted : styles.badgeProgress
          }`}
        >
          {isCompleted ? <CheckCircle2 size={12} /> : <Clock size={12} />}
          {isCompleted ? "Completed" : "In Progress"}
        </span>
        <span className={styles.courseAmount}>{formatCurrency(enrollment.amountPaid)}</span>
      </div>

      <h5 className={styles.courseTitle}>{enrollment.courseName}</h5>
      {enrollment.batch && <p className={styles.courseBatch}>{enrollment.batch}</p>}
      <p className={styles.courseEnrolledOn}>Enrolled on {enrollment.enrolledOn}</p>

      <div className={styles.progressWrap}>
        <div className={styles.progressTrack}>
          <div className={styles.progressFill} style={{ width: `${enrollment.progress}%` }} />
        </div>
        <span className={styles.progressLabel}>{enrollment.progress}%</span>
      </div>

      <div className={styles.certificateSection}>
        {!isCompleted ? (
          <p className={styles.certificateLocked}>
            <Award size={13} /> Certificate unlocks after course completion
          </p>
        ) : enrollment.certificateFileName ? (
          <div className={styles.certificateUploaded}>
            <a
              href={enrollment.certificateUrl ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.certificateFile}
            >
              <FileText size={14} /> {enrollment.certificateFileName}
            </a>
            <button
              type="button"
              className={styles.replaceBtn}
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? "Uploading..." : "Replace"}
            </button>
          </div>
        ) : (
          <button
            type="button"
            className={styles.uploadBtn}
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            <UploadCloud size={14} />
            {uploading ? "Uploading..." : "Upload certificate"}
          </button>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          className={styles.hiddenFileInput}
          onChange={handleFileSelected}
        />
      </div>
    </div>
  );
}

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}