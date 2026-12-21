"use client";
import { revealDepth } from "../revealDepth";
import { useCopy } from "@/app/lib/site";


import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPublicCourses } from "@/app/lib/studentApi";
import { useCurrency } from "@/app/context/CurrencyContext";
import { formatPrice } from "@/app/lib/currency";
import styles from "./ExploreCourses.module.css";

const CATEGORIES = [
  { id: "all", label: "All programmes" },
  { id: "residential", label: "Residential TTC" },
  { id: "specialized", label: "Specialized TTC" },
  { id: "online", label: "Online Yoga" },
  { id: "retreats", label: "Retreats & Workshops" },
  { id: "ayush", label: "AYUSH & College" },
];

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1552196563-55cd4e45efb3?q=80&w=800&auto=format&fit=crop",
  "/twin/studio.webp",
];

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  residential: ["residential teacher training", "100 hour", "200 hour yoga teacher", "300 hour yoga teacher", "500 hour yoga teacher"],
  specialized: ["specialized training", "kundalini", "prenatal", "ayurveda teacher training", "hatha yoga teacher", "ashtanga vinyasa"],
  online: ["online yoga", "live online", "recorded"],
  retreats: ["retreat", "sound healing", "holidays", "inner awakening", "meditation"],
  ayush: ["ayush", "college", "diploma", "m.a.", "certificate course"],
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
  priceUSD?: number;
  pricing?: {
    pricingStatus?: string;
    inr?: { amount?: number; minAmount?: number; originalAmount?: number; maxAmount?: number; label?: string };
    usd?: { amount?: number; minAmount?: number; originalAmount?: number; maxAmount?: number; label?: string };
  };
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
  const copy = useCopy("exploreCourses");
  const { currency } = useCurrency();

  const [courses, setCourses] = useState<PublicCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState("all");

  useEffect(() => {
    getPublicCourses({ limit: 50, status: "active" })
      .then((res) => setCourses(res.courses || []))
      .catch(() => setCourses([]))
      .finally(() => setLoading(false));
  }, []);

  const visible = useMemo(() => {
    const filtered = courses.filter((c) => matchesCategory(c, activeCat));
    const priceOf = (course: PublicCourse) => {
      if (currency === "USD") {
        return course.pricing?.usd?.amount ?? course.pricing?.usd?.minAmount ?? course.priceUSD ?? 0;
      }
      return course.pricing?.inr?.amount ?? course.pricing?.inr?.minAmount ?? course.price?.newPrice ?? 0;
    };
    return [...filtered].sort((a, b) => {
      const aIsRes = (a.category || "").includes("Residential") ? 2 : priceOf(a) > 0 ? 1 : 0;
      const bIsRes = (b.category || "").includes("Residential") ? 2 : priceOf(b) > 0 ? 1 : 0;
      return bIsRes - aIsRes;
    });
  }, [courses, activeCat, currency]);

  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.head}>
          <div>
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowLine} aria-hidden="true" />{copy.text1 ?? "Our Courses"}</p>
            <h2 ref={revealDepth} className={styles.title}>{copy.text2 ?? "Explore our courses"}</h2>
            <p className={styles.subtitle}>{copy.text3 ?? "Traditional teachings, modern guidance — choose a path that fits your practice."}</p>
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
            <p>{copy.text4 ?? "No courses in this category yet."}</p>
            <Link href={copy.href5 ?? "/all-courses"} className={styles.emptyLink}>{copy.text6 ?? "Browse all courses "}<ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className={styles.grid}>
            {visible.slice(0, 8).map((course, i) => {
              const img =
                course.heroImage ||
                course.thumbnail ||
                FALLBACK_IMAGES[i % FALLBACK_IMAGES.length];
              const inrPrice = course.pricing?.inr?.amount ?? course.pricing?.inr?.minAmount ?? course.price?.newPrice ?? 0;
              const usdPrice = course.pricing?.usd?.amount ?? course.pricing?.usd?.minAmount ?? course.priceUSD ?? 0;
              const inrOldPrice = course.pricing?.inr?.originalAmount ?? course.pricing?.inr?.maxAmount ?? course.price?.oldPrice ?? 0;
              const usdOldPrice = course.pricing?.usd?.originalAmount ?? course.pricing?.usd?.maxAmount ?? 0;
              const price = currency === "USD" ? usdPrice : inrPrice;
              const oldPrice = currency === "USD" ? usdOldPrice : inrOldPrice;
              const isFree = course.courseType === "free";
              const isEnquire = !isFree && (course.pricing?.pricingStatus === "enquire" || (inrPrice === 0 && usdPrice === 0) || price <= 0);
              const href = course.slug ? `/course/${course.slug}` : "/all-courses";
              return (
                <Link key={course.slug ?? course.id ?? i} href={href} ref={revealDepth} className={styles.card}>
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
                    {isFree && <span className={styles.freeTag}>{copy.text7 ?? "Free"}</span>}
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
                        ) : isEnquire ? (
                          "Enquire for Pricing"
                        ) : (
                          <>
                            {formatPrice(price, currency)}
                            {oldPrice > price && (
                              <s className={styles.oldPrice}>
                                {formatPrice(oldPrice, currency)}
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
          <Link href={copy.href8 ?? "/all-courses"} className={styles.moreLink}>{copy.text9 ?? "View all courses "}<ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
