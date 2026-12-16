"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Play } from "lucide-react";
import SpatialGallery, {
  type GalleryItem,
} from "@/app/components/home/SpatialGallery/SpatialGallery";
import { getPublicCourses } from "@/app/lib/studentApi";
import styles from "./HeroSpatial.module.css";

const GALLERY_DEFS = [
  {
    id: "ttc",
    title: "Yoga Teacher Training",
    cta: "Discover course",
    practice: "Yoga Teacher Training",
    image:
      "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=900&auto=format&fit=crop",
    keywords: ["teacher training", "ttc", "200", "300"],
  },
  {
    id: "ashtanga",
    title: "Ashtanga Yoga",
    cta: "Discover course",
    practice: "Ashtanga Yoga",
    image:
      "https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=900&auto=format&fit=crop",
    keywords: ["ashtanga"],
  },
  {
    id: "pranayama",
    title: "Pranayama",
    cta: "Discover course",
    practice: "Pranayama & Breathwork",
    image:
      "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=900&auto=format&fit=crop",
    keywords: ["pranayama", "breath", "prana"],
  },
  {
    id: "meditation",
    title: "Meditation",
    cta: "Discover course",
    practice: "Meditation & Mindfulness",
    image:
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?q=80&w=900&auto=format&fit=crop",
    keywords: ["meditation", "mindfulness", "dhyana"],
  },
];

export default function HeroSpatial() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [items, setItems] = useState<GalleryItem[]>(() =>
    GALLERY_DEFS.map((d) => ({ ...d, href: "/all-courses" }))
  );

  // Resolve each gallery card to a real course when one matches
  useEffect(() => {
    let cancelled = false;
    getPublicCourses({ limit: 50 })
      .then((res) => {
        if (cancelled) return;
        const courses = res.courses || [];
        setItems(
          GALLERY_DEFS.map((d) => {
            const match = courses.find((c: { courseName?: string; title?: string; category?: string; yogaStyle?: string; slug?: string }) => {
              const hay = `${c.courseName || c.title || ""} ${c.category || ""} ${c.yogaStyle || ""}`.toLowerCase();
              return d.keywords.some((k) => hay.includes(k));
            });
            return {
              ...d,
              href: match?.slug ? `/course/${match.slug}` : "/all-courses",
            };
          })
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className={styles.hero}>
      <div className={styles.inner}>
        <div className={styles.content}>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowLine} aria-hidden="true" />
            Authentic Yoga Education
          </p>

          <h1 className={styles.headline}>
            Your journey,
            <br />
            <em>your practice.</em>
          </h1>

          <p className={styles.description}>
            Discover traditional yoga, deepen your understanding and learn at
            your own pace.
          </p>

          <div className={styles.actions}>
            <Link href="/all-courses" className={styles.primaryBtn}>
              Explore Courses
            </Link>
            <Link href="/free-courses" className={styles.secondaryBtn}>
              <Play size={14} fill="currentColor" />
              Free Lessons
            </Link>
          </div>

          <p className={styles.practiceName} aria-live="polite">
            {GALLERY_DEFS[activeIndex]?.practice}
          </p>
        </div>

        <div className={styles.galleryWrap}>
          <SpatialGallery items={items} onActiveChange={setActiveIndex} />
        </div>
      </div>

      <div className={styles.bottomBar}>
        <span className={styles.bottomLeft}>Rooted in Rishikesh, India</span>
        <span className={styles.bottomRight}>
          Move your cursor across the gallery to explore
        </span>
      </div>
    </section>
  );
}
