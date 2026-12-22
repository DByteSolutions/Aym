"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  PlayCircle,
  Star,
  Users,
  Globe,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  Smartphone,
  Captions,
  Award,
  Heart,
  Share2,
  Clock3,
  ShoppingCart,
} from "lucide-react";
import type { CourseDetail } from "@/app/types/CourseDetail";
import { useCart } from "@/app/context/CartContext";
import { useCurrency } from "@/app/context/CurrencyContext";
import { formatPrice } from "@/app/lib/currency";
import { getPublicCourse, getPublicCourses } from "@/app/lib/studentApi";
import { fetchMe } from "@/app/lib/roleAuth";
import styles from "./CourseDetailContent.module.css"; 
import { useWishlist } from "@/app/context/WishlistContext";

const includeIcon = {
  roleplay: Users,
  video: PlayCircle,
  article: FileText,
  download: Download,
  mobile: Smartphone,
  captions: Captions,
  certificate: Award,
};

type Props = {
  id: string;
  basePath: string;
};

const includeIconFor = (label: string) => {
  const l = label.toLowerCase();
  if (l.includes("certif")) return "certificate" as const;
  if (l.includes("mobile") || l.includes("app") || l.includes("tv")) return "mobile" as const;
  if (l.includes("caption") || l.includes("subtitle")) return "captions" as const;
  if (l.includes("download") || l.includes("resource") || l.includes("pdf") || l.includes("material")) return "download" as const;
  if (l.includes("live") || l.includes("session") || l.includes("video") || l.includes("lecture") || l.includes("class")) return "video" as const;
  if (l.includes("article") || l.includes("read")) return "article" as const;
  return "roleplay" as const;
};

