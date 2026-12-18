"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import ProgressBar from "@/app/components/ui/ProgressBar";
import CourseDemoModal, {
  DemoModalCourse,
} from "@/app/components/CourseDemoModal/CourseDemoModal";
import {
  Lock,
  TrendingUp,
  Sparkles,
  Users,
  Filter,
  ChevronDown,
  X,
  Clock,
  BookOpen,
  PlayCircle,
} from "lucide-react";
import {
  getEnrollments,
  getMyMeetings,
  getPublicCourses,
  type Enrollment,
  type Meeting,
} from "@/app/lib/studentApi";
import { fetchMe, type AuthUser } from "@/app/lib/roleAuth";
import { FALLBACK_THUMBNAIL } from "@/app/data/dashboard";
import styles from "./page.module.css";

type AnyCourse = Record<string, unknown> & {
  id: string;
  title: string;
  instructor: string;
  thumbnail: string;
};

interface EnrolledCard {
  id: string;
  title: string;
  instructor: string;
  thumbnail: string;
  progress: number;
  status: string;
  isEnrolled: boolean;
  courseId: string;
}

interface TrendingCard {
  id: string;
  title: string;
  instructor: string;
  thumbnail: string;
  rating: number;
  students: number;
  level: string;
  isEnrolled: boolean;
  slug: string;
  isFree?: boolean;
  price?: number;
  originalPrice?: number;
  priceUSD?: number;
  originalPriceUSD?: number;
}

