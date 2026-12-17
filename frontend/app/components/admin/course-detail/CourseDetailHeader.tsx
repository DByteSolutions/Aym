"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import type { Course } from "@/app/types/CourseBuilder";
import StatusBadge, { getCourseStatusVariant, formatStatusLabel } from "@/app/components/ui/StatusBadge";
import Button from "@/app/components/ui/Button";
import styles from "./CourseDetailHeader.module.css";

interface Props {
  course: Course;
  basePath: string;
}

export default function CourseDetailHeader({ course, basePath }: Props) {
  return (
    <div className={styles.header}>
      {course.thumbnail ? (
        <img src={course.thumbnail} alt="" className={styles.thumb} />
      ) : (
        <div className={styles.thumb} style={{ background: "#fff4e8" }} />
      )}
      <div className={styles.info}>
        <div className={styles.topRow}>
          <h1 className={styles.name}>{course.courseName}</h1>
          <StatusBadge label={formatStatusLabel(course.status)} variant={getCourseStatusVariant(course.status)} />
          <StatusBadge label={course.courseType === "free" ? "Free" : "Paid"} variant={course.courseType === "free" ? "info" : "neutral"} />
        </div>

        <div className={styles.metaRow}>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Instructor</span>
            <span className={styles.metaValue}>{course.instructorName || "—"}</span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Duration</span>
            <span className={styles.metaValue}>{course.duration || "—"}</span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Price</span>
            <span className={styles.metaValue}>
              {course.courseType === "free" ? "Free" : `${course.price.currency} ${course.price.newPrice}`}
            </span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Enrolled Students</span>
            <span className={styles.metaValue}>{course.studentsEnrolled}</span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Completion Rate</span>
            <span className={styles.metaValue}>{course.completionRate}%</span>
          </div>
        </div>
      </div>

      <div className={styles.actions}>
        <Link href={`${basePath}/${course.id}/edit`}>
          <Button variant="outline" icon={<Pencil size={14} />}>Edit Course</Button>
        </Link>
      </div>
    </div>
  );
}
