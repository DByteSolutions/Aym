import { Mail, Phone, CalendarDays } from "lucide-react";
import type { Student } from "@/app/data/studentsData";
import StatusBadge, { getAccountStatusVariant, formatStatusLabel } from "@/app/components/ui/StatusBadge";
import styles from "./StudentProfileHeader.module.css";

interface Props {
  student: Student;
}

function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export default function StudentProfileHeader({ student }: Props) {
  const totalCourses = student.enrollments.length;
  const completedCourses = student.enrollments.filter((e) => e.status === "completed").length;
  const activeCourses = totalCourses - completedCourses;
  const overallProgress = totalCourses
    ? Math.round(student.enrollments.reduce((sum, e) => sum + e.progress, 0) / totalCourses)
    : 0;
  const accountStatus = student.accountStatus ?? "active";

  return (
    <div className={styles.header}>
      <div className={styles.avatar}>{initials(student.name)}</div>
      <div className={styles.info}>
        <div className={styles.topRow}>
          <h1 className={styles.name}>{student.name}</h1>
          <StatusBadge label={formatStatusLabel(accountStatus)} variant={getAccountStatusVariant(accountStatus)} />
        </div>
        <div className={styles.contactRow}>
          <span className={styles.contactItem}><Mail size={13} /> {student.email}</span>
          <span className={styles.contactItem}><Phone size={13} /> {student.mobile}</span>
          <span className={styles.contactItem}><CalendarDays size={13} /> Joined {student.joinedOn}</span>
        </div>

        <div className={styles.metaRow}>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Total Courses</span>
            <span className={styles.metaValue}>{totalCourses}</span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Completed</span>
            <span className={styles.metaValue}>{completedCourses}</span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Active</span>
            <span className={styles.metaValue}>{activeCourses}</span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Overall Progress</span>
            <span className={styles.metaValue}>{overallProgress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
