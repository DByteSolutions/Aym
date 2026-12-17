"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import styles from "./SpatialGallery.module.css";

export interface GalleryItem {
  alt?: string;
  scene?: number;
  focalX?: number;
  focalY?: number;
  id: string;
  title: string;
  cta: string;
  image: string;
  href: string;
}

type Slot = "center" | "left" | "right" | "hidden";

const AUTOPLAY_MS = 3000;
const HOVER_INTENT_MS = 320;
const HOVER_INTENT_PX = 38;
const SELECT_LOCK_MS = 1850;
const PARALLAX_X = 3.5;
const PARALLAX_Y = 2.5;
const DRAG_THRESHOLD = 48;

/* Slot layout per active index: [left, center, right, hidden] */
function slotsFor(active: number, count: number): Slot[] {
  const slots: Slot[] = new Array(count).fill("hidden");
  slots[active] = "center";
  if (count === 1) return slots;
  slots[(active - 1 + count) % count] = "left";
  slots[(active + 1) % count] = "right";
  return slots;
}

interface Props {
  settings?: import("@/app/lib/websiteContent").AnimationSettings;
  items: GalleryItem[];
  onActiveChange?: (index: number) => void;
  autoplayEnabled?: boolean;
}

export default function SpatialGallery({
  items,
  onActiveChange,
  settings,
  autoplayEnabled = true,
}: Props) {
  const count = items.length;
  const [active, setActiveState] = useState(settings?.initial ?? 0);
  const activeRef = useRef(active);
  const onActiveChangeRef = useRef(onActiveChange);
  useEffect(() => {
    onActiveChangeRef.current = onActiveChange;
  }, [onActiveChange]);

  const setActive = useCallback((index: number) => {
    activeRef.current = index;
    setActiveState(index);
    onActiveChangeRef.current?.(index);
  }, []);
  const [paused, setPaused] = useState(false);
  const router = useRouter();

  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSelectRef = useRef(0);
  const hoverRef = useRef<{
    itemIndex: number;
    x: number;
    y: number;
    moved: number;
    timer: ReturnType<typeof setTimeout> | null;
  } | null>(null);
  const dragRef = useRef<{ x: number; y: number; dragging: boolean } | null>(
    null,
  );
  const reducedMotion = useRef(false);

  const slots = useMemo(() => slotsFor(active, count), [active, count]);

  const select = useCallback(
    (index: number) => {
      if (index === activeRef.current || index < 0 || index >= count) return;
      lastSelectRef.current = Date.now();
      setActive(index);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [count],
  );

  const next = useCallback(
    () => select((activeRef.current + 1) % count),
    [select, count],
  );
  const prev = useCallback(
    () => select((activeRef.current - 1 + count) % count),
    [select, count],
  );

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reducedMotion.current = preference.matches;
      if (timerRef.current) clearTimeout(timerRef.current);
      if (
        count < 2 ||
        settings?.autoplay === false ||
        !autoplayEnabled ||
        paused ||
        preference.matches
      )
        return;
      timerRef.current = setTimeout(() => {
        lastSelectRef.current = Date.now();
        setActive((activeRef.current + 1) % count);
      }, settings?.interval ?? AUTOPLAY_MS);
    };
    sync();
    preference.addEventListener("change", sync);
    return () => {
      preference.removeEventListener("change", sync);
      if (timerRef.current) clearTimeout(timerRef.current);
      if (hoverRef.current?.timer) clearTimeout(hoverRef.current.timer);
    };
  }, [paused, count, active, settings, setActive, autoplayEnabled]);

  // Preload gallery images
  useEffect(() => {
    items.forEach((item) => {
      const img = new window.Image();
      img.src = item.image;
    });
  }, [items]);

  /* ---------- 3D mouse parallax ---------- */
  useEffect(() => {
    const stage = stageRef.current;
    const tilt = tiltRef.current;
    if (
      settings?.parallax === false ||
      reducedMotion.current ||
      !stage ||
      !tilt
    )
      return;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;

    const onMove = (e: PointerEvent) => {
      if (reducedMotion.current) return;
      const rect = stage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      tx = nx * PARALLAX_X;
      ty = -ny * PARALLAX_Y;
    };

    const tick = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      tilt.style.transform = `rotateX(${cy.toFixed(3)}deg) rotateY(${cx.toFixed(3)}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onLeave = () => {
      tx = 0;
      ty = 0;
    };

    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, [settings?.parallax]);

  /* ---------- Hover-intent supporting-card selection ---------- */
  const clearHover = () => {
    if (hoverRef.current?.timer) clearTimeout(hoverRef.current.timer);
    hoverRef.current = null;
  };

  const onCardEnter =
    (index: number, slot: Slot) => (e: React.PointerEvent) => {
      if (
        settings?.mouse === false ||
        e.pointerType === "touch" ||
        slot === "center" ||
        slot === "hidden"
      )
        return;
      if (
        Date.now() - lastSelectRef.current <
        (settings?.duration ?? SELECT_LOCK_MS - 50) + 50
      )
        return;
      clearHover();
      hoverRef.current = {
        itemIndex: index,
        x: e.clientX,
        y: e.clientY,
        moved: 0,
        timer: setTimeout(() => {
          if (hoverRef.current && hoverRef.current.moved >= HOVER_INTENT_PX) {
            select(hoverRef.current.itemIndex);
          }
          clearHover();
        }, HOVER_INTENT_MS),
      };
    };

  const onCardMove = (index: number, slot: Slot) => (e: React.PointerEvent) => {
    const h = hoverRef.current;
    if (!h || h.itemIndex !== index || slot === "center") return;
    h.moved += Math.hypot(e.clientX - h.x, e.clientY - h.y);
    h.x = e.clientX;
    h.y = e.clientY;
  };

  /* ---------- Drag / swipe ---------- */
  const onPointerDown = (e: React.PointerEvent) => {
    if (settings?.swipe === false) return;
    dragRef.current = { x: e.clientX, y: e.clientY, dragging: false };
  };

  const onPointerMoveDrag = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.dragging && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      d.dragging = true;
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d?.dragging) return;
    const dx = e.clientX - d.x;
    if (dx < -DRAG_THRESHOLD) next();
    else if (dx > DRAG_THRESHOLD) prev();
  };

  /* ---------- Keyboard ---------- */
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (settings?.keyboard === false) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
  };

  const openActive = () => {
    const item = items[active];
    if (item?.href) router.push(item.href);
  };

  const togglePause = () => setPaused((p) => !p);

  const scene = items[active]?.scene ?? active % 4;

  return (
    <div
      ref={stageRef}
      style={
        {
          "--duration": (settings?.duration ?? 1800) + "ms",
          "--curve":
            settings?.easing === "spatial" ? undefined : settings?.easing,
        } as React.CSSProperties
      }
      className={styles.stage}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured yoga courses gallery"
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMoveDrag}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (dragRef.current = null)}
    >
      <div
        ref={tiltRef}
        className={`${styles.tilt} ${styles[`scene${scene}`]}`}
      >
        <div className={styles.arch} aria-hidden="true" />
        <div className={styles.floor} aria-hidden="true" />

        {items.map((item, i) => {
          const slot = slots[i];
          const isCenter = slot === "center";
          return (
            <figure
              key={item.id}
              className={`${styles.card} ${styles[`slot_${slot}`]}`}
              onPointerEnter={onCardEnter(i, slot)}
              onPointerMove={onCardMove(i, slot)}
              onPointerLeave={clearHover}
              onClick={() => {
                if (isCenter) openActive();
                else select(i);
              }}
              role={isCenter ? "button" : undefined}
              aria-label={
                isCenter ? `Open course: ${item.title}` : `Show ${item.title}`
              }
              style={{ zIndex: isCenter ? 30 : slot === "hidden" ? 0 : 20 }}
            >
              <div className={styles.cardInner}>
                <Image
                  src={item.image}
                  unoptimized
                  alt={item.alt || item.title}
                  style={{
                    objectPosition:
                      (item.focalX ?? 50) + "% " + (item.focalY ?? 50) + "%",
                  }}
                  fill
                  sizes="(max-width: 720px) 195px, (max-width: 1100px) 260px, 326px"
                  className={styles.cardImage}
                  priority={i < 4}
                />
                {isCenter && (
                  <figcaption className={styles.cardCaption} key={active}>
                    <span className={styles.cardTitle}>{item.title}</span>
                    <span className={styles.cardCta}>
                      {item.cta}
                      <span aria-hidden="true"> →</span>
                    </span>
                  </figcaption>
                )}
              </div>
            </figure>
          );
        })}
      </div>

      {count > 1 && settings?.autoplay !== false && (
        <button
          type="button"
          className={styles.pauseBtn}
          onClick={togglePause}
          aria-label={
            paused ? "Resume gallery animation" : "Pause gallery animation"
          }
        >
          {paused ? "Play" : "Pause"}
        </button>
      )}
    </div>
  );
}
