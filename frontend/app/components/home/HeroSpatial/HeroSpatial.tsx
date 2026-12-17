"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Play } from "lucide-react";
import SpatialGallery, {
  type GalleryItem,
} from "@/app/components/home/SpatialGallery/SpatialGallery";
import { getPublicCourses } from "@/app/lib/studentApi";
import type { GalleryItem as WebsiteGalleryItem } from "@/app/lib/websiteContent";
import styles from "./HeroSpatial.module.css";

interface HeroContent {
  animation?: import("@/app/lib/websiteContent").AnimationSettings;
  highlight?: string;
  backgroundImage?: string;
  eyebrow: string;
  headline: string;
  description: string;
  primaryButtonText: string;
  primaryButtonLink: string;
  primaryButtonVisible?: boolean;
  secondaryButtonText: string;
  secondaryButtonLink: string;
  secondaryButtonVisible?: boolean;
  bottomLeftText: string;
  bottomRightText: string;
  galleryItems: WebsiteGalleryItem[];
}

const DEFAULT_GALLERY_DEFS: WebsiteGalleryItem[] = [
  {
    order: 0,
    href: "/all-courses",
    id: "ttc",
    title: "Yoga Teacher Training",
    cta: "Discover course",
    practice: "Yoga Teacher Training",
    image:
      "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=900&auto=format&fit=crop",
    keywords: ["teacher training", "ttc", "200", "300"],
  },
  {
    order: 0,
    href: "/all-courses",
    id: "ashtanga",
    title: "Ashtanga Yoga",
    cta: "Discover course",
    practice: "Ashtanga Yoga",
    image:
      "https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=900&auto=format&fit=crop",
    keywords: ["ashtanga"],
  },
  {
    order: 0,
    href: "/all-courses",
    id: "pranayama",
    title: "Pranayama",
    cta: "Discover course",
    practice: "Pranayama & Breathwork",
    image:
      "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=900&auto=format&fit=crop",
    keywords: ["pranayama", "breath", "prana"],
  },
  {
    order: 0,
    href: "/all-courses",
    id: "meditation",
    title: "Meditation",
    cta: "Discover course",
    practice: "Meditation & Mindfulness",
    image:
      "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?q=80&w=900&auto=format&fit=crop",
    keywords: ["meditation", "mindfulness", "dhyana"],
  },
];

export default function HeroSpatial({
  content,
  autoplayEnabled = true,
}: {
  content?: HeroContent;
  autoplayEnabled?: boolean;
}) {
  const [activeIndex, setActiveIndex] = useState(
    content?.animation?.initial ?? 0,
  );
  const galleryDefs = (content?.galleryItems || DEFAULT_GALLERY_DEFS)
    .filter((item) => item.visible !== false)
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const [items, setItems] = useState<GalleryItem[]>(() =>
    galleryDefs.map((d) => ({
      ...d,
      id: d.id,
      title: d.title,
      cta: d.cta,
      practice: d.practice,
      image: d.image,
      keywords: d.keywords || [],
      href: d.href || "/all-courses",
    })),
  );

  // Resolve each gallery card to a real course when one matches
  useEffect(() => {
    let cancelled = false;
    getPublicCourses({ limit: 50 })
      .then((res) => {
        if (cancelled) return;
        const courses = res.courses || [];
        setItems(
          galleryDefs.map((d) => {
            const match = courses.find(
              (c: {
                courseName?: string;
                title?: string;
                category?: string;
                yogaStyle?: string;
                slug?: string;
              }) => {
                const hay =
                  `${c.courseName || c.title || ""} ${c.category || ""} ${c.yogaStyle || ""}`.toLowerCase();
                return (d.keywords || []).some((k) => hay.includes(k));
              },
            );
            return {
              ...d,
              id: d.id,
              title: d.title,
              cta: d.cta,
              practice: d.practice,
              image: d.image,
              keywords: d.keywords || [],
              href:
                d.href && d.href !== "/all-courses"
                  ? d.href
                  : match?.slug
                    ? `/course/${match.slug}`
                    : d.href || "/all-courses",
            };
          }),
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [galleryDefs]);

  // Use content from API or fallback to defaults
  const eyebrow = content?.eyebrow || "Authentic Yoga Education";
  const headline = content?.headline || "Your journey, your practice.";
  const description =
    content?.description ||
    "Discover traditional yoga, deepen your understanding and learn at your own pace.";
  const primaryButtonText = content?.primaryButtonText || "Explore Courses";
  const primaryButtonLink = content?.primaryButtonLink || "/all-courses";
  const secondaryButtonText = content?.secondaryButtonText || "Free Lessons";
  const secondaryButtonLink = content?.secondaryButtonLink || "/free-courses";
  const bottomLeftText =
    content?.bottomLeftText || "Rooted in Rishikesh, India";
  const bottomRightText =
    content?.bottomRightText ||
    "Move your cursor across the gallery to explore";

  const showPrimary = content?.primaryButtonVisible !== false;
  const showSecondary = content?.secondaryButtonVisible !== false;

  return (
    <section
      className={styles.hero}
      style={
        content?.backgroundImage
          ? {
              backgroundImage: `linear-gradient(120deg, rgba(255,253,248,0.92), rgba(249,240,230,0.88)), url(${content.backgroundImage})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : undefined
      }
    >
      <div className={styles.inner}>
        <div className={styles.content}>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowLine} aria-hidden="true" />
            {eyebrow}
          </p>

          <h1 className={styles.headline}>
            {headline.split("\n").map((line, i) => (
              <span key={i}>
                {i === 1 ? <em>{line}</em> : line}
                {i < headline.split("\n").length - 1 && <br />}
              </span>
            ))}
            {content?.highlight && <em> {content.highlight}</em>}
          </h1>

          <p className={styles.description}>{description}</p>

          {(showPrimary || showSecondary) && (
            <div className={styles.actions}>
              {showPrimary && (
                <Link href={primaryButtonLink} className={styles.primaryBtn}>
                  {primaryButtonText}
                </Link>
              )}
              {showSecondary && (
                <Link href={secondaryButtonLink} className={styles.secondaryBtn}>
                  <Play size={14} fill="currentColor" />
                  {secondaryButtonText}
                </Link>
              )}
            </div>
          )}

          <p className={styles.practiceName} aria-live="polite">
            {galleryDefs[activeIndex]?.practice}
          </p>
        </div>

        <div className={styles.galleryWrap}>
          {items.length > 0 && (
            <SpatialGallery
              settings={content?.animation}
              items={items}
              onActiveChange={setActiveIndex}
              autoplayEnabled={autoplayEnabled}
            />
          )}
        </div>
      </div>

      <div className={styles.bottomBar}>
        <span className={styles.bottomLeft}>{bottomLeftText}</span>
        <span className={styles.bottomRight}>{bottomRightText}</span>
      </div>
    </section>
  );
}
