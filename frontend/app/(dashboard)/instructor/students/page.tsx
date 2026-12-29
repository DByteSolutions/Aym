"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Users, Loader2 } from "lucide-react";
import { getInstructorStudents } from "@/app/lib/instructorApi";
import styles from "./page.module.css";

export default function InstructorStudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getInstructorStudents()
      .then(setStudents)
      .catch(() => setStudents([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className={styles.container}>
        <p className={styles.muted}>Loading students…</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>My Students</h1>
        <p className={styles.subtitle}>
          Students enrolled in your courses
        </p>
      </div>

      {students.length === 0 ? (
        <div className={styles.empty}>
          <Users size={48} className={styles.emptyIcon} />
          <p className={styles.emptyText}>No students enrolled yet</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {students.map((s) => (
            <div key={s.id} className={styles.card}>
              <div className={styles.cardHeader}>
                <div className={styles.avatar}>
                  {s.avatar ? (
                    <Image src={s.avatar} alt={s.name || "Student avatar"} fill sizes="48px" className={styles.avatarImage} />
                  ) : (
                    <div className={styles.avatarPlaceholder}>
                      {s.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                  )}
                </div>
                <div className={styles.info}>
                  <h3 className={styles.name}>{s.name}</h3>
                  <p className={styles.email}>{s.email}</p>
                </div>
              </div>
              <div className={styles.courses}>
                <p className={styles.coursesLabel}>Enrolled courses ({s.courses?.length || 0})</p>
                <div className={styles.courseList}>
                  {s.courses?.map((c: any) => (
                    <div key={c.id} className={styles.courseBadge}>
                      <span className={styles.courseTitle}>{c.title}</span>
                      <span className={styles.courseStatus}>{c.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
