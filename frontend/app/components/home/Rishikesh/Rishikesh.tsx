"use client";
import { useCopy } from "@/app/lib/site";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import styles from "./Rishikesh.module.css";

export default function Rishikesh() {
  const copy = useCopy("rishikesh");

  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.content}>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowLine} aria-hidden="true" />{copy.text1 ?? "Our Home"}</p>
          <h2 className={styles.title}>{copy.text2 ?? "Rooted in tradition."}<br />
            <em>{copy.text3 ?? "Open to the world."}</em>
          </h2>
          <p className={styles.text}>{copy.text4 ?? "On the banks of the Ganga in Rishikesh, AYM Yoga School has been sharing authentic yogic teachings for over two decades. Learn from resident teachers in the place where yoga has been practised for centuries."}</p>
          <Link href={copy.href5 ?? "/all-courses"} className={styles.cta}>{copy.text6 ?? "Explore our courses "}<ArrowRight size={16} />
          </Link>
        </div>

        <div className={styles.media}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={copy.src7 ?? "https://images.unsplash.com/photo-1545389336-cf46d1d13691?q=80&w=1200&auto=format&fit=crop"}
            alt={copy.alt8 ?? "Rishikesh — the yoga capital of the world"}
            className={styles.image}
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
