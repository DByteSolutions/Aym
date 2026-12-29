"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { BookOpen, Loader2 } from "lucide-react";
import { getInstructorCourses } from "@/app/lib/instructorApi";
import styles from "./page.module.css";

export default function InstructorCoursesPage() {
  const router = useRouter();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getInstructorCourses()
      .then(setCourses)
      .catch(() => setCourses([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className={styles.container}>
        <p className={styles.muted}>Loading courses…</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>My Courses</h1>
        <p className={styles.subtitle}>
          Manage your assigned courses and track student progress
        </p>
      </div>

      {courses.length === 0 ? (
        <div className={styles.empty}>
          <BookOpen size={48} className={styles.emptyIcon} />
          <p className={styles.emptyText}>No courses assigned yet</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {courses.map((c) => (
            <div
              key={c.id || c._id}
              className={styles.card}
              onClick={() => router.push(`/course/${c.slug || c.id}`)}
            >
              <div className={styles.cardThumb}>
                {c.thumbnail || c.image ? (
                  <Image
                    src={c.thumbnail || c.image}
                    alt={c.title || "Course thumbnail"}
                    fill
                    sizes="300px"
                    className={styles.cardImage}
                  />
                ) : (
                  <div className={styles.cardImagePlaceholder} />
                )}
              </div>
              <div className={styles.cardContent}>
                <h3 className={styles.cardTitle}>{c.title}</h3>
                <p className={styles.cardMeta}>{c.category || ""}</p>
                <div className={styles.cardStats}>
                  <span className={styles.stat}>
                    {c.status === "active" ? "Active" : c.status || ""}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
