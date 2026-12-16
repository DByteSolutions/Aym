"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublicCourses } from "@/app/lib/studentApi";
import styles from "./ExploreCourses.module.css";

const CATEGORIES = [
  { id: "all", label: "All practices" },
  { id: "teacher-training", label: "Yoga Teacher Training" },
  { id: "ashtanga", label: "Ashtanga Yoga" },
  { id: "pranayama", label: "Pranayama" },
  { id: "meditation", label: "Meditation" },
];

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1552196563-55cd4e45efb3?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1545389336-cf46d1d13691?q=80&w=800&auto=format&fit=crop",
];

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  "teacher-training": ["teacher training", "ttc", "200", "300"],
  ashtanga: ["ashtanga"],
  pranayama: ["pranayama", "breath", "prana"],
  meditation: ["meditation", "mindfulness", "dhyana"],
};

interface PublicCourse {
  id?: string;
  slug?: string;
  courseName?: string;
  title?: string;
  category?: string;
  yogaStyle?: string;
  heroImage?: string;
  thumbnail?: string;
  price?: { newPrice?: number; oldPrice?: number };
  courseType?: string;
  instructorName?: string;
  duration?: string;
  studentsEnrolled?: number;
  level?: string;
}

function matchesCategory(course: PublicCourse, catId: string): boolean {
  if (catId === "all") return true;
  const hay = `${course.courseName || course.title || ""} ${course.category || ""} ${course.yogaStyle || ""}`.toLowerCase();
  return (CATEGORY_KEYWORDS[catId] || []).some((k) => hay.includes(k));
}

export default function ExploreCourses() {
  const [courses, setCourses] = useState<PublicCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState("all");

  useEffect(() => {
    getPublicCourses({ limit: 50, status: "active" })
      .then((res) => setCourses(res.courses || []))
      .catch(() => setCourses([]))
      .finally(() => setLoading(false));
  }, []);

  const visible = useMemo(
    () => courses.filter((c) => matchesCategory(c, activeCat)),
    [courses, activeCat]
  );

  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.head}>
          <div>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowLine} aria-hidden="true" />
              Our Courses
            </p>
            <h2 className={styles.title}>Explore our courses</h2>
            <p className={styles.subtitle}>
              Traditional teachings, modern guidance — choose a path that fits
              your practice.
            </p>
          </div>

          <nav className={styles.pills} aria-label="Course categories">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`${styles.pill} ${activeCat === cat.id ? styles.pillActive : ""}`}
                onClick={() => setActiveCat(cat.id)}
                aria-pressed={activeCat === cat.id}
              >
                {cat.label}
              </button>
            ))}
          </nav>
        </div>

        {loading ? (
          <div className={styles.grid} aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className={styles.skeleton} />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className={styles.empty}>
            <p>No courses in this category yet.</p>
            <Link href="/all-courses" className={styles.emptyLink}>
              Browse all courses <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className={styles.grid}>
            {visible.slice(0, 8).map((course, i) => {
              const img =
                course.heroImage ||
                course.thumbnail ||
                FALLBACK_IMAGES[i % FALLBACK_IMAGES.length];
              const price = course.price?.newPrice ?? 0;
              const oldPrice = course.price?.oldPrice ?? 0;
              const isFree = course.courseType === "free" || price === 0;
              const href = course.slug ? `/course/${course.slug}` : "/all-courses";
              return (
                <Link key={course.slug ?? course.id ?? i} href={href} className={styles.card}>
                  <div className={styles.cardMedia}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img}
                      alt={course.courseName || course.title || "Course"}
                      className={styles.cardImage}
                      loading="lazy"
                    />
                    <span className={styles.cardBadge}>
                      {course.category || course.level || "Yoga"}
                    </span>
                    {isFree && <span className={styles.freeTag}>Free</span>}
                  </div>
                  <div className={styles.cardBody}>
                    <h3 className={styles.cardTitle}>
                      {course.courseName || course.title || "Untitled"}
                    </h3>
                    <p className={styles.cardMeta}>
                      {course.instructorName || "AYM Yoga School"}
                      {course.duration ? ` · ${course.duration}` : ""}
                    </p>
                    <div className={styles.cardFooter}>
                      <span className={styles.price}>
                        {isFree ? (
                          "Free"
                        ) : (
                          <>
                            ₹{price.toLocaleString("en-IN")}
                            {oldPrice > price && (
                              <s className={styles.oldPrice}>
                                ₹{oldPrice.toLocaleString("en-IN")}
                              </s>
                            )}
                          </>
                        )}
                      </span>
                      <span className={styles.students}>
                        {course.studentsEnrolled
                          ? `${course.studentsEnrolled} enrolled`
                          : "Beginner friendly"}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <div className={styles.moreWrap}>
          <Link href="/all-courses" className={styles.moreLink}>
            View all courses <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
