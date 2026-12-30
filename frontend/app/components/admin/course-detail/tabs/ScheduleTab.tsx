import type { Course, ProgramsSection, DatesFeesSection } from "@/app/types/CourseBuilder";
import tableStyles from "@/app/components/ui/DataTable.module.css";
import styles from "../TabPanel.module.css";

interface Props {
  course: Course;
}

export default function ScheduleTab({ course }: Props) {
  const programs: Partial<ProgramsSection> = course.programs ?? {};
  const dates: Partial<DatesFeesSection> = course.dates ?? {};
  const scheduleRows = programs.scheduleRows ?? [];

  return (
    <div className={styles.panel}>
      <div className={styles.card}>
        <h4 className={styles.cardTitle}>{programs.programHeading || "Program Schedule"}</h4>
        <p className={styles.description}>{programs.programDescription}</p>
        <div className={styles.statGrid} style={{ marginTop: 12 }}>
          <div className={styles.statBox}>
            <div className={styles.statValue} style={{ fontSize: 14 }}>{dates.courseDates || "—"}</div>
            <div className={styles.statLabel}>Course Dates</div>
          </div>
          <div className={styles.statBox}>
            <div className={styles.statValue} style={{ fontSize: 14 }}>{dates.startDate || "—"}</div>
            <div className={styles.statLabel}>Start Date</div>
          </div>
          <div className={styles.statBox}>
            <div className={styles.statValue} style={{ fontSize: 14 }}>{dates.endDate || "—"}</div>
            <div className={styles.statLabel}>End Date</div>
          </div>
        </div>
      </div>

      {scheduleRows.length > 0 ? (
        <div className={styles.card}>
          <h4 className={styles.cardTitle}>Daily Schedule</h4>
          <div className={tableStyles.tableWrap}>
            <table className={tableStyles.table}>
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Activity</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {scheduleRows.map((row) => (
                  <tr key={row.id}>
                    <td style={{ fontWeight: 600 }}>{row.time}</td>
                    <td>{row.activity}</td>
                    <td style={{ color: "#888" }}>{row.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <p className={styles.emptyState}>No schedule rows added yet.</p>
      )}
    </div>
  );
}
