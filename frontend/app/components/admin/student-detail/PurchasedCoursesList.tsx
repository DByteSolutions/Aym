import type { CourseEnrollment } from "@/app/data/studentsData";
import StatusBadge, { getEnrollmentStatusVariant, formatStatusLabel } from "@/app/components/ui/StatusBadge";
import ProgressBar from "@/app/components/ui/ProgressBar";
import styles from "./PurchasedCoursesList.module.css";

interface Props {
  enrollments: CourseEnrollment[];
  selectedId: string | null;
  onSelect: (enrollmentId: string) => void;
}

export default function PurchasedCoursesList({ enrollments, selectedId, onSelect }: Props) {
  return (
    <div className={styles.grid}>
      {enrollments.map((enrollment) => {
        return (
          <button
            key={enrollment.id}
            type="button"
            className={`${styles.card} ${selectedId === enrollment.id ? styles.cardActive : ""}`}
            onClick={() => onSelect(enrollment.id)}
          >
            {enrollment.courseThumbnail ? (
              <img src={enrollment.courseThumbnail} alt="" className={styles.thumb} />
            ) : (
              <div className={styles.thumb} style={{ background: "#fff4e8" }} />
            )}
            <div className={styles.info}>
              <h4 className={styles.courseName}>{enrollment.courseName}</h4>
              <StatusBadge label={formatStatusLabel(enrollment.status)} variant={getEnrollmentStatusVariant(enrollment.status)} />
              <div className={styles.progressRow}>
                <ProgressBar value={enrollment.progress} />
                <span className={styles.progressValue}>{enrollment.progress}%</span>
              </div>
              <div className={styles.metaLine}>
                <span>Purchased {enrollment.purchaseDate ?? enrollment.enrolledOn}</span>
                <span>{enrollment.completedLessons ?? 0}/{enrollment.totalLessons ?? 0} lessons</span>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