export default function DashboardPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [enrolled, setEnrolled] = useState<EnrolledCard[]>([]);
  const [recommended, setRecommended] = useState<TrendingCard[]>([]);
  const [trending, setTrending] = useState<TrendingCard[]>([]);
  const [upcomingMeeting, setUpcomingMeeting] = useState<Meeting | null>(null);
  const [activity, setActivity] = useState<{ id: string; text: string; time: string; color: string }[]>([]);
  const [loading, setLoading] = useState(true);

  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [demoCourse, setDemoCourse] = useState<DemoModalCourse | null>(null);

  useEffect(() => {
    Promise.all([
      fetchMe(),
      getEnrollments().catch(() => []),
      getMyMeetings("upcoming").catch(() => []),
      getPublicCourses({ limit: 3 }).catch(() => ({ courses: [] })),
      getPublicCourses({ limit: 6 }).catch(() => ({ courses: [] })),
    ])
      .then(([me, enrollments, meetings, recRes, trendRes]) => {
        setUser(me);

        const enrolledCards: EnrolledCard[] = (enrollments as Enrollment[]).map((e) => ({
          id: e.course?.id || e.courseId || e.id,
          courseId: e.courseId || e.course?.id || "",
          title: e.course?.courseName || e.course?.title || "Course",
          instructor: e.course?.instructorName || "",
          thumbnail: e.course?.thumbnail || "",
          progress: e.progressPercent || 0,
          status: e.status,
          isEnrolled: true,
        }));
        setEnrolled(enrolledCards);

        setUpcomingMeeting(meetings[0] || null);

        const toCard = (c: any): TrendingCard => ({
          id: c.id || c.slug,
          slug: c.slug || "",
          title: c.courseName || c.title,
          instructor: c.instructorName || "",
          thumbnail: c.thumbnail || "",
          rating: 0,
          students: c.studentsEnrolled || 0,
          level: c.level || "",
          isEnrolled: enrolledCards.some(
            (ec) => ec.courseId === c.id || ec.id === c.id || ec.id === c.slug,
          ),
          isFree: c.courseType === "free",
          price: c.pricing?.inr?.amount ?? c.pricing?.inr?.minAmount ?? c.price?.newPrice ?? 0,
          originalPrice: c.pricing?.inr?.originalAmount ?? c.pricing?.inr?.maxAmount ?? c.price?.oldPrice ?? 0,
          priceUSD: c.pricing?.usd?.amount ?? c.pricing?.usd?.minAmount ?? c.priceUSD ?? 0,
          originalPriceUSD: c.pricing?.usd?.originalAmount ?? c.pricing?.usd?.maxAmount ?? 0,
        });

        setRecommended(((recRes as any).courses || []).map(toCard));
        setTrending(((trendRes as any).courses || []).map(toCard));

        setActivity(
          enrolledCards.slice(0, 6).map((e, i) => ({
            id: String(i),
            text: `Enrolled in ${e.title}`,
            time: e.status === "completed" ? "Completed" : `${e.progress}% complete`,
            color: e.status === "completed" ? "#22c55e" : "#ff7a00",
          })),
        );
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredTrending = trending.filter((course) => {
    const matchesLevel =
      selectedLevel === "all" || course.level === selectedLevel;
    const matchesSearch =
      course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.instructor.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesLevel && matchesSearch;
  });

  const currentCourse = enrolled.find((c) => c.progress < 100) || enrolled[0];
  const completedCount = enrolled.filter((c) => c.status === "completed").length;

  const openDemo = (course: AnyCourse) => {
    setDemoCourse({
      id: course.id,
      title: course.title,
      instructor: course.instructor,
      thumbnail: course.thumbnail,
      level: course.level as string | undefined,
      rating: course.rating as number | undefined,
      students: course.students as number | undefined,
      isFree: (course.isFree as boolean | undefined) ?? false,
      price: course.price as number | undefined,
      originalPrice: course.originalPrice as number | undefined,
      priceUSD: course.priceUSD as number | undefined,
      originalPriceUSD: course.originalPriceUSD as number | undefined,
      demoVideoUrl: course.demoVideoUrl as string | undefined,
      overview: course.overview as string | undefined,
    });
  };

  const courseLink = (c: TrendingCard) => c.slug || c.id;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>
            Welcome back{user?.name ? `, ${user.name.split(" ")[0]}` : ""}! 👋
          </h1>
          <p className={styles.subtitle}>Stay consistent, stay mindful.</p>
        </div>
        <div className={styles.headerStats}>
          <div className={styles.statBadge}>
            <span className={styles.statValue}>{enrolled.length}</span>
            <span className={styles.statLabel}>Active Courses</span>
          </div>
          <div className={styles.statBadge}>
            <span className={styles.statValue}>{completedCount}</span>
            <span className={styles.statLabel}>Completed</span>
          </div>
        </div>
      </div>

      <div className={styles.topGrid}>
        <div className={styles.card}>
          <span className={styles.cardLabel}>Current Course</span>
          {currentCourse ? (
            <>
              <h3 className={styles.courseName}>{currentCourse.title}</h3>
              <ProgressBar value={currentCourse.progress} />
              <div className={styles.progressRow}>
                <span>{currentCourse.progress}% Complete</span>
              </div>
              <Link href={`/studentdashboard/learn/${currentCourse.courseId || currentCourse.id}`}>
                <button className={styles.primaryBtn}>Continue Learning</button>
              </Link>
            </>
          ) : (
            <>
              <h3 className={styles.courseName}>No courses yet</h3>
              <p className={styles.meta}>Explore courses to get started.</p>
              <Link href="/all-courses">
                <button className={styles.primaryBtn}>Browse Courses</button>
              </Link>
            </>
          )}
        </div>

        <div className={styles.card}>
          <span className={styles.cardLabel}>Upcoming Live Class</span>
          {upcomingMeeting ? (
            <>
              <h3 className={styles.courseName}>{upcomingMeeting.title}</h3>
              <p className={styles.meta}>By {upcomingMeeting.instructorName || "Instructor"}</p>
              <p className={styles.meta}>
                {upcomingMeeting.scheduledDate}
                {upcomingMeeting.scheduledTime ? `, ${upcomingMeeting.scheduledTime}` : ""}
                {upcomingMeeting.durationMinutes ? ` · ${upcomingMeeting.durationMinutes} min` : ""}
              </p>
              <div className={styles.rowBtns}>
                <a href={upcomingMeeting.joinUrl} target="_blank" rel="noopener noreferrer">
                  <button className={styles.primaryBtn}>Join Class</button>
                </a>
                <Link href="/studentdashboard/live-classes">
                  <button className={styles.linkBtn}>View Full Schedule</button>
                </Link>
              </div>
            </>
          ) : (
            <>
              <h3 className={styles.courseName}>No upcoming classes</h3>
              <p className={styles.meta}>Check the live classes schedule.</p>
              <Link href="/studentdashboard/live-classes">
                <button className={styles.linkBtn}>View Schedule</button>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Recommended Courses */}
      <div className={styles.recommendedSection}>
        <div className={styles.sectionHeader}>
          <h4 className={styles.sectionTitle}>
            <Sparkles size={18} className={styles.sectionIcon} />
            Recommended For You
          </h4>
          <span className={styles.sectionSubtitle}>Explore new courses</span>
        </div>
        <div className={styles.courseGrid}>
          {recommended.map((course) => (
            <div key={course.id} className={styles.courseCard}>
              <div className={styles.courseThumbnail}>
                <Image
                  src={course.thumbnail || FALLBACK_THUMBNAIL}
                  alt={course.title}
                  fill
                  className={styles.thumbnailImage}
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = FALLBACK_THUMBNAIL;
                  }}
                />
                {!course.isEnrolled && (
                  <div className={styles.lockBadge}>
                    <Lock size={14} />
                    <span>Not Enrolled</span>
                  </div>
                )}
              </div>
              <div className={styles.courseInfo}>
                <h4 className={styles.courseCardTitle}>{course.title}</h4>
                <p className={styles.courseCardInstructor}>{course.instructor}</p>
                <div className={styles.courseMeta}>
                  <span className={styles.metaItem}>
                    <Users size={12} />
                    {course.students.toLocaleString()} students
                  </span>
                  {course.level && (
                    <span className={styles.metaItem}>
                      <BookOpen size={12} />
                      {course.level}
                    </span>
                  )}
                </div>
                <div className={styles.courseActions}>
                  <button
                    className={styles.demoBtn}
                    onClick={() => openDemo(course as unknown as AnyCourse)}
                  >
                    <PlayCircle size={14} />
                    Demo Class
                  </button>
                  <Link
                    href={`/studentdashboard/course-description/${courseLink(course)}`}
                    className={styles.viewBtnLink}
                  >
                    <button className={styles.viewBtn}>View Course</button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trending Courses with Filters */}
      <div className={styles.trendingSection}>
        <div className={styles.sectionHeader}>
          <h4 className={styles.sectionTitle}>
            <TrendingUp size={18} className={styles.sectionIcon} />
            Trending Courses
          </h4>
          <button
            className={styles.filterToggle}
            onClick={() => setFilterOpen(!filterOpen)}
          >
            <Filter size={16} />
            Filters
            <ChevronDown
              size={14}
              className={filterOpen ? styles.rotate : ""}
            />
          </button>
        </div>

        {filterOpen && (
          <div className={styles.filterPanel}>
            <div className={styles.filterRow}>
              <input
                type="text"
                placeholder="Search courses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
              <div className={styles.filterGroup}>
                <span className={styles.filterLabel}>Level:</span>
                <div className={styles.filterButtons}>
                  {["all", "beginner", "intermediate", "advanced"].map(
                    (level) => (
                      <button
                        key={level}
                        className={`${styles.filterBtn} ${
                          selectedLevel === level ? styles.activeFilter : ""
                        }`}
                        onClick={() => setSelectedLevel(level)}
                      >
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </button>
                    ),
                  )}
                </div>
              </div>
              {(searchTerm || selectedLevel !== "all") && (
                <button
                  className={styles.clearFilters}
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedLevel("all");
                  }}
                >
                  <X size={14} />
                  Clear
                </button>
              )}
            </div>
          </div>
        )}

        <div className={styles.courseGrid}>
          {filteredTrending.length === 0 ? (
            <p className={styles.noResults}>No courses match your filters</p>
          ) : (
            filteredTrending.map((course) => (
              <div key={course.id} className={styles.courseCard}>
                <div className={styles.courseThumbnail}>
                  <Image
                    src={course.thumbnail || FALLBACK_THUMBNAIL}
                    alt={course.title}
                    fill
                    className={styles.thumbnailImage}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = FALLBACK_THUMBNAIL;
                    }}
                  />
                  <div className={styles.trendingBadge}>
                    <TrendingUp size={12} />
                    Trending
                  </div>
                  {!course.isEnrolled && (
                    <div className={styles.lockBadge}>
                      <Lock size={14} />
                      <span>Not Enrolled</span>
                    </div>
                  )}
                </div>
                <div className={styles.courseInfo}>
                  <h4 className={styles.courseCardTitle}>{course.title}</h4>
                  <p className={styles.courseCardInstructor}>
                    {course.instructor}
                  </p>
                  <div className={styles.courseMeta}>
                    <span className={styles.students}>
                      <Users size={14} />
                      {course.students.toLocaleString()}
                    </span>
                    {course.level && (
                      <span className={styles.level}>{course.level}</span>
                    )}
                  </div>
                  <div className={styles.courseActions}>
                    <button
                      className={styles.demoBtn}
                      onClick={() => openDemo(course as unknown as AnyCourse)}
                    >
                      <PlayCircle size={14} />
                      Demo Class
                    </button>
                    <Link
                      href={`/studentdashboard/course-description/${courseLink(course)}`}
                      className={styles.viewBtnLink}
                    >
                      <button className={styles.viewBtn}>View Course</button>
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className={styles.activitySection}>
        <h4 className={styles.sectionTitle}>Recent Activity</h4>
        <div className={styles.activityCard}>
          {loading ? (
            <div className={styles.activityRow}>
              <span>Loading…</span>
            </div>
          ) : activity.length === 0 ? (
            <div className={styles.activityRow}>
              <span>No activity yet — enroll in a course to get started.</span>
            </div>
          ) : (
            activity.map((item) => (
              <div key={item.id} className={styles.activityRow}>
                <span
                  className={styles.activityDot}
                  style={{ background: item.color }}
                />
                <span>{item.text}</span>
                <span className={styles.activityTime}>{item.time}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <CourseDemoModal
        course={demoCourse}
        onClose={() => setDemoCourse(null)}
      />
    </div>
  );
}
