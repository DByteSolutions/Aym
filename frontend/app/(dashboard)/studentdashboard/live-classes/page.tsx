"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Video, Radio } from "lucide-react";
import { getMyMeetings, type Meeting } from "@/app/lib/studentApi";
import { computeLiveStatus, useNow } from "./liveStatus";
import type { LiveClassCourse } from "@/app/types/LiveClass";
import styles from "./page.module.css";

const toLiveClass = (m: Meeting) => ({
  id: m.id,
  title: m.title,
  description: m.description,
  platform: (m.platform === "zoom" ? "zoom" : "google-meet") as "zoom" | "google-meet",
  joinUrl: m.joinUrl,
  meetingId: m.meetingId,
  passcode: m.passcode,
  scheduledDate: m.scheduledDate,
  scheduledTime: m.scheduledTime,
  startDateTime: m.startDateTime || m.scheduledAt,
  durationMinutes: m.durationMinutes,
  instructor: m.instructorName,
});

export default function LiveClassesPage() {
  const [courses, setCourses] = useState<LiveClassCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const now = useNow();

  useEffect(() => {
    getMyMeetings()
      .then((meetings) => {
        const groups = new Map<string, LiveClassCourse>();
        for (const m of meetings) {
          const key = m.courseId || "general";
          if (!groups.has(key)) {
            groups.set(key, {
              id: key,
              title: m.courseTitle || "General Sessions",
              subtitle: "",
              thumbnail: "",
              liveClasses: [],
            });
          }
          groups.get(key)!.liveClasses.push(toLiveClass(m));
        }
        setCourses([...groups.values()]);
      })
      .catch(() => setCourses([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Live Classes</h1>
        <p className={styles.subtitle}>
          Join your scheduled live sessions on Zoom or Google Meet.
        </p>
      </div>

      {loading ? (
        <div className={styles.empty}>
          <p>Loading…</p>
        </div>
      ) : courses.length === 0 ? (
        <div className={styles.empty}>
          <Video size={40} />
          <p>No live classes scheduled yet.</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {courses.map((course) => {
            const liveNowCount = now
              ? course.liveClasses.filter(
                  (c) =>
                    computeLiveStatus(
                      c.startDateTime,
                      c.durationMinutes,
                      now,
                    ) === "live",
                ).length
              : 0;
            const upcomingCount = now
              ? course.liveClasses.filter(
                  (c) =>
                    computeLiveStatus(
                      c.startDateTime,
                      c.durationMinutes,
                      now,
                    ) === "upcoming",
                ).length
              : 0;

            return (
              <Link
                key={course.id}
                href={`/studentdashboard/live-classes/${course.id}`}
                className={styles.card}
              >
                <div className={styles.thumbWrap}>
                  {course.thumbnail ? (
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className={styles.thumb}
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  ) : null}
                  <div className={styles.thumbOverlay}>
                    <Video size={40} />
                  </div>
                  {liveNowCount > 0 && (
                    <span className={styles.liveNowBadge}>
                      <Radio size={12} />
                      LIVE NOW
                    </span>
                  )}
                </div>

                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{course.title}</h3>
                  {course.subtitle && (
                    <p className={styles.cardSubtitle}>{course.subtitle}</p>
                  )}

                  <div className={styles.cardMeta}>
                    <span className={styles.metaItem}>
                      {course.liveClasses.length} sessions
                    </span>
                    {upcomingCount > 0 && (
                      <span className={styles.upcomingBadge}>
                        {upcomingCount} upcoming
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
