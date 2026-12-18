"use client";
import { useCopy } from "@/app/lib/site";

import React, { useState, useMemo, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaSearch,
  FaFilter,
  FaTimes,
  FaStar,
  FaStarHalfAlt,
  FaRegStar,
  FaClock,
  FaBook,
  FaUser,
  FaUsers,
  FaCertificate,
  FaGlobe,
  FaPlay,
  FaChevronLeft,
  FaChevronRight,
  FaHeart,
  FaRegHeart,
} from "react-icons/fa";
import { useWishlist } from "@/app/context/WishlistContext";
import { useCurrency } from "@/app/context/CurrencyContext";
import { formatPrice, type Currency } from "@/app/lib/currency";
import { getPublicCourses } from "@/app/lib/studentApi";
import styles from "./AllCourses.module.css";


interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  image: string;
  category: string;
  durationDays?: number;
  durationHours?: number;
  type: "live" | "recorded" | "live-recorded";
  level: "beginner" | "intermediate" | "advanced" | "all";
  instructor: {
    name: string;
    image: string;
  };
  rating: number;
  students: number;
  lessons: number;
  language: string;
  certificate: boolean;
  lifetimeAccess: boolean;
  price: number;
  priceUSD?: number;
  pricingStatus?: string;
  originalPrice?: number;
  originalPriceUSD?: number;
  discount?: number;
  discountUSD?: number;
  trending?: boolean;
  featured?: boolean;
  popular?: boolean;
  createdAt?: string;
  startDate?: string;
  classTime?: string;
  sessions?: number;
}

const FALLBACK_COURSE_IMG =
  "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=900&auto=format&fit=crop";

const PRICE_RANGES: Record<
  Currency,
  { label: string; min: number; max: number | null }[]
> = {
  INR: [
    { label: "Under ₹5,000", min: 0, max: 5000 },
    { label: "₹5,000–₹10,000", min: 5000, max: 10000 },
    { label: "₹10,000–₹20,000", min: 10000, max: 20000 },
    { label: "₹20,000+", min: 20000, max: null },
  ],
  USD: [
    { label: "Under $250", min: 0, max: 250 },
    { label: "$250–$500", min: 250, max: 500 },
    { label: "$500–$1,000", min: 500, max: 1000 },
    { label: "$1,000+", min: 1000, max: null },
  ],
};

const priceForCourse = (course: Course, currency: Currency) =>
  currency === "USD" ? course.priceUSD ?? 0 : course.price;

// Map API course payloads to the card shape used by this page.
const toCourseCard = (api: any): Course => {
  const price = api.price || {};
  const newPrice = api.pricing?.inr?.amount ?? api.pricing?.inr?.minAmount ?? api.pricing?.inr?.min ?? price.newPrice ?? 0;
  const oldPrice = api.pricing?.inr?.originalAmount ?? api.pricing?.inr?.maxAmount ?? api.pricing?.inr?.max ?? price.oldPrice ?? 0;
  const usdPrice = api.pricing?.usd?.amount ?? api.pricing?.usd?.minAmount ?? api.pricing?.usd?.min ?? api.priceUSD ?? 0;
  const usdOldPrice = api.pricing?.usd?.originalAmount ?? api.pricing?.usd?.maxAmount ?? api.pricing?.usd?.max ?? 0;
  const modules: any[] = api.modules || [];
  const lessons = modules.reduce(
    (n: number, m: any) => n + (m.lessons?.length || 0),
    0
  );
  const durationStr: string = api.duration || "";
  const daysMatch = durationStr.match(/(\d+)\s*day/i);
  const hoursMatch = durationStr.match(/(\d+)\s*(hour|hr)/i);
  const levelMap: Record<string, Course["level"]> = {
    beginner: "beginner",
    intermediate: "intermediate",
    advanced: "advanced",
    all: "all",
    "all levels": "all",
  };
  return {
    id: api.id,
    slug: api.slug || api.id,
    title: api.courseName || api.title || "",
    description: api.shortDescription || api.fullDescription || "",
    image: api.heroImage || api.thumbnail || FALLBACK_COURSE_IMG,
    category: api.category || "Yoga",
    durationDays: daysMatch ? parseInt(daysMatch[1], 10) : undefined,
    durationHours: hoursMatch ? parseInt(hoursMatch[1], 10) : undefined,
    type: "recorded",
    level: levelMap[(api.level || "").toLowerCase()] || "all",
    instructor: {
      name: api.instructorName || "AYM Yoga School",
      image: "",
    },
    rating: 4.5,
    students: api.studentsEnrolled || 0,
    lessons,
    language: api.language || "English",
    certificate: !!api.certification,
    lifetimeAccess: true,
    price: newPrice,
    priceUSD: usdPrice,
    pricingStatus: api.pricing?.pricingStatus || "verified",
    originalPrice: oldPrice > newPrice ? oldPrice : undefined,
    originalPriceUSD: usdOldPrice > usdPrice ? usdOldPrice : undefined,
    discount:
      oldPrice > newPrice && oldPrice > 0
        ? Math.round(((oldPrice - newPrice) / oldPrice) * 100)
        : undefined,
    discountUSD:
      usdOldPrice > usdPrice && usdOldPrice > 0
        ? Math.round(((usdOldPrice - usdPrice) / usdOldPrice) * 100)
        : undefined,
    trending: false,
    featured: false,
    popular: (api.studentsEnrolled || 0) > 0,
    createdAt: api.createdAt || "",
  };
};


