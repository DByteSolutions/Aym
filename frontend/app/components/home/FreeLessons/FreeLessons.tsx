import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import styles from "./FreeLessons.module.css";

export default function FreeLessons() {
  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.media}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=1200&auto=format&fit=crop"
            alt="A student in a quiet meditation posture"
            className={styles.image}
            loading="lazy"
          />
          <div className={styles.mediaBadge}>
            <Play size={14} fill="currentColor" />
            Free forever
          </div>
        </div>

        <div className={styles.content}>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowLine} aria-hidden="true" />
            Free Lessons
          </p>
          <h2 className={styles.title}>A little more room to breathe.</h2>
          <p className={styles.text}>
            Start your practice today with our free lesson library — gentle
            asana, breathwork and meditation sessions you can follow at your
            own pace, wherever you are.
          </p>
          <ul className={styles.points}>
            <li>Beginner-friendly guided sessions</li>
            <li>Pranayama and relaxation practices</li>
            <li>No signup required to begin</li>
          </ul>
          <Link href="/free-courses" className={styles.cta}>
            Explore free lessons <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
