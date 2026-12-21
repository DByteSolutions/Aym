"use client";
import { revealDepth } from "../revealDepth";
import { useCopy } from "@/app/lib/site";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import styles from "./FreeLessons.module.css";

export default function FreeLessons() {
  const copy = useCopy("freeLessons");

  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <div ref={revealDepth} className={styles.media}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={copy.src1 ?? "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=1200&auto=format&fit=crop"}
            alt={copy.alt2 ?? "A student in a quiet meditation posture"}
            className={styles.image}
            loading="lazy"
          />
          <div className={styles.mediaBadge}>
            <Play size={14} fill="currentColor" />{copy.text3 ?? "Free forever"}</div>
        </div>

        <div className={styles.content}>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowLine} aria-hidden="true" />{copy.text4 ?? "Free Lessons"}</p>
          <h2 ref={revealDepth} className={styles.title}>{copy.text5 ?? "A little more room to breathe."}</h2>
          <p className={styles.text}>{copy.text6 ?? "Start your practice today with our free lesson library — gentle asana, breathwork and meditation sessions you can follow at your own pace, wherever you are."}</p>
          <ul className={styles.points}>
            <li>{copy.text7 ?? "Beginner-friendly guided sessions"}</li>
            <li>{copy.text8 ?? "Pranayama and relaxation practices"}</li>
            <li>{copy.text9 ?? "No signup required to begin"}</li>
          </ul>
          <Link href={copy.href10 ?? "/free-courses"} className={styles.cta}>{copy.text11 ?? "Explore free lessons "}<ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
