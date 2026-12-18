"use client";

import { useEffect, useRef } from "react";
import styles from "./HeroSpatial.module.css";

const ridges = [
  "#a95a36ad",
  "#86412dcc",
  "#622d22db",
  "#421e18ed",
  "#29130ff5",
];
const tau = 2 * Math.PI;
// Stable positions keep the ridge texture and airborne particles from flickering.
const seed = (n: number) => Math.abs(Math.sin(n * 451.33 + 44) * 9981) % 1;
const texture = Array.from({ length: 605 }, (_, i) => seed(i) * 0.003);
const particles = Array.from({ length: 68 }, (_, i) => ({
  x: seed(i),
  y: seed(90 + i),
  speed: 0.009 + 0.014 * seed(130 + i),
  radius: 0.55 + seed(240 + i) * 1.1,
}));

function paint(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const mobile = w <= 780;
  ctx.clearRect(0, 0, w, h);
  function glow(x: number, y: number, rx: number, ry: number, color: string) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, color.slice(0, 7) + "00");
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  const sx = w * ((mobile ? 0.82 : 0.437) + 0.025 * Math.sin(t * 0.28));
  const sy = h * ((mobile ? 0.41 : 0.216) + 0.045 * Math.cos(t * 0.35));
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#481d19aa");
  sky.addColorStop(0.47, "#f7954cb0");
  sky.addColorStop(1, "#25100c");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  glow(sx, sy, w * 0.38, h * 0.53, "#ffb652ed");
  glow(sx, sy, w * 0.12, w * 0.12, "#ffdf95ff");
  ctx.fillStyle = "#ffe2a4";
  ctx.beginPath();
  ctx.arc(sx, sy, w * 0.024, 0, tau);
  ctx.fill();

  ridges.forEach((color, k) => {
    const y0 = h * ((mobile ? 0.48 : 0.39) + k * 0.128);
    const offset = k * 41 + 0.09 * Math.cos(0.2 * t + k);
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let j = 0; j <= 600; j++) {
      const u = j / 600,
        x = u * 10 + offset;
      const y =
        0.069 * Math.sin(x) +
        0.03 * Math.cos(x * 2.3) +
        0.014 * Math.sin(7 * x) +
        0.007 * Math.sin(19 * x) +
        texture[j + k];
      ctx.lineTo(w * u, y0 + h * y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    glow(
      w * (0.56 + 0.29 * Math.sin(0.28 * t + k)),
      y0 + h * 0.075,
      w * 0.5,
      h * 0.043,
      "#ffc17c60",
    );
  });

  // Follow the copy when the hero switches to its stacked layout.
  const veil = ctx.createLinearGradient(0, 0, mobile ? 0 : w, mobile ? h : 0);
  veil.addColorStop(0, "#23110afa");
  veil.addColorStop(0.3, "#29130edb");
  veil.addColorStop(0.53, "#2f120b12");
  veil.addColorStop(1, "#27120944");
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, w, h);
  particles.forEach((particle, i) => {
    const x = w * ((particle.x + 0.016 * Math.sin(t * 0.49 + i)) % 1);
    const y = h * ((1 + particle.y - ((t * particle.speed) % 1)) % 1);
    if (mobile ? y < h * 0.45 : x < w * 0.4 && y < h * 0.79) return;
    const r = particle.radius;
    ctx.globalAlpha = 0.45 + 0.35 * Math.sin(t * 1.6 + i);
    glow(x, y, r * 3, r * 3, "#ffbd5477");
    ctx.fillStyle = "#ffe3a2";
    ctx.beginPath();
    ctx.arc(x, y, r * 0.65, 0, tau);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

export default function HimalayanSunrise() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false,
      frame = 0,
      last = 0,
      elapsed = 0;
    const draw = () =>
      paint(ctx, canvas.clientWidth, canvas.clientHeight, elapsed);
    const tick = (now: number) => {
      // Reserve the full frame rate for the foreground page turn.
      if (now - last >= 1000 / 30 - 1) {
        elapsed += Math.min(60, now - last) / 1000;
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible && !motion.matches && !document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const resize = new ResizeObserver(() => {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const scale = Math.min(devicePixelRatio, 2, Math.sqrt(2500000 / (w * h)));
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      draw();
    });
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    resize.observe(canvas);
    view.observe(canvas);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return <canvas aria-hidden="true" className={styles.sunrise} ref={ref} />;
}
