"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import StatCard from "@/app/components/admin/StatCard";
import { getDashboard, type AdminDashboard } from "@/app/lib/adminApi";
import type {
  DashboardStat,
  RecentEnrollment,
  TopCourse,
  FreeCourse,
  PendingAssignment,
  CalendarEvent,
  AdminActivity,
  AssignmentActivity,
} from "@/app/types/admin";
import styles from "./page.module.css";
import {
  PlusCircle,
  UserPlus,
  Wallet,
  Star,
  Gift,
  ClipboardList,
  CalendarDays,
  Video,
} from "lucide-react";

const FALLBACK_THUMBNAIL =
  "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400";

const ACTIVITY_TYPES: AdminActivity["type"][] = [
  "enrollment",
  "completion",
  "payment",
  "instructor",
  "review",
  "free",
];

function formatActivityTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function buildStats(s: AdminDashboard["stats"]): DashboardStat[] {
  return [
    { id: "1", label: "Total Courses", value: s.totalCourses, icon: "courses" },
    { id: "2", label: "Free Courses", value: s.freeCourses, icon: "free" },
    { id: "3", label: "Total Students", value: s.totalStudents, icon: "students" },
    {
      id: "4",
      label: "Total Earnings",
      value: `₹${s.totalEarnings.toLocaleString("en-IN")}`,
      icon: "earnings",
    },
    { id: "5", label: "Instructors", value: s.totalInstructors, icon: "instructors" },
    { id: "6", label: "Avg. Completion", value: `${s.avgCompletion}%`, icon: "completion" },
    { id: "7", label: "Active Batches", value: s.activeBatches, icon: "batches" },
    { id: "8", label: "Free → Paid Rate", value: `${s.freeToPaidRate}%`, icon: "free" },
    { id: "9", label: "Pending Reviews", value: s.pendingReviews, icon: "completion" },
    {
      id: "10",
      label: "Assignments Under Review",
      value: s.assignmentsUnderReview,
      icon: "underReview",
    },
    { id: "11", label: "Revision Required", value: s.revisionRequired, icon: "revisionRequired" },
  ];
}

const statRoutes: Record<string, string> = {
  "1": "/admin/courses",        // Total Courses
  "2": "/admin/free-courses",   // Free Courses
  "3": "/admin/students",       // Total Students
  "4": "/admin/payments",       // Total Earnings
  "5": "/admin/instructors",    // Instructors
  "6": "/admin/students",       // Avg. Completion
  "7": "/admin/calendar",       // Active Batches
  "8": "/admin/free-courses",   // Free → Paid Rate
  "9": "/admin/assignments",    // Pending Reviews
  "10": "/admin/assignments",   // Assignments Under Review
  "11": "/admin/assignments",   // Revision Required
};

const activityColor: Record<AdminActivity["type"], string> = {
  enrollment: "#ff7a00",
  payment: "#4caf50",
  completion: "#2196f3",
  instructor: "#9c27b0",
  review: "#ffb400",
  free: "#00b894",
};

const statusStyle: Record<RecentEnrollment["status"], string> = {
  paid: "paidBadge",
  pending: "pendingBadge",
  refunded: "refundedBadge",
};

