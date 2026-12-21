"use client";
import { revealDepth } from "../revealDepth";
import { useCopy } from "@/app/lib/site";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import styles from "./Rishikesh.module.css";

export default function Rishikesh() {
  const copy = useCopy("rishikesh");
  // The old stock URL is still present in saved CMS defaults.
  const legacyImage = "https://images.unsplash.com/photo-1545389336-cf46d1d13691";
  const image = copy.src7 && !copy.src7.startsWith(legacyImage)
    ? copy.src7
    : "/twin/rishikesh.webp";

  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.content}>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowLine} aria-hidden="true" />{copy.text1 ?? "Our Home"}</p>
          <h2 ref={revealDepth} className={styles.title}>{copy.text2 ?? "Rooted in tradition."}<br />
            <em>{copy.text3 ?? "Open to the world."}</em>
          </h2>
          <p className={styles.text}>{copy.text4 ?? "On the banks of the Ganga in Rishikesh, AYM Yoga School has been sharing authentic yogic teachings for over two decades. Learn from resident teachers in the place where yoga has been practised for centuries."}</p>
          <Link href={copy.href5 ?? "/all-courses"} className={styles.cta}>{copy.text6 ?? "Explore our courses "}<ArrowRight size={16} />
          </Link>
        </div>

        <div ref={revealDepth} className={styles.media}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image}
            onError={({ currentTarget }) => {
              if (currentTarget.getAttribute("src") !== "/twin/rishikesh.webp") {
                currentTarget.src = "/twin/rishikesh.webp";
              }
            }}
            alt={copy.alt8 ?? "Rishikesh — the yoga capital of the world"}
            className={styles.image}
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