// ===== MAIN COMPONENT =====
const AllCourses: React.FC = () => {
  const copy = useCopy("page:all-courses");

  const router = useRouter();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { currency } = useCurrency();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedType, setSelectedType] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState("All");
  const [selectedDuration, setSelectedDuration] = useState("All");
  const [selectedPrice, setSelectedPrice] = useState("All");
  const [selectedRating, setSelectedRating] = useState("All");
  const [sortBy, setSortBy] = useState("Most Popular");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [visibleCourses, setVisibleCourses] = useState(6);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [courseData, setCourseData] = useState<Course[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [trendingIndex, setTrendingIndex] = useState(0);
  const trendingRef = useRef<HTMLDivElement>(null);

  // Seed the search box from ?search= (used by the header search box)
  useEffect(() => {
    const term = new URLSearchParams(window.location.search).get("search");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time URL sync on mount
    if (term) setSearchTerm(term);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- price ranges are currency-specific
    setSelectedPrice("All");
  }, [currency]);

  // Lock body scroll while the preview modal is open (prevents background
  // page from scrolling behind the modal, especially on mobile full-screen mode).
  useEffect(() => {
    if (selectedCourse) {
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previousOverflow;
      };
    }
  }, [selectedCourse]);

  const categories = [
    "All",
    "Residential Teacher Training",
    "Specialized Training",
    "Online Yoga",
    "Retreats and Workshops",
    "Other Locations",
    "AYUSH and College Programmes",
  ];
  const types = ["All", "live", "recorded", "live-recorded"];
  const levels = ["All", "beginner", "intermediate", "advanced", "all"];
  const durations = [
    "All",
    "7 Days",
    "14 Days",
    "21 Days",
    "30 Days",
    "45 Days",
    "100 Hours",
    "200 Hours",
    "300 Hours",
  ];
  const prices = [
    "All",
    "Free",
    ...PRICE_RANGES[currency].map((range) => range.label),
  ];
  const ratings = ["All", "4+ Stars", "4.5+ Stars", "5 Stars"];
  const sortOptions = [
    "Most Popular",
    "Trending",
    "Newest",
    "Highest Rated",
    "Price: Low to High",
    "Price: High to Low",
  ];

  // Navigate to the course description page.
  // Using course.id here (same scheme as the home page cards) so both places
  // open the same /course/[id] details page. Swap to a different key later
  // once real dynamic data (from the API/CMS) decides the final param.
  const goToCourse = (course: Course) => {
    router.push(`/course/${course.id}`);
  };

  // Add/remove a course from the shared wishlist (used by the wishlist page too).
  const handleToggleWishlist = (course: Course) => {
    toggleWishlist({
      id: course.id,
      title: course.title,
      instructor: course.instructor.name,
      image: course.image,
      price: priceForCourse(course, currency),
      originalPrice:
        currency === "USD" ? course.originalPriceUSD : course.originalPrice,
      currency,
      rating: course.rating,
      students: course.students.toLocaleString(),
    });
  };

  useEffect(() => {
    let cancelled = false;
    getPublicCourses({ limit: 50 })
      .then((res) => {
        if (!cancelled) setCourseData((res.courses || []).map(toCourseCard));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setCoursesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Filter and sort courses
  const filteredCourses = useMemo(() => {
    let filtered = [...courseData];

    if (searchTerm) {
      filtered = filtered.filter(
        (course) =>
          course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          course.category.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (selectedCategory !== "All") {
      filtered = filtered.filter(
        (course) => course.category === selectedCategory,
      );
    }

    if (selectedType !== "All") {
      filtered = filtered.filter((course) => course.type === selectedType);
    }

    if (selectedLevel !== "All") {
      filtered = filtered.filter((course) => course.level === selectedLevel);
    }

    if (selectedDuration !== "All") {
      const durationMatch = selectedDuration.match(/(\d+)/);
      if (durationMatch) {
        const value = parseInt(durationMatch[0]);
        if (selectedDuration.includes("Hours")) {
          filtered = filtered.filter(
            (course) => course.durationHours && course.durationHours === value,
          );
        } else {
          filtered = filtered.filter(
            (course) => course.durationDays && course.durationDays === value,
          );
        }
      }
    }

    if (selectedPrice === "Free") {
      filtered = filtered.filter(
        (course) => priceForCourse(course, currency) === 0,
      );
    } else if (selectedPrice !== "All") {
      const range = PRICE_RANGES[currency].find(
        (item) => item.label === selectedPrice,
      );
      if (range) {
        filtered = filtered.filter((course) => {
          const price = priceForCourse(course, currency);
          return (
            price > 0 &&
            price >= range.min &&
            (range.max === null || price < range.max)
          );
        });
      }
    }

    if (selectedRating !== "All") {
      const minRating = parseFloat(selectedRating);
      if (!isNaN(minRating)) {
        filtered = filtered.filter((course) => course.rating >= minRating);
      }
    }

    switch (sortBy) {
      case "Most Popular":
        filtered.sort((a, b) => {
          const aRank = a.category.includes("Residential") ? 2 : priceForCourse(a, currency) > 0 ? 1 : 0;
          const bRank = b.category.includes("Residential") ? 2 : priceForCourse(b, currency) > 0 ? 1 : 0;
          if (bRank !== aRank) return bRank - aRank;
          return b.students - a.students;
        });
        break;
      case "Trending":
        filtered.sort((a, b) => (a.trending ? 1 : 0) - (b.trending ? 1 : 0));
        break;
      case "Newest":
        filtered.sort(
          (a, b) =>
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
        );
        break;
      case "Highest Rated":
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case "Price: Low to High":
        filtered.sort((a, b) => priceForCourse(a, currency) - priceForCourse(b, currency));
        break;
      case "Price: High to Low":
        filtered.sort((a, b) => priceForCourse(b, currency) - priceForCourse(a, currency));
        break;
    }

    return filtered;
  }, [
    searchTerm,
    selectedCategory,
    selectedType,
    selectedLevel,
    selectedDuration,
    selectedPrice,
    selectedRating,
    sortBy,
    courseData,
    currency,
  ]);

  const visibleFilteredCourses = useMemo(() => {
    return filteredCourses.slice(0, visibleCourses);
  }, [filteredCourses, visibleCourses]);

  const handleLoadMore = () => {
    setIsLoading(true);
    setTimeout(() => {
      setVisibleCourses((prev) => prev + 8);
      setIsLoading(false);
    }, 500);
  };

  const handleTrendingScroll = (direction: "left" | "right") => {
    const container = trendingRef.current;
    if (container) {
      const scrollAmount = 300;
      const newScroll =
        direction === "left"
          ? container.scrollLeft - scrollAmount
          : container.scrollLeft + scrollAmount;
      container.scrollTo({ left: newScroll, behavior: "smooth" });
    }
  };

  // Course Card Component
  const CourseCard = ({ course, index }: { course: Course; index: number }) => {
    const saved = isWishlisted(course.id);
    const displayPrice = priceForCourse(course, currency);
    const displayOriginal =
      currency === "USD" ? course.originalPriceUSD : course.originalPrice;
    const displayDiscount =
      currency === "USD" ? course.discountUSD : course.discount;
    const isEnquire =
      course.pricingStatus === "enquire" ||
      (!course.priceUSD && !course.price) ||
      displayPrice <= 0;

    return (
      <motion.div
        className={styles.courseCard}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: index * 0.08 }}
        whileHover={{ y: -8, transition: { duration: 0.3 } }}
        onClick={() => goToCourse(course)}
        role="link"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") goToCourse(course);
        }}
        style={{ cursor: "pointer" }}
      >
        <div className={styles.cardImage}>
          <img src={course.image || FALLBACK_COURSE_IMG} alt={course.title} loading="lazy" />

          <button
            className={styles.wishlistBtn}
            aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
            onClick={(e) => {
              e.stopPropagation();
              handleToggleWishlist(course);
            }}
          >
            {saved ? <FaHeart color="#ff7a00" /> : <FaRegHeart />}
          </button>

          <div className={styles.cardBadges}>
            {course.trending && (
              <span className={styles.badgeTrending}>{copy.text1 ?? "🔥 Trending"}</span>
            )}
            {course.popular && (
              <span className={styles.badgePopular}>{copy.text2 ?? "⭐ Popular"}</span>
            )}
            {course.featured && (
              <span className={styles.badgeFeatured}>{copy.text3 ?? "✨ Featured"}</span>
            )}
            {course.type === "live" && (
              <span className={styles.badgeLive}>{copy.text4 ?? "🔴 Live"}</span>
            )}
            {course.type === "recorded" && (
              <span className={styles.badgeRecorded}>{copy.text5 ?? "📹 Recorded"}</span>
            )}
          </div>
          <div className={styles.cardOverlay}>
            <button
              className={styles.previewBtn}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedCourse(course);
              }}
            >
              <FaPlay /> <span>{copy.text6 ?? "Preview"}</span>
            </button>
          </div>
        </div>
        <div className={styles.cardContent}>
          <div className={styles.cardCategory}>{course.category}</div>
          <h3 className={styles.cardTitle}>{course.title}</h3>
          <p className={styles.cardDescription}>{course.description}</p>
          <div className={styles.cardInstructor}>
            {course.instructor.image ? (
              <img src={course.instructor.image} alt={course.instructor.name} />
            ) : (
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: "50%",
                  background: "#fff4e8",
                  color: "#b45309",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                {(course.instructor.name || "A").charAt(0).toUpperCase()}
              </span>
            )}
            <span>{course.instructor.name}</span>
          </div>
          <div className={styles.cardRating}>
            <div className={styles.stars}>
              {[...Array(5)].map((_, i) => {
                if (i < Math.floor(course.rating)) return <FaStar key={i} />;
                if (i < Math.ceil(course.rating) && course.rating % 1 !== 0)
                  return <FaStarHalfAlt key={i} />;
                return <FaRegStar key={i} />;
              })}
            </div>
            <span className={styles.ratingValue}>{course.rating}</span>
            <span className={styles.studentCount}>
              ({course.students.toLocaleString()})
            </span>
          </div>
          <div className={styles.cardDetails}>
            <span>
              <FaClock /> {course.durationDays}d
            </span>
            <span>
              <FaBook /> {course.lessons}L
            </span>
            <span>
              <FaUser /> {course.level}
            </span>
          </div>
          <div className={styles.cardFooter}>
            <div className={styles.cardPrice}>
              {isEnquire ? (
                <span className={styles.currentPrice}>Enquire for Pricing</span>
              ) : (
                <>
                  <span className={styles.currentPrice}>
                    {formatPrice(displayPrice, currency)}
                  </span>
                  {displayOriginal && displayOriginal > displayPrice && (
                    <>
                      <span className={styles.originalPrice}>
                        {formatPrice(displayOriginal, currency)}
                      </span>
                      <span className={styles.discount}>-{displayDiscount}%</span>
                    </>
                  )}
                </>
              )}
            </div>
            <motion.button
              className={styles.viewCourseBtn}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                goToCourse(course);
              }}
            >{copy.text7 ?? "View Course"}</motion.button>
          </div>
        </div>
      </motion.div>
    );
  };

  // Section Slider Component
  const SectionSlider = ({
    title,
    subtitle,
    courses,
    badge,
  }: {
    title: string;
    subtitle?: string;
    courses: Course[];
    badge?: string;
  }) => {
    if (courses.length === 0) return null;

    return (
      <section className={styles.sliderSection}>
        <div className={styles.sliderHeader}>
          <div>
            <h2 className={styles.sliderTitle}>{title}</h2>
            {subtitle && <p className={styles.sliderSubtitle}>{subtitle}</p>}
          </div>
          {badge && <span className={styles.sliderBadge}>{badge}</span>}
        </div>
        <div className={styles.sliderContainer}>
          <button
            className={styles.sliderArrowLeft}
            onClick={() => handleTrendingScroll("left")}
          >
            <FaChevronLeft />
          </button>
          <div className={styles.sliderTrack} ref={trendingRef}>
            {courses.map((course, index) => (
              <div key={course.id} className={styles.sliderItem}>
                <CourseCard course={course} index={index} />
              </div>
            ))}
          </div>
          <button
            className={styles.sliderArrowRight}
            onClick={() => handleTrendingScroll("right")}
          >
            <FaChevronRight />
          </button>
        </div>
      </section>
    );
  };

  // Desktop Filter Section
  const FilterSection = () => (
    <div className={styles.filterSection}>
      <h4>{copy.text8 ?? "Filters"}</h4>

      <div className={styles.filterGroup}>
        <h5>{copy.text9 ?? "Category"}</h5>
        {categories.map((cat) => (
          <label key={cat} className={styles.filterOption}>
            <input
              type="radio"
              name="category"
              checked={selectedCategory === cat}
              onChange={() => setSelectedCategory(cat)}
            />
            <span>{cat}</span>
          </label>
        ))}
      </div>

      <div className={styles.filterGroup}>
        <h5>{copy.text10 ?? "Course Type"}</h5>
        {types.map((type) => (
          <label key={type} className={styles.filterOption}>
            <input
              type="radio"
              name="type"
              checked={selectedType === type}
              onChange={() => setSelectedType(type)}
            />
            <span>
              {type === "all"
                ? "All"
                : type.charAt(0).toUpperCase() + type.slice(1)}
            </span>
          </label>
        ))}
      </div>

      <div className={styles.filterGroup}>
        <h5>{copy.text11 ?? "Level"}</h5>
        {levels.map((level) => (
          <label key={level} className={styles.filterOption}>
            <input
              type="radio"
              name="level"
              checked={selectedLevel === level}
              onChange={() => setSelectedLevel(level)}
            />
            <span>
              {level === "all"
                ? "All Levels"
                : level.charAt(0).toUpperCase() + level.slice(1)}
            </span>
          </label>
        ))}
      </div>

      <div className={styles.filterGroup}>
        <h5>{copy.text12 ?? "Duration"}</h5>
        {durations.map((dur) => (
          <label key={dur} className={styles.filterOption}>
            <input
              type="radio"
              name="duration"
              checked={selectedDuration === dur}
              onChange={() => setSelectedDuration(dur)}
            />
            <span>{dur}</span>
          </label>
        ))}
      </div>

      <div className={styles.filterGroup}>
        <h5>{copy.text13 ?? "Price"}</h5>
        {prices.map((price) => (
          <label key={price} className={styles.filterOption}>
            <input
              type="radio"
              name="price"
              checked={selectedPrice === price}
              onChange={() => setSelectedPrice(price)}
            />
            <span>{price}</span>
          </label>
        ))}
      </div>

      <div className={styles.filterGroup}>
        <h5>{copy.text14 ?? "Rating"}</h5>
        {ratings.map((rating) => (
          <label key={rating} className={styles.filterOption}>
            <input
              type="radio"
              name="rating"
              checked={selectedRating === rating}
              onChange={() => setSelectedRating(rating)}
            />
            <span>{rating}</span>
          </label>
        ))}
      </div>
    </div>
  );

  // Mobile Filter Drawer
  const MobileFilterDrawer = () => (
    <AnimatePresence>
      {isFilterOpen && (
        <>
          <motion.div
            className={styles.drawerBackdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsFilterOpen(false)}
          />
          <motion.div
            className={styles.drawer}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25 }}
          >
            <div className={styles.drawerHeader}>
              <h3>{copy.text15 ?? "Filter & Sort"}</h3>
              <button onClick={() => setIsFilterOpen(false)}>
                <FaTimes />
              </button>
            </div>
            <div className={styles.drawerContent}>
              <div className={styles.filterGroup}>
                <h5>{copy.text16 ?? "Sort By"}</h5>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  {sortOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.filterGroup}>
                <h5>{copy.text17 ?? "Category"}</h5>
                <div className={styles.filterOptionsGrid}>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      className={`${styles.filterChip} ${selectedCategory === cat ? styles.active : ""}`}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.filterGroup}>
                <h5>{copy.text18 ?? "Course Type"}</h5>
                <div className={styles.filterOptionsGrid}>
                  {types.map((type) => (
                    <button
                      key={type}
                      className={`${styles.filterChip} ${selectedType === type ? styles.active : ""}`}
                      onClick={() => setSelectedType(type)}
                    >
                      {type === "all"
                        ? "All"
                        : type.charAt(0).toUpperCase() + type.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.filterGroup}>
                <h5>{copy.text19 ?? "Level"}</h5>
                <div className={styles.filterOptionsGrid}>
                  {levels.map((level) => (
                    <button
                      key={level}
                      className={`${styles.filterChip} ${selectedLevel === level ? styles.active : ""}`}
                      onClick={() => setSelectedLevel(level)}
                    >
                      {level === "all"
                        ? "All Levels"
                        : level.charAt(0).toUpperCase() + level.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.filterGroup}>
                <h5>{copy.text20 ?? "Duration"}</h5>
                <div className={styles.filterOptionsGrid}>
                  {durations.map((dur) => (
                    <button
                      key={dur}
                      className={`${styles.filterChip} ${selectedDuration === dur ? styles.active : ""}`}
                      onClick={() => setSelectedDuration(dur)}
                    >
                      {dur}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.filterGroup}>
                <h5>{copy.text21 ?? "Price"}</h5>
                <div className={styles.filterOptionsGrid}>
                  {prices.map((price) => (
                    <button
                      key={price}
                      className={`${styles.filterChip} ${selectedPrice === price ? styles.active : ""}`}
                      onClick={() => setSelectedPrice(price)}
                    >
                      {price}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.filterGroup}>
                <h5>{copy.text22 ?? "Rating"}</h5>
                <div className={styles.filterOptionsGrid}>
                  {ratings.map((rating) => (
                    <button
                      key={rating}
                      className={`${styles.filterChip} ${selectedRating === rating ? styles.active : ""}`}
                      onClick={() => setSelectedRating(rating)}
                    >
                      {rating}
                    </button>
                  ))}
                </div>
              </div>

              <button
                className={styles.applyFiltersBtn}
                onClick={() => setIsFilterOpen(false)}
              >{copy.text23 ?? "Apply Filters"}</button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  // Course Preview Modal
  const CoursePreviewModal = () => {
    const displayPrice = selectedCourse ? priceForCourse(selectedCourse, currency) : 0;
    const displayOriginal = selectedCourse
      ? currency === "USD"
        ? selectedCourse.originalPriceUSD
        : selectedCourse.originalPrice
      : undefined;
    const displayDiscount = selectedCourse
      ? currency === "USD"
        ? selectedCourse.discountUSD
        : selectedCourse.discount
      : undefined;
    const isEnquire = selectedCourse
      ? selectedCourse.pricingStatus === "enquire" ||
        (!selectedCourse.priceUSD && !selectedCourse.price) ||
        displayPrice <= 0
      : false;

    return (
    <AnimatePresence>
      {selectedCourse && (
        <>
          <motion.div
            className={styles.modalBackdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCourse(null)}
          />
          <motion.div
            className={styles.modal}
            initial={{ scale: 0.9, opacity: 0, x: "-50%", y: "-50%" }}
            animate={{ scale: 1, opacity: 1, x: "-50%", y: "-50%" }}
            exit={{ scale: 0.9, opacity: 0, x: "-50%", y: "-50%" }}
          >
            <button
              className={styles.modalClose}
              onClick={() => setSelectedCourse(null)}
            >
              <FaTimes />
            </button>
            <div className={styles.modalContent}>
              <div className={styles.modalVideo}>
                <img src={selectedCourse.image || FALLBACK_COURSE_IMG} alt={selectedCourse.title} />
                <div className={styles.modalPlayBtn}>
                  <FaPlay />
                </div>
              </div>
              <div className={styles.modalInfo}>
                <h2>{selectedCourse.title}</h2>
                <p>{selectedCourse.description}</p>
                <div className={styles.modalDetails}>
                  <div>
                    <FaUser />{copy.text24 ?? " Instructor: "}{selectedCourse.instructor.name}
                  </div>
                  <div>
                    <FaClock />{copy.text25 ?? " Duration: "}{selectedCourse.durationDays}{copy.text26 ?? " days"}</div>
                  <div>
                    <FaBook /> {selectedCourse.lessons}{copy.text27 ?? " lessons"}</div>
                  <div>
                    <FaUsers /> {selectedCourse.students.toLocaleString()}{" "}{copy.text28 ?? "students"}</div>
                  <div>
                    <FaCertificate />{" "}
                    {selectedCourse.certificate
                      ? "Certificate Included"
                      : "No Certificate"}
                  </div>
                  <div>
                    <FaGlobe /> {selectedCourse.language}
                  </div>
                </div>
                <div className={styles.modalPrice}>
                  {isEnquire ? (
                    <span className={styles.currentPrice}>Enquire for Pricing</span>
                  ) : (
                    <>
                      <span className={styles.currentPrice}>
                        {formatPrice(displayPrice, currency)}
                      </span>
                      {displayOriginal && displayOriginal > displayPrice && (
                        <>
                          <span className={styles.originalPrice}>
                            {formatPrice(displayOriginal, currency)}
                          </span>
                          <span className={styles.discount}>-{displayDiscount}%</span>
                        </>
                      )}
                    </>
                  )}
                </div>
                <div className={styles.modalActions}>
                  <button className={styles.enrollBtn}>{copy.text29 ?? "Enroll Now"}</button>
                  <button
                    className={styles.viewCourseBtn}
                    onClick={() => {
                      goToCourse(selectedCourse);
                      setSelectedCourse(null);
                    }}
                  >{copy.text30 ?? "View Full Course"}</button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
    );
  };

  return (
    <div className={styles.pageContainer}>
      {/* ===== HERO SECTION ===== */}
      <section className={styles.heroSection}>
        <motion.div
          className={styles.heroContent}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <motion.h1
            className={styles.heroTitle}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >{copy.text31 ?? "Explore Our "}<span className={styles.highlight}>{copy.text32 ?? "Yoga Courses"}</span>
          </motion.h1>
          <motion.p
            className={styles.heroDescription}
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >{copy.text33 ?? "Learn from experienced yoga teachers through structured online courses, live classes and recorded learning programs designed for every level."}</motion.p>
          <motion.div
            className={styles.heroButtons}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <button className={styles.btnPrimary}>{copy.text34 ?? "Explore Courses"}</button>
            <button className={styles.btnSecondary}>{copy.text35 ?? "Start Learning"}</button>
          </motion.div>
        </motion.div>
        <div className={styles.heroBackground}>
          <div className={styles.heroImageWrapper}>
            <img
              src={copy.src36 ?? "https://images.pexels.com/photos/3822724/pexels-photo-3822724.jpeg"}
              alt={copy.alt37 ?? "Yoga hero"}
              className={styles.heroImage}
            />
            <div className={styles.floatingCard1}>{copy.text38 ?? "🧘 200+ Courses"}</div>
            <div className={styles.floatingCard2}>{copy.text39 ?? "⭐ 4.9 Rating"}</div>
            <div className={styles.floatingCard3}>{copy.text40 ?? "🌍 Global Community"}</div>
          </div>
        </div>
      </section>

      {/* ===== SEARCH SECTION ===== */}
      <section className={styles.searchSection}>
        <div className={styles.searchContainer}>
          <h2 className={styles.searchTitle}>{copy.text41 ?? "Find the Right Yoga Course for You"}</h2>
          <div className={styles.searchBar}>
            <FaSearch className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search courses, yoga, meditation, teacher training..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
          </div>
        </div>
      </section>

      {/* ===== CATEGORY TABS ===== */}
      <section className={styles.tabsSection}>
        <div className={styles.tabsContainer}>
          {categories.map((cat) => (
            <button
              key={cat}
              className={`${styles.tab} ${selectedCategory === cat ? styles.activeTab : ""}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
              {selectedCategory === cat && (
                <motion.div
                  className={styles.tabIndicator}
                  layoutId="tabIndicator"
                  transition={{ type: "spring", duration: 0.5 }}
                />
              )}
            </button>
          ))}
        </div>
      </section>
      {/* ===== MAIN CONTENT ===== */}
      <section className={styles.mainContent}>
        {/* Desktop Filter Sidebar */}
        <aside className={styles.desktopFilters}>
          <FilterSection />
        </aside>

        {/* Course Grid */}
        <div className={styles.courseGridContainer}>
          <div className={styles.topBar}>
            <div className={styles.resultsCount}>
              <h3>{copy.text42 ?? "All Courses"}</h3>
              <span>{filteredCourses.length}{copy.text43 ?? " Courses Available"}</span>
            </div>
            <div className={styles.topBarControls}>
              <select
                className={styles.sortSelect}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                {sortOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <button
                className={styles.mobileFilterBtn}
                onClick={() => setIsFilterOpen(true)}
              >
                <FaFilter />{copy.text44 ?? " Filter"}</button>
            </div>
          </div>

          <AnimatePresence>
            <motion.div className={styles.courseGrid} layout>
              {coursesLoading && (
                <p style={{ gridColumn: "1 / -1", textAlign: "center", padding: "2rem" }}>{copy.text45 ?? "Loading courses…"}</p>
              )}
              {visibleFilteredCourses.map((course, index) => (
                <CourseCard key={course.id} course={course} index={index} />
              ))}
            </motion.div>
          </AnimatePresence>

          {visibleFilteredCourses.length < filteredCourses.length && (
            <div className={styles.loadMoreContainer}>
              <button
                className={styles.loadMoreBtn}
                onClick={handleLoadMore}
                disabled={isLoading}
              >
                {isLoading ? "Loading..." : "Load More Courses"}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ===== LMS FEATURES ===== */}
      <section className={styles.featuresSection}>
        <div className={styles.featuresContainer}>
          <motion.h2
            className={styles.featuresTitle}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >{copy.text46 ?? "Everything You Need to"}{" "}
            <span className={styles.highlight}>{copy.text47 ?? "Learn Yoga"}</span>
          </motion.h2>
          <motion.div
            className={styles.featuresGrid}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            {[
              {
                icon: "🎥",
                title: "Video Lessons",
                desc: "High-quality video content",
              },
              {
                icon: "🔴",
                title: "Live Classes",
                desc: "Interactive live sessions",
              },
              {
                icon: "📹",
                title: "Recorded Classes",
                desc: "Learn at your own pace",
              },
              {
                icon: "📊",
                title: "Progress Tracking",
                desc: "Monitor your journey",
              },
              {
                icon: "📝",
                title: "Course Materials",
                desc: "Downloadable resources",
              },
              { icon: "✅", title: "Quizzes", desc: "Test your knowledge" },
              { icon: "📋", title: "Assignments", desc: "Practice and apply" },
              { icon: "🎓", title: "Certificates", desc: "Earn recognition" },
              {
                icon: "👨‍🏫",
                title: "Instructor Support",
                desc: "Guidance when needed",
              },
              { icon: "🌍", title: "Community", desc: "Learn with others" },
              { icon: "📱", title: "Mobile Learning", desc: "Learn anywhere" },
              { icon: "♾️", title: "Lifetime Access", desc: "Access forever" },
            ].map((feature, index) => (
              <motion.div
                key={index}
                className={styles.featureCard}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                viewport={{ once: true }}
              >
                <div className={styles.featureIcon}>{feature.icon}</div>
                <h4>{feature.title}</h4>
                <p>{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== LEARNING OUTCOMES ===== */}
      <section className={styles.outcomesSection}>
        <div className={styles.outcomesContainer}>
          <motion.h2
            className={styles.outcomesTitle}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >{copy.text48 ?? "What Will "}<span className={styles.highlight}>{copy.text49 ?? "You Learn"}</span>?
          </motion.h2>
          <motion.div
            className={styles.outcomesGrid}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            {[
              "Yoga Asanas",
              "Pranayama",
              "Meditation",
              "Yoga Philosophy",
              "Anatomy",
              "Teaching Methodology",
              "Alignment",
              "Breathing Techniques",
              "Sequencing",
              "Practice Techniques",
            ].map((outcome, index) => (
              <motion.div
                key={index}
                className={styles.outcomeItem}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                viewport={{ once: true }}
              >
                <span className={styles.outcomeCheck}>✓</span>
                <span>{outcome}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== WHY AYM ===== */}
      <section className={styles.whySection}>
        <div className={styles.whyContainer}>
          <motion.h2
            className={styles.whyTitle}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >{copy.text50 ?? "Why Learn With"}{" "}
            <span className={styles.highlight}>{copy.text51 ?? "AYM Yoga School"}</span>?
          </motion.h2>
          <motion.div
            className={styles.whyGrid}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <div className={styles.whyCard}>
              <div className={styles.whyIcon}>🧘</div>
              <h4>{copy.text52 ?? "Experienced Instructors"}</h4>
              <p>{copy.text53 ?? "Learn from certified yoga teachers with years of experience."}</p>
            </div>
            <div className={styles.whyCard}>
              <div className={styles.whyIcon}>📚</div>
              <h4>{copy.text54 ?? "Authentic Education"}</h4>
              <p>{copy.text55 ?? "Rooted in traditional yoga practices and philosophies."}</p>
            </div>
            <div className={styles.whyCard}>
              <div className={styles.whyIcon}>🌍</div>
              <h4>{copy.text56 ?? "Global Community"}</h4>
              <p>{copy.text57 ?? "Connect with students from 60+ countries worldwide."}</p>
            </div>
            <div className={styles.whyCard}>
              <div className={styles.whyIcon}>🎓</div>
              <h4>{copy.text58 ?? "Certification"}</h4>
              <p>{copy.text59 ?? "Earn recognized certificates upon course completion."}</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className={styles.ctaSection}>
        <motion.div
          className={styles.ctaContainer}
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className={styles.ctaTitle}>{copy.text60 ?? "Start Your"}{" "}
            <span className={styles.highlight}>{copy.text61 ?? "Yoga Learning Journey"}</span>
          </h2>
          <p className={styles.ctaDescription}>{copy.text62 ?? "Choose a course that fits your goals, experience and schedule."}</p>
          <div className={styles.ctaButtons}>
            <button className={styles.btnPrimary}>{copy.text63 ?? "Explore Courses"}</button>
            <button className={styles.btnSecondary}>{copy.text64 ?? "Join AYM Yoga School"}</button>
          </div>
        </motion.div>
      </section>

      {/* ===== MOBILE FILTER DRAWER ===== */}
      <MobileFilterDrawer />

      {/* ===== COURSE PREVIEW MODAL ===== */}
      <CoursePreviewModal />
    </div>
  );
};

export default AllCourses;