const eventTypeStyle: Record<CalendarEvent["type"], string> = {
  "live-class": "eventLive",
  "deadline": "eventDeadline",
  "batch-start": "eventBatch",
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [range, setRange] = useState<"week" | "month" | "year">("month");
  const [dash, setDash] = useState<AdminDashboard | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  useEffect(() => {
    let active = true;
    getDashboard()
      .then((data) => {
        if (active) setDash(data);
      })
      .catch((err) => {
        if (active)
          setLoadError(err instanceof Error ? err.message : "Could not load dashboard");
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = dash ? buildStats(dash.stats) : [];

  const assignmentActivity: AssignmentActivity = {
    submittedToday: 0,
    pendingReview: dash?.stats.pendingReviews ?? 0,
    revisionRequired: dash?.stats.revisionRequired ?? 0,
    completedToday: 0,
  };

  const recentEnrollments = (dash?.recentEnrollments ?? []) as RecentEnrollment[];

  const topCourses: TopCourse[] = (dash?.topCourses ?? []).map((c) => ({
    id: c._id,
    title: c.title,
    thumbnail: c.thumbnail || FALLBACK_THUMBNAIL,
    studentsCount: 0,
    earnings: 0,
    rating: 0,
  }));

  const freeCourses: FreeCourse[] = (dash?.freeCoursesList ?? []).map((c) => ({
    id: c._id,
    title: c.title,
    thumbnail: c.thumbnail || FALLBACK_THUMBNAIL,
    studentsCount: 0,
    conversionRate: 0,
  }));

  const pendingAssignments = (dash?.pendingAssignments ?? []) as PendingAssignment[];
  const upcomingEvents = (dash?.upcomingEvents ?? []) as CalendarEvent[];

  const activity: AdminActivity[] = (dash?.activity ?? []).map((a) => ({
    id: a.id,
    message: a.message,
    time: formatActivityTime(a.time),
    type: ACTIVITY_TYPES.includes(a.type as AdminActivity["type"])
      ? (a.type as AdminActivity["type"])
      : "instructor",
  }));

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.subtitle}>{today} — overview &amp; performance</p>
        </div>
        <div className={styles.rangeTabs}>
          {(["week", "month", "year"] as const).map((r) => (
            <button
              key={r}
              className={`${styles.rangeTab} ${range === r ? styles.rangeActive : ""}`}
              onClick={() => setRange(r)}
            >
              {r === "week" ? "This Week" : r === "month" ? "This Month" : "This Year"}
            </button>
          ))}
        </div>
      </div>

      {loadError && <p className={styles.loadError}>{loadError}</p>}

      <div className={styles.statsGrid}>
        {stats.map((s) => (
          <StatCard
            key={s.id}
            stat={s}
            onClick={statRoutes[s.id] ? () => router.push(statRoutes[s.id]) : undefined}
          />
        ))}
      </div>

      <div className={styles.mainGrid}>
        <div className={styles.tableCard}>
          <div className={styles.cardHeader}>
            <h4 className={styles.sectionTitle}>Recent Enrollments</h4>
            <button className={styles.viewAllBtn} onClick={() => router.push("/admin/payments")}>View All</button>
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentEnrollments.map((e) => (
                  <tr key={e.id}>
                    <td className={styles.studentCell}>{e.studentName}</td>
                    <td>{e.courseTitle}</td>
                    <td className={styles.mutedCell}>{e.enrolledOn}</td>
                    <td>₹{e.amount.toLocaleString("en-IN")}</td>
                    <td>
                      <span className={`${styles.badge} ${styles[statusStyle[e.status]]}`}>
                        {e.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.mobileEnrollList}>
            {recentEnrollments.map((e) => (
              <div key={e.id} className={styles.mobileEnrollCard}>
                <div className={styles.mobileEnrollTop}>
                  <span className={styles.mobileEnrollName}>{e.studentName}</span>
                  <span className={`${styles.badge} ${styles[statusStyle[e.status]]}`}>
                    {e.status}
                  </span>
                </div>
                <div className={styles.mobileEnrollCourse}>{e.courseTitle}</div>
                <div className={styles.mobileEnrollBottom}>
                  <span>{e.enrolledOn}</span>
                  <span className={styles.mobileEnrollAmount}>
                    ₹{e.amount.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.sideCard}>
          <h4 className={styles.sectionTitle}>Top Performing Courses</h4>
          <div className={styles.topCoursesList}>
            {topCourses.map((c) => (
              <div key={c.id} className={styles.topCourseRow}>
                <div className={styles.topCourseThumbWrap}>
                  <Image
                    src={c.thumbnail}
                    alt={c.title}
                    fill
                    sizes="48px"
                    className={styles.topCourseThumb}
                  />
                </div>
                <div className={styles.topCourseInfo}>
                  <span className={styles.topCourseTitle}>{c.title}</span>
                  <span className={styles.topCourseMeta}>
                    {c.studentsCount} students · ₹{(c.earnings / 1000).toFixed(0)}k
                  </span>
                </div>
                <span className={styles.topCourseRating}>
                  <Star size={12} fill="#ff7a00" color="#ff7a00" />
                  {c.rating}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.freeSection}>
        <div className={styles.cardHeader}>
          <h4 className={styles.sectionTitle}>
            <Gift size={16} className={styles.freeIconInline} />
            Free Courses Performance
          </h4>
          <button className={styles.viewAllBtn} onClick={() => router.push("/admin/free-courses")}>Manage Free Courses</button>
        </div>
        <div className={styles.freeGrid}>
          {freeCourses.map((c) => (
            <div key={c.id} className={styles.freeCard}>
              <div className={styles.freeThumbWrap}>
                <Image
                  src={c.thumbnail}
                  alt={c.title}
                  fill
                  sizes="(max-width: 480px) 100vw, 220px"
                  className={styles.freeThumb}
                />
                <span className={styles.freeBadge}>Free</span>
              </div>
              <div className={styles.freeInfo}>
                <span className={styles.freeTitle}>{c.title}</span>
                <div className={styles.freeStatsRow}>
                  <span>{c.studentsCount} enrolled</span>
                  <span className={styles.freeConversion}>
                    {c.conversionRate}% upgraded to paid
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.freeSection}>
        <div className={styles.cardHeader}>
          <h4 className={styles.sectionTitle}>
            <ClipboardList size={16} className={styles.freeIconInline} />
            Assignment Activity
          </h4>
          <button className={styles.viewAllBtn} onClick={() => router.push("/admin/assignments")}>Manage Assignments</button>
        </div>
        <div className={styles.activityStatsGrid}>
          <div className={styles.activityStatBox}>
            <div className={styles.activityStatValue}>{assignmentActivity.submittedToday}</div>
            <div className={styles.activityStatLabel}>Submitted Today</div>
          </div>
          <div className={styles.activityStatBox}>
            <div className={styles.activityStatValue}>{assignmentActivity.pendingReview}</div>
            <div className={styles.activityStatLabel}>Pending Review</div>
          </div>
          <div className={styles.activityStatBox}>
            <div className={styles.activityStatValue}>{assignmentActivity.revisionRequired}</div>
            <div className={styles.activityStatLabel}>Revision Required</div>
          </div>
          <div className={styles.activityStatBox}>
            <div className={styles.activityStatValue}>{assignmentActivity.completedToday}</div>
            <div className={styles.activityStatLabel}>Completed Today</div>
          </div>
        </div>
      </div>

      <div className={styles.reviewGrid}>
        <div className={styles.sideCard}>
          <div className={styles.cardHeader}>
            <h4 className={styles.sectionTitle}>
              <ClipboardList size={16} className={styles.freeIconInline} />
              Pending Assignment Reviews
            </h4>
            <button className={styles.viewAllBtn} onClick={() => router.push("/admin/assignments")}>View All</button>
          </div>
          <div className={styles.pendingList}>
            {pendingAssignments.map((a) => (
              <div key={a.id} className={styles.pendingRow}>
                <div className={styles.pendingInfo}>
                  <span className={styles.pendingTitle}>{a.assignmentTitle}</span>
                  <span className={styles.pendingMeta}>
                    {a.studentName} · {a.courseTitle}
                  </span>
                </div>
                <span className={styles.pendingTime}>{a.submittedOn}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.sideCard}>
          <div className={styles.cardHeader}>
            <h4 className={styles.sectionTitle}>
              <CalendarDays size={16} className={styles.freeIconInline} />
              Upcoming Calendar
            </h4>
            <button className={styles.viewAllBtn} onClick={() => router.push("/admin/calendar")}>Open Calendar</button>
          </div>
          <div className={styles.eventsList}>
            {upcomingEvents.map((e) => (
              <div key={e.id} className={styles.eventRow}>
                <div className={styles.eventDateBox}>
                  <span className={styles.eventDay}>{e.date.split(" ")[0]}</span>
                  <span className={styles.eventMonth}>{e.date.split(" ")[1]}</span>
                </div>
                <div className={styles.eventInfo}>
                  <span className={styles.eventTitle}>{e.title}</span>
                  <span className={styles.eventTime}>{e.time}</span>
                </div>
                <span className={`${styles.eventTag} ${styles[eventTypeStyle[e.type]]}`} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.bottomGrid}>
        <div className={styles.activityCard}>
          <h4 className={styles.sectionTitle}>Recent Activity</h4>
          <div className={styles.activityList}>
            {activity.map((a) => (
              <div key={a.id} className={styles.activityRow}>
                <span
                  className={styles.activityDot}
                  style={{ background: activityColor[a.type] }}
                />
                <span className={styles.activityMsg}>{a.message}</span>
                <span className={styles.activityTime}>{a.time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.quickActionsCard}>
          <h4 className={styles.sectionTitle}>Quick Actions</h4>
          <div className={styles.quickActionsGrid}>
            <button className={styles.quickAction} onClick={() => router.push("/admin/courses/new")}>
              <PlusCircle size={20} />
              Add Course
            </button>
            <button className={styles.quickAction} onClick={() => router.push("/admin/free-courses/new")}>
              <Gift size={20} />
              Add Free Course
            </button>
            <button className={styles.quickAction} onClick={() => router.push("/admin/instructors")}>
              <UserPlus size={20} />
              Add Instructor
            </button>
            <button className={styles.quickAction} onClick={() => router.push("/admin/payments")}>
              <Wallet size={20} />
              Payments
            </button>
            <button className={styles.quickAction} onClick={() => router.push("/admin/calendar?new=1")}>
              <Video size={20} />
              Start Live Class
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}