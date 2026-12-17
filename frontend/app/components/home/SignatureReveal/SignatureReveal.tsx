"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./SignatureReveal.module.css";

export interface OpeningAnimationConfig {
  enabled?: boolean;
  duration?: number;
  refreshDuration?: number;
  logo?: string;
  backgroundColor?: string;
  accentColor?: string;
  heading?: string;
  subheading?: string;
  playbackMode?: "once-per-session" | "every-visit";
}

interface Props {
  config?: OpeningAnimationConfig;
  onComplete?: () => void;
  previewNonce?: number;
}

// Module-scope flag. A full page load (first open or a refresh) re-evaluates
// this module, so the reveal plays again; client-side navigation inside the app
// keeps the flag, so the animation never replays while browsing the site.
let playedThisPageLoad = false;

// Per-tab flag. sessionStorage survives a refresh but not a new tab, which is
// exactly the "first visit vs reload" split the durations below key off.
const SEEN_KEY = "aym-opening-seen";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const c = clamp(x);
  return c * c * (3 - 2 * c);
};
const out = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export default function SignatureReveal({ config, onComplete, previewNonce }: Props) {
  const enabled = config?.enabled !== false;
  const firstMs = Math.max(500, Math.min(10000, config?.duration ?? 3300));
  const refreshMs = Math.max(
    500,
    Math.min(10000, config?.refreshDuration ?? 1000),
  );
  const logoSrc = config?.logo || "/aym-yoga-school-logo.png";
  const bg = config?.backgroundColor || "#faf4e9";
  const accent = config?.accentColor || "#bc8d5c";
  const heading = config?.heading || "Authentic yoga. Ancient wisdom.";
  const subheading = config?.subheading || "RISHIKESH · INDIA";
  const playbackMode = config?.playbackMode || "once-per-session";

  const [visible, setVisible] = useState(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const ringsRef = useRef<HTMLDivElement>(null);
  const traceRef = useRef<HTMLDivElement>(null);
  const lockupRef = useRef<HTMLDivElement>(null);
  const emblemRef = useRef<HTMLImageElement>(null);
  const wordmarkRef = useRef<HTMLImageElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const isPreview = typeof previewNonce === "number";

    if (!enabled && !isPreview) {
      onCompleteRef.current?.();
      return;
    }

    if (typeof window === "undefined") return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onCompleteRef.current?.();
      return;
    }

    // First load in this tab plays the full reveal; every reload after that
    // plays the short variant.
    let seenBefore = false;
    if (!isPreview) {
      try {
        seenBefore = sessionStorage.getItem(SEEN_KEY) === "1";
      } catch {
        seenBefore = false;
      }
    }
    const totalMs = seenBefore ? refreshMs : firstMs;

    if (
      !isPreview &&
      playbackMode === "once-per-session" &&
      playedThisPageLoad
    ) {
      // Already played on this page load — skip replays from in-app navigation.
      onCompleteRef.current?.();
      return;
    }

    setVisible(true);

    let rafId = 0;
    let cancelled = false;
    let navLogoEl: HTMLElement | null = null;

    const restoreHeaderLogo = () => {
      if (navLogoEl) {
        navLogoEl.style.opacity = "1";
      }
    };

    const finish = () => {
      if (cancelled) return;
      restoreHeaderLogo();
      setVisible(false);
      onCompleteRef.current?.();
    };

    let started = false;
    const startAnimation = () => {
      if (cancelled || started) return;
      started = true;
      if (!isPreview && playbackMode === "once-per-session") {
        playedThisPageLoad = true;
      }

      if (!isPreview) {
        try {
          sessionStorage.setItem(SEEN_KEY, "1");
        } catch {
          /* private mode — keep replaying the full reveal */
        }
        navLogoEl = document.querySelector("header a img");
        if (navLogoEl) {
          navLogoEl.style.opacity = "0";
        }
      }

      const scaleFactor = totalMs / 3300;
      const startTime = performance.now();

      const render = (now: number) => {
        if (cancelled) return;
        const elapsed = now - startTime;
        const t = elapsed / scaleFactor;

        const ringIn = out(t / 660);
        const iconIn = out((t - 80) / 550);
        const unfold = smooth((t - 640) / 620);
        const wordIn = smooth((t - 860) / 650);
        const ringFade = smooth((t - 1280) / 630);
        const capt = smooth((t - 1320) / 400);
        const wipe = smooth((t - 2020) / 1150);
        const travel = smooth((t - 2030) / 1270);

        const overlay = overlayRef.current;
        const paper = paperRef.current;
        const rings = ringsRef.current;
        const trace = traceRef.current;
        const lockup = lockupRef.current;
        const emblem = emblemRef.current;
        const wordmark = wordmarkRef.current;
        const caption = captionRef.current;
        const rule = ruleRef.current;

        if (!overlay || !paper || !lockup) {
          finish();
          return;
        }

        const w = overlay.clientWidth || window.innerWidth;
        const h = overlay.clientHeight || window.innerHeight;
        const logoWidth = lockup.offsetWidth || 300;

        if (rings && trace) {
          trace.style.setProperty("--trace", `${(360 * ringIn).toFixed(1)}deg`);
          rings.style.opacity = String(ringIn * (1 - ringFade));
          rings.style.transform = `translate(-50%, -50%) scale(${mix(0.68, 1.06, ringIn).toFixed(3)})`;
        }

        if (emblem) {
          const emblemOffset = mix(logoWidth * 0.38, 0, unfold);
          const emblemScale = mix(1.16, 1, unfold);
          emblem.style.opacity = String(iconIn);
          emblem.style.transform = `translateX(${emblemOffset.toFixed(2)}px) scale(${emblemScale.toFixed(3)})`;
        }

        if (wordmark) {
          wordmark.style.opacity = String(wordIn);
          wordmark.style.clipPath = `inset(0 ${(76 * (1 - wordIn)).toFixed(3)}% 0 24%)`;
        }

        if (caption && rule) {
          caption.style.opacity = String(capt * (1 - wipe));
          caption.style.transform = `translateY(${mix(8, 0, capt).toFixed(2)}px)`;
          rule.style.transform = `scaleX(${capt.toFixed(3)})`;
        }

        paper.style.clipPath = `inset(0 0 ${(wipe * 100).toFixed(3)}% 0)`;

        if (navLogoEl) {
          const navRect = navLogoEl.getBoundingClientRect();
          const overlayRect = overlay.getBoundingClientRect();
          if (navRect.width > 0 && navRect.height > 0) {
            const navX = navRect.left - overlayRect.left + navRect.width / 2;
            const navY = navRect.top - overlayRect.top + navRect.height / 2;
            const targetScale = navRect.width / Math.max(logoWidth, 1);
            lockup.style.left = `${mix(w / 2, navX, travel).toFixed(2)}px`;
            lockup.style.top = `${mix(h * 0.43, navY, travel).toFixed(2)}px`;
            lockup.style.transform = `translate(-50%, -50%) scale(${mix(1, targetScale, travel).toFixed(4)})`;
          } else {
            lockup.style.opacity = String(1 - travel);
          }
        } else {
          lockup.style.opacity = String(1 - travel);
        }

        if (t < 3300) {
          rafId = requestAnimationFrame(render);
        } else {
          finish();
        }
      };

      rafId = requestAnimationFrame(render);
    };

    try {
      const preload = new window.Image();
      preload.src = logoSrc;
      const timer = window.setTimeout(startAnimation, 900);
      const runOnce = () => {
        window.clearTimeout(timer);
        startAnimation();
      };
      if (typeof preload.decode === "function") {
        preload.decode().then(runOnce).catch(runOnce);
      } else {
        preload.onload = runOnce;
        preload.onerror = runOnce;
      }
    } catch {
      finish();
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      restoreHeaderLogo();
    };
  }, [enabled, firstMs, refreshMs, logoSrc, playbackMode, previewNonce]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      className={styles.overlay}
      aria-hidden="true"
      style={
        {
          "--sr-bg": bg,
          "--sr-accent": accent,
        } as React.CSSProperties
      }
    >
      <div ref={paperRef} className={styles.paper}>
        <div className={styles.borderLine} />

        <div ref={ringsRef} className={styles.sealRings}>
          <div className={styles.sealOutside} />
          <div className={styles.sealMiddle} />
          <div ref={traceRef} className={styles.sealTrace} />
        </div>

        <div ref={captionRef} className={styles.signatureCaption}>
          <div ref={ruleRef} className={styles.rule} />
          <p className={styles.phrase}>{heading}</p>
          <p className={styles.location}>{subheading}</p>
        </div>
      </div>

      <div ref={lockupRef} className={styles.logoLockup}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={emblemRef}
          src={logoSrc}
          alt=""
          className={`${styles.logoImg} ${styles.emblem}`}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={wordmarkRef}
          src={logoSrc}
          alt=""
          className={`${styles.logoImg} ${styles.wordmark}`}
        />
      </div>
    </div>
  );
}