const toCourseDetail = (c: any, related: any[] = []): CourseDetail => {
  const price = c.price || {};
  const newPrice = c.pricing?.inr?.amount ?? c.pricing?.inr?.minAmount ?? c.pricing?.inr?.min ?? price.newPrice ?? 0;
  const oldPrice = c.pricing?.inr?.originalAmount ?? c.pricing?.inr?.maxAmount ?? c.pricing?.inr?.max ?? price.oldPrice ?? 0;
  const usdPrice = c.pricing?.usd?.amount ?? c.pricing?.usd?.minAmount ?? c.pricing?.usd?.min ?? c.priceUSD ?? 0;
  const usdOldPrice = c.pricing?.usd?.originalAmount ?? c.pricing?.usd?.maxAmount ?? c.pricing?.usd?.max ?? 0;
  const highlights: string[] = (c.aims?.courseHighlights || [])
    .map((h: any) => (typeof h === "string" ? h : h?.text))
    .filter(Boolean);
  const included: string[] = c.dates?.includedInFee || [];

  return {
    id: c.id || c.slug,
    breadcrumb: [c.category || "Courses", c.courseName || c.title].filter(Boolean),
    title: c.courseName || c.title || "Course",
    subtitle: c.shortDescription || "",
    badges: c.courseType === "free" ? ["Free"] : [],
    instructor: c.instructorName || "",
    lastUpdated: c.updatedAt ? new Date(c.updatedAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : "",
    languages: c.language ? [c.language] : [],
    rating: 0,
    ratingCount: 0,
    students: c.studentsEnrolled || 0,
    thumbnail: c.thumbnail || "",
    price: newPrice,
    originalPrice: oldPrice,
    priceUSD: usdPrice,
    originalPriceUSD: usdOldPrice,
    discountPercent: oldPrice > newPrice && oldPrice > 0 ? Math.round(((oldPrice - newPrice) / oldPrice) * 100) : 0,
    subscriptionPrice: 0,
    whatYoullLearn: highlights,
    relatedTopics: c.yogaStyle ? [c.yogaStyle, c.level].filter(Boolean) : c.level ? [c.level] : [],
    includes: included.map((label: string) => ({ label, icon: includeIconFor(label) })),
    curriculum: (c.modules || []).map((m: any) => ({
      id: String(m.id || m._id),
      title: m.title,
      lectureCount: (m.lessons || []).filter((l: any) => l.status !== "draft").length,
      duration: m.duration || "",
      lectures: (m.lessons || [])
        .filter((l: any) => l.status !== "draft")
        .map((l: any) => ({
          id: String(l.id || l._id),
          title: l.title,
          duration: l.duration || "",
          type: "video" as const,
          description: l.description || "",
        })),
    })),
    requirements: [],
    description: c.fullDescription || c.shortDescription || "",
    related: related.map((r: any) => ({
      id: r.slug || r.id,
      title: r.courseName || r.title,
      thumbnail: r.thumbnail || "",
      rating: 0,
      students: r.studentsEnrolled || 0,
      hours: 0,
      updated: "",
      price: r.pricing?.inr?.amount ?? r.pricing?.inr?.minAmount ?? r.pricing?.inr?.min ?? r.price?.newPrice ?? 0,
      originalPrice: r.pricing?.inr?.originalAmount ?? r.pricing?.inr?.maxAmount ?? r.pricing?.inr?.max ?? r.price?.oldPrice ?? 0,
      priceUSD: r.pricing?.usd?.amount ?? r.pricing?.usd?.minAmount ?? r.pricing?.usd?.min ?? r.priceUSD ?? 0,
      originalPriceUSD: r.pricing?.usd?.originalAmount ?? r.pricing?.usd?.maxAmount ?? r.pricing?.usd?.max ?? 0,
    })),
    totalHours: c.duration || "",
    level: c.level,
  } as CourseDetail;
};

export default function CourseDetailContent({ id, basePath }: Props) {
  const router = useRouter();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [rawCourse, setRawCourse] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const { currency, setCurrency } = useCurrency();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [accommodationType, setAccommodationType] = useState<
    "dormitory" | "shared" | "private" | "luxury" | "course-only" | ""
  >("");
  const [batchId, setBatchId] = useState("");
  const [paymentMode, setPaymentMode] = useState<"full" | "deposit">("full");

  const [openSections, setOpenSections] = useState<Set<string>>(new Set());
  const [learnExpanded, setLearnExpanded] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const { addToCart, isInCart, openCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const c: any = await getPublicCourse(id);
        if (!c) throw new Error("not found");
        let related: any[] = [];
        try {
          const res: any = await getPublicCourses({ limit: 4 });
          related = (res.courses || []).filter((r: any) => r.id !== c.id).slice(0, 3);
        } catch {}
        if (cancelled) return;
        const detail = toCourseDetail(c, related);
        setRawCourse(c);
        setCourse(detail);
        const firstAcc = c.pricing?.accommodations?.find((a: any) => a.available !== false);
        if (firstAcc?.type) setAccommodationType(firstAcc.type);
        const firstBatch = c.batches?.find((b: any) => b.status === "available" || b.status === "limited" || b.status === "open" || b.status === "filling-fast");
        if (firstBatch?.id) setBatchId(firstBatch.id);
        if (detail.curriculum[0]) {
          setOpenSections(new Set([detail.curriculum[0].id]));
        }
      } catch {
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    fetchMe()
      .then((u) => {
        if (!cancelled) setIsLoggedIn(!!u);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.headerBand}>
          <div className={styles.headerInner}>
            <p className={styles.subtitle}>Loading course…</p>
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !course) {
    return (
      <div className={styles.page}>
        <div className={styles.headerBand}>
          <div className={styles.headerInner}>
            <h1 className={styles.title}>Course not found</h1>
            <p className={styles.subtitle}>
              We couldn&apos;t find a course matching that link. It may have
              been moved or removed.
            </p>
            <button
              className={styles.enrollBtn}
              onClick={() => router.push("/")}
            >
              Back to courses
            </button>
          </div>
        </div>
      </div>
    );
  }

  const toggleSection = (sectionId: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      next.has(sectionId) ? next.delete(sectionId) : next.add(sectionId);
      return next;
    });
  };

  const totalLectures = course.curriculum.reduce(
    (sum, s) => sum + s.lectureCount,
    0,
  );
  const learnItems = learnExpanded
    ? course.whatYoullLearn
    : course.whatYoullLearn.slice(0, 4);
  const alreadyInCart = isInCart(course.id);
  const isDashboardContext = basePath.includes("studentdashboard");
  const heroImage = isDashboardContext
    ? ""
    : rawCourse?.heroImage || rawCourse?.thumbnail || course.thumbnail || "";

  const accommodations: any[] = (rawCourse?.pricing?.accommodations || []).filter(
    (a: any) => a.available !== false,
  );
  const batches: any[] = rawCourse?.batches || [];
  const policy =
    rawCourse?.paymentPolicy && typeof rawCourse.paymentPolicy === "object"
      ? rawCourse.paymentPolicy
      : null;
  const selectedAccObj = accommodations.find((a) => a.type === accommodationType) || null;
  const selectedBatchObj = batches.find((b) => b.id === batchId) || null;
  const isEnquire =
    rawCourse?.pricing?.pricingStatus === "enquire" ||
    rawCourse?.bookingAvailable === false;
  const resolvedCourseFee =
    currency === "USD"
      ? selectedAccObj?.priceUSD ?? selectedAccObj?.usd ?? rawCourse?.pricing?.usd?.amount ?? rawCourse?.pricing?.usd?.minAmount ?? rawCourse?.pricing?.usd?.min ?? rawCourse?.priceUSD ?? 0
      : selectedAccObj?.priceINR ?? selectedAccObj?.inr ?? rawCourse?.pricing?.inr?.amount ?? rawCourse?.pricing?.inr?.minAmount ?? rawCourse?.pricing?.inr?.min ?? course.price ?? 0;
  const resolvedOriginalFee =
    currency === "USD"
      ? rawCourse?.pricing?.usd?.originalAmount || rawCourse?.pricing?.usd?.maxAmount || rawCourse?.pricing?.usd?.amount || 0
      : rawCourse?.pricing?.inr?.originalAmount || rawCourse?.pricing?.inr?.maxAmount || course.originalPrice || 0;
  const displayDiscountPercent =
    resolvedOriginalFee > resolvedCourseFee && resolvedOriginalFee > 0
      ? Math.round(((resolvedOriginalFee - resolvedCourseFee) / resolvedOriginalFee) * 100)
      : 0;
  const depositFee =
    paymentMode === "deposit" && policy?.allowAdvanceDeposit
      ? currency === "USD"
        ? policy.depositAmountUSD || 0
        : policy.depositAmountINR || 0
      : 0;
  const payableAmount =
    paymentMode === "deposit" && depositFee > 0
      ? Math.min(depositFee, resolvedCourseFee || depositFee)
      : resolvedCourseFee;

  const handleAddToCart = () => {
    if (alreadyInCart || isEnquire || payableAmount <= 0) return;
    addToCart({
      id: course.id,
      title: course.title,
      instructor: course.instructor,
      price: payableAmount,
      originalPrice:
        currency === "USD"
          ? resolvedOriginalFee || course.originalPriceUSD
          : resolvedOriginalFee || course.originalPrice,
      currency,
      accommodationType: (accommodationType || undefined) as any,
      accommodationLabel: selectedAccObj?.label || "",
      batchId: batchId || undefined,
      batchLabel: selectedBatchObj?.label || "",
      paymentMode,
    });
  };

  const handleEnrollNow = () => {
    if (isDashboardContext) {
      router.push(`/studentdashboard/learn/${course.id}`);
      return;
    }
    if (alreadyInCart) {
      openCart();
    } else {
      handleAddToCart();
    }
  };

  return (
    <div className={styles.page}>
      {/* Header band */}
      <div
        className={`${styles.headerBand} ${!isDashboardContext ? styles.headerBandPublic : ""} ${heroImage ? styles.headerBandHero : ""}`}
        style={
          heroImage
            ? {
                backgroundImage: `linear-gradient(rgba(12, 8, 6, 0.62), rgba(12, 8, 6, 0.62)), url(${heroImage})`,
              }
            : undefined
        }
      >
        <div className={styles.headerInner}>
          <div className={styles.breadcrumb}>
            {course.breadcrumb.map((crumb, i) => (
              <span key={crumb}>
                <a className={styles.crumbLink}>{crumb}</a>
                {i < course.breadcrumb.length - 1 && (
                  <span className={styles.crumbSep}>›</span>
                )}
              </span>
            ))}
          </div>

          <h1 className={styles.title}>{course.title}</h1>
          <p className={styles.subtitle}>{course.subtitle}</p>

          <div className={styles.badgeRow}>
            {course.badges.map((b) => (
              <span key={b} className={styles.badge}>
                {b}
              </span>
            ))}
          </div>

          <p className={styles.instructorLine}>
            Created by <a className={styles.crumbLink}>{course.instructor}</a>
          </p>

          <div className={styles.metaRow}>
            <span className={styles.metaItem}>
              <Calendar size={14} /> Last updated {course.lastUpdated}
            </span>
            <span className={styles.metaItem}>
              <Globe size={14} /> {course.languages.join(", ")}
            </span>
          </div>
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.mainCol}>
          {/* Rating strip */}
          <div className={styles.ratingStrip}>
            <span className={styles.ratingScore}>{course.rating}</span>
            <span className={styles.stars}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  fill={i < Math.round(course.rating) ? "#ff7a00" : "none"}
                  color="#ff7a00"
                />
              ))}
            </span>
            <a className={styles.ratingCount}>
              {course.ratingCount.toLocaleString()} ratings
            </a>
            <span className={styles.studentsCount}>
              <Users size={14} /> {course.students.toLocaleString()} learners
            </span>
          </div>

          {/* What you'll learn */}
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>What you&apos;ll learn</h3>
            <div className={styles.learnGrid}>
              {learnItems.map((item) => (
                <div key={item} className={styles.learnItem}>
                  <Check size={16} className={styles.checkIcon} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
            {course.whatYoullLearn.length > 4 && (
              <button
                className={styles.showMoreBtn}
                onClick={() => setLearnExpanded((v) => !v)}
              >
                {learnExpanded ? "Show less" : "Show more"}
                {learnExpanded ? (
                  <ChevronUp size={14} />
                ) : (
                  <ChevronDown size={14} />
                )}
              </button>
            )}
          </div>

          {/* Related topics */}
          <div className={styles.topicsRow}>
            {course.relatedTopics.map((t) => (
              <span key={t} className={styles.topicPill}>
                {t}
              </span>
            ))}
          </div>

          {/* This course includes */}
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>This course includes</h3>
            <div className={styles.includesGrid}>
              {course.includes.map(({ label, icon }) => {
                const Icon = includeIcon[icon];
                return (
                  <div key={label} className={styles.includeItem}>
                    <Icon size={16} />
                    <span>{label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Course content / curriculum */}
          <div className={styles.panel}>
            <div className={styles.curriculumHeader}>
              <h3 className={styles.panelTitle}>Course content</h3>
              <button
                className={styles.linkBtn}
                onClick={() =>
                  setOpenSections(
                    openSections.size === course.curriculum.length
                      ? new Set()
                      : new Set(course.curriculum.map((s) => s.id)),
                  )
                }
              >
                {openSections.size === course.curriculum.length
                  ? "Collapse all"
                  : "Expand all"}
              </button>
            </div>
            <p className={styles.curriculumMeta}>
              {course.curriculum.length} modules • {totalLectures} lectures •{" "}
              {course.curriculum.reduce((sum, s) => {
                const [h, m] = s.duration.match(/\d+/g)?.map(Number) ?? [0, 0];
                return sum + h * 60 + m;
              }, 0) > 0
                ? "hands-on training"
                : ""}
            </p>

            <div className={styles.accordion}>
              {course.curriculum.map((section) => {
                const isOpen = openSections.has(section.id);
                return (
                  <div key={section.id} className={styles.accordionSection}>
                    <button
                      className={styles.accordionHead}
                      onClick={() => toggleSection(section.id)}
                    >
                      <span className={styles.accordionHeadLeft}>
                        {isOpen ? (
                          <ChevronUp size={16} />
                        ) : (
                          <ChevronDown size={16} />
                        )}
                        <span className={styles.accordionTitle}>
                          {section.title}
                        </span>
                      </span>
                      <span className={styles.accordionMeta}>
                        {section.lectureCount} lectures • {section.duration}
                      </span>
                    </button>
                    {isOpen && (
                      <div className={styles.lectureList}>
                        {section.lectures.map((lecture) => (
                          <div key={lecture.id} className={styles.lectureRow}>
                            <PlayCircle
                              size={15}
                              className={styles.lectureIcon}
                            />
                            <span className={styles.lectureTitle}>
                              {lecture.title}
                            </span>
                            {lecture.preview && (
                              <span className={styles.previewTag}>Preview</span>
                            )}
                            <span className={styles.lectureDuration}>
                              {lecture.duration}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Requirements */}
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Requirements</h3>
            <ul className={styles.plainList}>
              {course.requirements.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>

          {/* Description */}
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Description</h3>
            <div
              className={`${styles.description} ${descExpanded ? "" : styles.clamped}`}
            >
              {course.description.split("\n\n").map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            <button
              className={styles.showMoreBtn}
              onClick={() => setDescExpanded((v) => !v)}
            >
              {descExpanded ? "Show less" : "Show more"}
              {descExpanded ? (
                <ChevronUp size={14} />
              ) : (
                <ChevronDown size={14} />
              )}
            </button>
          </div>

          {/* Instructor */}
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Instructor</h3>
            <div className={styles.instructorCard}>
              <div className={styles.instructorAvatar}>
                {course.instructor
                  .split(" ")
                  .map((w) => w[0])
                  .join("")}
              </div>
              <div>
                <a className={styles.instructorName}>{course.instructor}</a>
                <p className={styles.instructorRole}>
                  Yoga Teacher &amp; Wellness Coach
                </p>
              </div>
            </div>
          </div>

          {/* Students also bought */}
          {course.related.length > 0 && (
            <div className={styles.panel}>
              <h3 className={styles.panelTitle}>Students also bought</h3>
              <div className={styles.relatedList}>
                {course.related.map((r) => {
                  const relatedPrice = currency === "USD" ? r.priceUSD ?? 0 : r.price;
                  const relatedOriginal = currency === "USD" ? r.originalPriceUSD ?? 0 : r.originalPrice;
                  return (
                  <div
                    key={r.id}
                    className={styles.relatedRow}
                    onClick={() => router.push(`${basePath}/${r.id}`)}
                    style={{ cursor: "pointer" }}
                  >
                    <div className={styles.relatedThumb} />
                    <div className={styles.relatedInfo}>
                      <h4 className={styles.relatedTitle}>{r.title}</h4>
                      <div className={styles.relatedMeta}>
                        {r.badge && (
                          <span className={styles.miniBadge}>{r.badge}</span>
                        )}
                        <span className={styles.relatedRating}>
                          <Star size={12} fill="#ff7a00" color="#ff7a00" />{" "}
                          {r.rating}
                        </span>
                        <span>{r.students.toLocaleString()}</span>
                        <span>
                          <Clock3 size={12} /> {r.hours} hours
                        </span>
                        <span>Updated {r.updated}</span>
                      </div>
                    </div>
                    <div className={styles.relatedPrice}>
                      <span className={styles.priceNow}>
                        {formatPrice(relatedPrice, currency)}
                      </span>
                      {relatedOriginal > relatedPrice && (
                        <span className={styles.priceOld}>
                          {formatPrice(relatedOriginal, currency)}
                        </span>
                      )}
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Sticky purchase sidebar */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarCard}>
            <div className={styles.previewThumb}>
              <PlayCircle size={44} className={styles.previewPlay} />
              <span className={styles.previewLabel}>Preview this course</span>
            </div>

            {isEnquire || (!resolvedCourseFee && rawCourse?.courseType !== "free") ? (
              <div style={{ padding: "12px 0" }}>
                <p style={{ fontSize: 18, fontWeight: 700, color: "#1f2937", margin: "0 0 6px" }}>
                  Enquire for Pricing
                </p>
                <p style={{ fontSize: 13, color: "#6b7280", margin: "0 0 12px" }}>
                  Fee schedule for this programme requires admissions confirmation.
                </p>
                <button
                  className={styles.enrollBtn}
                  onClick={() => router.push("/contact-us")}
                >
                  Enquire Now
                </button>
              </div>
            ) : (
              <>
                {!isLoggedIn && (
                <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
                  {(["INR", "USD"] as const).map((cur) => (
                    <button
                      key={cur}
                      type="button"
                      onClick={() => setCurrency(cur)}
                      style={{
                        flex: 1,
                        padding: "6px 10px",
                        borderRadius: 8,
                        border: currency === cur ? "1.5px solid #ff7a00" : "1px solid #e5e7eb",
                        background: currency === cur ? "#fff4e8" : "#fff",
                        color: currency === cur ? "#b45309" : "#4b5563",
                        fontWeight: 600,
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                    >
                      {cur === "INR" ? "₹ INR (Domestic)" : "$ USD (International)"}
                    </button>
                  ))}
                </div>
                )}

                {accommodations.length > 0 && (
                  <div style={{ marginBottom: 10 }}>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                      Accommodation
                    </label>
                    <select
                      value={accommodationType}
                      onChange={(e) => setAccommodationType(e.target.value as any)}
                      style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13 }}
                    >
                      {accommodations.map((a) => (
                        <option key={a.type} value={a.type}>
                          {a.label || a.type}{" "}
                          {currency === "USD"
                            ? (a.priceUSD ?? a.usd) ? `(${formatPrice(a.priceUSD ?? a.usd, "USD")})` : "(USD N/A)"
                            : (a.priceINR ?? a.inr) ? `(${formatPrice(a.priceINR ?? a.inr, "INR")})` : "(INR N/A)"}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {batches.length > 0 && (
                  <div style={{ marginBottom: 10 }}>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                      Select Batch
                    </label>
                    <select
                      value={batchId}
                      onChange={(e) => setBatchId(e.target.value)}
                      style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 13 }}
                    >
                      {batches.map((b) => (
                        <option key={b.id} value={b.id} disabled={b.status === "full" || b.status === "closed"}>
                          {b.label || `${b.startDate} – ${b.endDate}`} ({b.status})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {policy?.allowAdvanceDeposit && (
                  <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
                    <button
                      type="button"
                      onClick={() => setPaymentMode("full")}
                      style={{
                        flex: 1,
                        padding: "6px 8px",
                        borderRadius: 8,
                        border: paymentMode === "full" ? "1.5px solid #2f5d50" : "1px solid #e5e7eb",
                        background: paymentMode === "full" ? "#ecfdf5" : "#fff",
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Full Fee
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMode("deposit")}
                      style={{
                        flex: 1,
                        padding: "6px 8px",
                        borderRadius: 8,
                        border: paymentMode === "deposit" ? "1.5px solid #2f5d50" : "1px solid #e5e7eb",
                        background: paymentMode === "deposit" ? "#ecfdf5" : "#fff",
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Reserve ({currency === "USD" ? formatPrice(policy.depositAmountUSD, "USD") : formatPrice(policy.depositAmountINR, "INR")})
                    </button>
                  </div>
                )}

                <div className={styles.priceBlock}>
                  <span className={styles.priceNowBig}>
                    {payableAmount > 0
                      ? formatPrice(payableAmount, currency)
                      : "Enquire for Pricing"}
                  </span>
                  {paymentMode === "deposit" && resolvedCourseFee > payableAmount && (
                    <span style={{ fontSize: 12, color: "#4b5563" }}>
                      of {formatPrice(resolvedCourseFee, currency)} total
                    </span>
                  )}
                  {paymentMode === "full" && resolvedOriginalFee > resolvedCourseFee && (
                    <>
                      <span className={styles.priceOldBig}>
                        {formatPrice(resolvedOriginalFee, currency)}
                      </span>
                      <span className={styles.discountTag}>
                        {displayDiscountPercent}% off
                      </span>
                    </>
                  )}
                </div>

                {policy?.balanceDuePolicy && (
                  <p style={{ fontSize: 12, color: "#6b7280", margin: "0 0 10px", lineHeight: 1.4 }}>
                    {policy.balanceDuePolicy}
                  </p>
                )}

                <button
                  className={styles.enrollBtn}
                  onClick={handleEnrollNow}
                  disabled={payableAmount <= 0}
                >
                  {isDashboardContext ? "Continue Learning" : paymentMode === "deposit" ? "Reserve Seat" : "Enroll Now"}
                </button>
                <button
                  className={styles.cartBtn}
                  onClick={handleAddToCart}
                  disabled={alreadyInCart || payableAmount <= 0}
                >
                  <ShoppingCart size={15} />
                  {alreadyInCart ? "Added to Cart" : "Add to Cart"}
                </button>
              </>
            )}

            <div className={styles.sidebarActions}>
              {/* <button className={styles.iconTextBtn}>
                <Heart size={14} /> Wishlist
              </button> */}
              <button
                className={styles.iconTextBtn}
                onClick={() =>
                  toggleWishlist({
                    id: course.id,
                    title: course.title,
                    instructor: course.instructor,
                    image: course.thumbnail,
                    price: resolvedCourseFee || payableAmount,
                    originalPrice:
                      currency === "USD"
                        ? resolvedOriginalFee || course.originalPriceUSD
                        : resolvedOriginalFee || course.originalPrice,
                    currency,
                    rating: course.rating,
                    students: String(course.students),
                  })
                }
              >
                <Heart
                  size={14}
                  fill={isWishlisted(course.id) ? "#ff7a00" : "none"}
                />{" "}
                Wishlist
              </button>
              <button className={styles.iconTextBtn}>
                <Share2 size={14} /> Share
              </button>
            </div>

            <ul className={styles.includesMini}>
              {course.includes.slice(0, 4).map(({ label, icon }) => {
                const Icon = includeIcon[icon];
                return (
                  <li key={label}>
                    <Icon size={14} />
                    <span>{label}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>

      {/* Mobile-only sticky purchase bar */}
      <div className={styles.mobileActionBar}>
        <div className={styles.mobileActionPrice}>
          <span className={styles.mobileActionNow}>
            {payableAmount > 0 ? formatPrice(payableAmount, currency) : "Enquire"}
          </span>
          {resolvedOriginalFee > resolvedCourseFee && (
            <span className={styles.mobileActionOld}>
              {formatPrice(resolvedOriginalFee, currency)}
            </span>
          )}
        </div>
        <button
          className={styles.mobileEnrollBtn}
          onClick={handleAddToCart}
          disabled={alreadyInCart}
        >
          {alreadyInCart ? "Added to Cart" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}
