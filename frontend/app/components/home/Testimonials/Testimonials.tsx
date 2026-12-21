"use client";
import { revealDepth } from "../revealDepth";
import { useCopy } from "@/app/lib/site";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Pause, Play, Quote, Star } from "lucide-react";
import styles from "./Testimonials.module.css";

type Testimonial = {
  id: string;
  name: string;
  location: string;
  image: string;
  quote: string;
  rating: number | string;
  course: string;
  video?: string;
};

const originaltestimonials: Testimonial[] = [
  {
    id: "r1",
    name: "Priya Sharma",
    location: "Dehradun",
    image:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=600&auto=format&fit=crop",
    quote:
      "The live classes made all the difference — I finally got my alignment corrected in real time instead of guessing from a video.",
    rating: 5,
    course: "Hatha Foundations",
  },
  {
    id: "r2",
    name: "Vikram Mehta",
    location: "Delhi",
    image:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=600&auto=format&fit=crop",
    quote:
      "Completed the 200-hour training here. The instructors actually know your name and your practice by week two.",
    rating: 5,
    course: "200 HR Teacher Training",
  },
  {
    id: "r3",
    name: "Ananya Bhatt",
    location: "Haridwar",
    image:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=600&auto=format&fit=crop",
    quote:
      "The Ayurveda module tied everything together in a way no other yoga course I'd tried had done before.",
    rating: 4,
    course: "Ayurveda Foundations",
  },
];

type StoriesCopy = {
  testimonials?: Testimonial[];
  items?: Testimonial[];
  eyebrow?: string;
  text1?: string;
};

export default function Testimonials() {
  const copy = useCopy<StoriesCopy>("testimonials");
  const stories = copy.testimonials ?? copy.items ?? originaltestimonials;
  return stories.length ? (
    <Stories
      key={JSON.stringify(stories)}
      stories={stories}
      title={copy.text1 || copy.eyebrow || "Student Stories"}
    />
  ) : null;
}

function Portrait({ story }: { story: Testimonial }) {
  const [failed, setFailed] = useState(false);
  if (!story.image || failed) {
    return <span aria-hidden="true">{story.name?.trim().charAt(0)}</span>;
  }
  // CMS portraits can come from external media hosts.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={story.image}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

function Stories({
  stories,
  title,
}: {
  stories: Testimonial[];
  title: string;
}) {
  const section = useRef<HTMLElement>(null);
  const visible = useInView(section, { amount: "some" });
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [focused, setFocused] = useState(false);
  const count = stories.length;
  const running =
    visible &&
    count > 1 &&
    !paused &&
    !hovered &&
    !focused &&
    !playing &&
    !reduced;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setActive((active + 1) % count), 5000);
    return () => clearTimeout(timer);
  }, [active, count, running]);

  function select(index: number) {
    if (index === active) return;
    setPlaying(false);
    setActive((index + count) % count);
  }

  return (
    <section
      ref={section}
      aria-label={title}
      className={styles.section}
      onPointerEnter={(e) => setHovered(e.pointerType === "mouse")}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
    >
      <div className={styles.inner}>
        <div className={styles.header}>
          <h2 ref={revealDepth}>
            {title === "STUDENT STORIES" ? "Student Stories" : title}
          </h2>
          {count > 1 && (
            <div className={styles.controls}>
              <span>
                {String(active + 1).padStart(2, "0")} <span>/</span>{" "}
                {String(count).padStart(2, "0")}
              </span>
              <button
                type="button"
                aria-label="Previous story"
                onClick={() => select(active - 1)}
              >
                <ArrowLeft />
              </button>
              {!reduced && (
                <button
                  type="button"
                  aria-label={paused ? "Play stories" : "Pause stories"}
                  onClick={() => setPaused(!paused)}
                >
                  {paused ? <Play /> : <Pause />}
                </button>
              )}
              <button
                type="button"
                aria-label="Next story"
                onClick={() => select(active + 1)}
              >
                <ArrowRight />
              </button>
            </div>
          )}
        </div>
        {/* A shared grid reserves space for the longest story. Each portrait and
          its attribution move as a single slide, including on rapid clicks. */}
        <div
          ref={revealDepth}
          className={styles.stage}
          aria-live={running ? "off" : "polite"}
        >
          {stories.map((story, i) => {
            const rating = Math.max(
              0,
              Math.min(5, Math.round(Number(story.rating) || 0)),
            );
            return (
              <figure
                key={story.id || i}
                className={styles.slide}
                aria-hidden={i !== active}
              >
                <div className={styles.frame}>
                  <div className={styles.photo}>
                    <Portrait story={story} />
                  </div>
                </div>
                <div className={styles.content}>
                  <div className={styles.rating}>
                    <Quote aria-hidden="true" fill="currentColor" />
                    {rating > 0 && (
                      <span role="img" aria-label={rating + " out of 5 stars"}>
                        {Array.from({ length: 5 }, (_, n) => (
                          <Star
                            key={n}
                            aria-hidden="true"
                            fill={n < rating ? "currentColor" : "none"}
                          />
                        ))}
                      </span>
                    )}
                  </div>
                  {story.video && i === active && (
                    <video
                      controls
                      playsInline
                      preload="metadata"
                      src={story.video}
                      aria-label={story.name + " testimonial"}
                      onPlay={() => setPlaying(true)}
                      onPause={() => setPlaying(false)}
                      onEnded={() => setPlaying(false)}
                    />
                  )}
                  <blockquote>{story.quote}</blockquote>
                  <div className={styles.person}>
                    <strong>{story.name}</strong>
                    <span>
                      {[story.course, story.location]
                        .filter(Boolean)
                        .join("  ·  ")}
                    </span>
                  </div>
                </div>
              </figure>
            );
          })}
        </div>
        {count > 1 && (
          <div className={styles.tabs}>
            {stories.map((story, i) => (
              <button
                key={story.id || i}
                type="button"
                aria-label={"Read " + story.name + "’s story"}
                aria-current={i === active}
                onClick={() => select(i)}
              >
                <span className={styles.thumbnail}>
                  <Portrait story={story} />
                </span>
                <span>{story.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
