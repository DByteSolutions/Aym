"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { WebsiteContent } from "@/app/lib/websiteContent";
import SpatialGallery from "../SpatialGallery/SpatialGallery";
import HimalayanSunrise from "./HimalayanSunrise";
import styles from "./HeroSpatial.module.css";

const fallback = [
  "ashtanga",
  "teacher",
  "studio",
  "breath",
  "rishikesh",
  "meditation",
].map((title) => ({ title, image: `/twin/${title}.webp` }));
type Hero = WebsiteContent["hero"] & {
  backgroundImage?: string;
  primaryButtonVisible?: boolean;
  secondaryButtonVisible?: boolean;
};
export default function HeroSpatial({
  content,
  autoplayEnabled = true,
}: {
  content?: Hero;
  autoplayEnabled?: boolean;
}) {
  const items = useMemo(() => {
    if (!content?.galleryItems) return fallback;
    const visible = content.galleryItems.filter(
      (item) => item.visible !== false && item.image,
    );
    // The document editor reorders the array directly. Only legacy records use numeric order.
    return content.animation
      ? visible
      : visible.sort((a, b) => a.order - b.order);
  }, [content]);
  const [expanded, setExpanded] = useState(false);
  const expand = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  function close() {
    restoreFocus.current = true;
    setExpanded(false);
  }
  useEffect(() => {
    if (!expanded) {
      if (restoreFocus.current) expand.current?.focus({ preventScroll: true });
      restoreFocus.current = false;
      return;
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [expanded]);
  const secondary = content?.secondaryButtonLink;
  const galleryLink = !secondary || secondary === "/#gallery";
  const headline = content?.headline ?? "Practice with";
  const highlight = content ? content.highlight : "purpose.";
  return (
    <section
      className={expanded ? styles.hero + " " + styles.large : styles.hero}
    >
      <div
        className={styles.landscape}
        style={
          content?.backgroundImage
            ? {
                backgroundImage:
                  "url(" +
                  JSON.stringify(content.backgroundImage) +
                  "),url(/twin/rishikesh.webp)",
              }
            : undefined
        }
      />
      <HimalayanSunrise />
      <div className={styles.content}>
        <div className={styles.copy} inert={expanded}>
          <div className={styles.kicker}>
            <span />
            {content?.eyebrow ?? "Rishikesh, India"}
          </div>
          <h1>
            {headline.split("\n").map((line, i) => (
              <span key={i}>
                {i > 0 && <br />}
                {i === 1 && !highlight ? <em>{line}</em> : line}
              </span>
            ))}
            {highlight && (
              <>
                <br />
                <em>{highlight}</em>
              </>
            )}
          </h1>
          <p>
            {content?.description ??
              "Study traditional yoga in the foothills of the Himalayas, from your first class to teacher training."}
          </p>
          <div className={styles.actions}>
            {content?.primaryButtonVisible !== false && (
              <Link
                className={styles.primary}
                href={content?.primaryButtonLink || "/all-courses"}
              >
                {content?.primaryButtonText ?? "Explore Courses"}
              </Link>
            )}
            {items.length > 0 &&
              (!galleryLink || content?.secondaryButtonVisible !== false) && (
                <button
                  type="button"
                  ref={expand}
                  className={styles.expand}
                  onClick={() => setExpanded(true)}
                >
                  <i aria-hidden="true" />
                  {(galleryLink && content?.secondaryButtonText) ||
                    "View gallery"}
                </button>
              )}
            {!galleryLink && content?.secondaryButtonVisible !== false && (
              <Link className={styles.expand} href={secondary}>
                {content?.secondaryButtonText}
              </Link>
            )}
          </div>
        </div>
        {items.length > 0 && (
          <SpatialGallery
            items={items}
            settings={content?.animation}
            enabled={autoplayEnabled}
            expanded={expanded}
          />
        )}
      </div>
      {expanded && (
        <button type="button" className={styles.close} onClick={close}>
          Close gallery
        </button>
      )}
    </section>
  );
}
