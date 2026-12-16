import Link from "next/link";
import type { Course } from "@/app/types/CourseBuilder";
import Button from "@/app/components/ui/Button";
import StatusBadge, { getCourseStatusVariant, formatStatusLabel } from "@/app/components/ui/StatusBadge";
import styles from "../TabPanel.module.css";

interface Props {
  course: Course;
  basePath: string;
}

export default function SettingsTab({ course, basePath }: Props) {
  return (
    <div className={styles.panel}>
      <div className={styles.card}>
        <h4 className={styles.cardTitle}>Publishing Settings</h4>
        <div className={styles.statGrid}>
          <div className={styles.statBox}>
            <StatusBadge label={formatStatusLabel(course.status)} variant={getCourseStatusVariant(course.status)} />
            <div className={styles.statLabel} style={{ marginTop: 8 }}>Current Status</div>
          </div>
          <div className={styles.statBox}>
            <div className={styles.statValue} style={{ fontSize: 14 }}>{course.slug}</div>
            <div className={styles.statLabel}>Course Slug</div>
          </div>
          <div className={styles.statBox}>
            <div className={styles.statValue} style={{ fontSize: 14 }}>{course.updatedAt}</div>
            <div className={styles.statLabel}>Last Updated</div>
          </div>
        </div>
        <div style={{ marginTop: 16 }}>
          <Link href={`${basePath}/${course.id}/edit`}>
            <Button variant="primary">Edit Course Settings</Button>
          </Link>
        </div>
      </div>

      <div className={styles.card}>
        <h4 className={styles.cardTitle}>SEO Snapshot</h4>
        <div className={styles.statGrid}>
          <div className={styles.statBox}>
            <div className={styles.statValue} style={{ fontSize: 13 }}>{course.seo.metaTitle || "—"}</div>
            <div className={styles.statLabel}>Meta Title</div>
          </div>
          <div className={styles.statBox}>
            <div className={styles.statValue} style={{ fontSize: 13 }}>{course.seo.canonicalUrl || "—"}</div>
            <div className={styles.statLabel}>Canonical URL</div>
          </div>
        </div>
      </div>
    </div>
  );
}
