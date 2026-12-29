"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CalendarPlus, ClipboardList, PlusCircle, Video } from "lucide-react";
import StatCard from "@/app/components/admin/StatCard";
import type { DashboardStat } from "@/app/types/admin";
import { getInstructorDashboard, type InstructorDashboard } from "@/app/lib/instructorApi";
import { fetchMe, type AuthUser } from "@/app/lib/roleAuth";
import styles from "../admin/page.module.css"; // admin dashboard ka CSS reuse

const shortDate = (d?: string) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
    : "";

const shortTime = (d?: string) =>
  d
    ? new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
    : "";

const PLATFORM_LABEL: Record<string, string> = {
  zoom: "Zoom",
  "google-meet": "Google Meet",
  other: "Other",
};

export default function InstructorDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [data, setData] = useState<InstructorDashboard | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchMe(), getInstructorDashboard().catch(() => null)])
      .then(([u, d]) => {
        setUser(u);
        setData(d);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className={styles.container}><p className={styles.subtitle}>Loading…</p></div>;
  }

  const upcoming = data?.upcomingMeetings || [];
  const courses = data?.courses || [];
  const pendingReviews = data?.pendingReviews || [];

  const stats: DashboardStat[] = [
    { id: "1", label: "My Courses", value: data?.totalCourses ?? courses.length, icon: "courses" },
    { id: "2", label: "My Students", value: data?.totalStudents ?? 0, icon: "students" },
    { id: "3", label: "Upcoming Classes", value: data?.upcomingClasses ?? upcoming.length, icon: "batches" },
    { id: "4", label: "Classes Today", value: data?.classesToday ?? 0, icon: "batches" },
    { id: "5", label: "Assignments Created", value: data?.assignmentsCreated ?? 0, icon: "completion" },
    { id: "6", label: "Under Review", value: data?.underReview ?? 0, icon: "underReview" },
    { id: "7", label: "Revision Required", value: data?.revisionRequired ?? 0, icon: "revisionRequired" },
  ];

  const statClickHandlers: Record<string, () => void> = {
    "1": () => router.push("/instructor/courses"),
    "2": () => router.push("/instructor/students"),
    "3": () => router.push("/instructor/calendar"),
    "4": () => router.push("/instructor/calendar"),
    "5": () => router.push("/instructor/assignments"),
    "6": () => router.push("/instructor/assignments"),
    "7": () => router.push("/instructor/assignments"),
  };

  const firstCourse = courses[0];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Instructor Dashboard</h1>
          <p className={styles.subtitle}>
            Welcome, {user?.name || "Instructor"} — your classes &amp; assignments
          </p>
        </div>
      </div>

      <div className={styles.statsGrid}>
        {stats.map((s) => (
          <StatCard key={s.id} stat={s} onClick={statClickHandlers[s.id]} />
        ))}
      </div>

      <div className={styles.mainGrid}>
        <div className={styles.tableCard}>
          <div className={styles.cardHeader}>
            <h4 className={styles.sectionTitle}>My Upcoming Classes</h4>
            <button className={styles.viewAllBtn} onClick={() => router.push("/instructor/calendar")}>Open Calendar</button>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Class</th>
                  <th>Course</th>
                  <th>Platform</th>
                </tr>
              </thead>
              <tbody>
                {upcoming.slice(0, 6).map((c) => (
                  <tr key={c.id}>
                    <td className={styles.mutedCell}>{shortDate(c.scheduledAt)}</td>
                    <td>{shortTime(c.scheduledAt)}</td>
                    <td className={styles.studentCell}>{c.title}</td>
                    <td>{c.courseName}</td>
                    <td className={styles.mutedCell}>{PLATFORM_LABEL[c.platform || ""] || c.platform || ""}</td>
                  </tr>
                ))}
                {upcoming.length === 0 && (
                  <tr><td colSpan={5} className={styles.mutedCell}>No upcoming classes. Schedule one from the calendar.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className={styles.sideCard}>
          <h4 className={styles.sectionTitle}>My Courses</h4>
          <div className={styles.topCoursesList}>
            {courses.map((c: any) => {
              const thumb = c.thumbnail || c.image || "";
              const title = c.title || c.courseName || "";
              return (
                <div key={c.id || c._id} className={styles.topCourseRow}>
                  <div className={styles.topCourseThumbWrap}>
                    {thumb ? (
                      <Image src={thumb} alt={title || "Course thumbnail"} fill sizes="48px" className={styles.topCourseThumb} />
                    ) : (
                      <div className={styles.topCourseThumb} />
                    )}
                  </div>
                  <div className={styles.topCourseInfo}>
                    <span className={styles.topCourseTitle}>{title}</span>
                    <span className={styles.topCourseMeta}>{c.category || ""}</span>
                  </div>
                </div>
              );
            })}
            {courses.length === 0 && (
              <p className={styles.mutedCell}>No courses assigned yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className={styles.freeSection}>
        <div className={styles.cardHeader}>
          <h4 className={styles.sectionTitle}>
            <ClipboardList size={16} className={styles.freeIconInline} />
            Assignment Activity
          </h4>
          <button className={styles.viewAllBtn} onClick={() => router.push("/instructor/assignments")}>Manage Assignments</button>
        </div>
        <div className={styles.activityStatsGrid}>
          <div className={styles.activityStatBox}><div className={styles.activityStatValue}>{data?.submittedToday ?? 0}</div><div className={styles.activityStatLabel}>Submitted Today</div></div>
          <div className={styles.activityStatBox}><div className={styles.activityStatValue}>{data?.underReview ?? 0}</div><div className={styles.activityStatLabel}>Pending Review</div></div>
          <div className={styles.activityStatBox}><div className={styles.activityStatValue}>{data?.revisionRequired ?? 0}</div><div className={styles.activityStatLabel}>Revision Required</div></div>
          <div className={styles.activityStatBox}><div className={styles.activityStatValue}>{data?.completedToday ?? 0}</div><div className={styles.activityStatLabel}>Completed Today</div></div>
        </div>
      </div>

      <div className={styles.reviewGrid}>
        <div className={styles.sideCard}>
          <div className={styles.cardHeader}>
            <h4 className={styles.sectionTitle}>
              <ClipboardList size={16} className={styles.freeIconInline} />
              Pending Assignment Reviews
            </h4>
          </div>
          <div className={styles.pendingList}>
            {pendingReviews.map((a) => (
              <div key={a.id} className={styles.pendingRow}>
                <div className={styles.pendingInfo}>
                  <span className={styles.pendingTitle}>{a.title}</span>
                  <span className={styles.pendingMeta}>{a.student} · {a.course}</span>
                </div>
                <span className={styles.pendingTime}>{shortDate(a.submittedOn)}</span>
              </div>
            ))}
            {pendingReviews.length === 0 && (
              <p className={styles.mutedCell}>Nothing pending review.</p>
            )}
          </div>
        </div>

        <div className={styles.quickActionsCard}>
          <h4 className={styles.sectionTitle}>Quick Actions</h4>
          <div className={styles.quickActionsGrid}>
            <button className={styles.quickAction} onClick={() => router.push("/instructor/calendar")}>
              <CalendarPlus size={20} />
              Schedule Class
            </button>
            <button className={styles.quickAction} onClick={() => router.push("/instructor/calendar?new=1")}>
              <Video size={20} />
              Start Live Class
            </button>
            <button
              className={styles.quickAction}
              disabled={!firstCourse}
              onClick={() => firstCourse && router.push(`/instructor/assignments/${firstCourse.id || firstCourse._id}/new`)}
            >
              <PlusCircle size={20} />
              New Assignment
            </button>
            <button className={styles.quickAction} onClick={() => router.push("/instructor/assignments")}>
              <ClipboardList size={20} />
              All Assignments
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
