import type { AnimationSettings } from "@/app/lib/websiteContent";
import styles from "../HeroSpatial/HeroSpatial.module.css";

export type Photo = {
  image: string;
  href?: string;
  cta?: string;
  alt?: string;
  title: string;
  focalX?: number;
  focalY?: number;
};
type Flight = {
  dir: number;
  effect: (t: number) => void;
  held: boolean;
  t: number;
  from: number;
  to: number;
  origin: number;
  duration: number;
  target: number;
  release?: boolean;
};
const clamp = (x: number) => Math.max(0, Math.min(1, x)),
  smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x)),
  mix = (a: number, b: number, t: number) => a + (b - a) * t;
const sine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t));

// Shade the front and pale reverse independently as the surface turns.
const inks = Array.from({ length: 201 }, (_, k) => {
  const a = (k * Math.PI) / 200,
    ridge = Math.sin(a);
  const shine = Math.exp(-Math.pow((a - 0.97) / 0.34, 2));
  if (k > 100)
    return (
      "rgba(255,226,185," +
      (0.18 + 0.27 * ridge + 0.16 * Math.exp(-Math.pow((a - 2) / 0.24, 2))) +
      ")"
    );
  const lit = 0.23 * shine - 0.3 * ridge ** 5 - 0.05 * ridge;
  return lit > 0
    ? "rgba(255,239,206," + lit + ")"
    : "rgba(31,11,7," + -lit + ")";
});

export function mountGallery(
  stage: HTMLDivElement,
  items: Photo[],
  settings: AnimationSettings | undefined,
  onActive: (index: number) => void,
) {
  const events = new AbortController(),
    { signal } = events;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const touch = stage.querySelector("button")!;
  const select = (name: string) =>
    stage.querySelector<HTMLDivElement>("." + styles[name])!;
  const gallery = select("gallery"),
    under = select("under"),
    moving = select("moving");
  const pictures = items.map((item) => {
    const im = new Image();
    im.decoding = "async";
    im.src = item.image;
    return im;
  });
  const wrap = (n: number) =>
    ((n % items.length) + items.length) % items.length;
  function paint(node: HTMLElement, index: number) {
    const i = wrap(index),
      item = items[i];
    node.style.backgroundImage = "url(" + JSON.stringify(pictures[i].src) + ")";
    node.style.backgroundPosition =
      (item.focalX ?? 50) + "% " + (item.focalY ?? 50) + "%";
  }
  const add = (parent: HTMLElement, cls: string) => {
    const child = document.createElement("div");
    child.className = styles[cls];
    parent.append(child);
    return child;
  };
  const wings = Array.from(
    stage.querySelectorAll<HTMLDivElement>("." + styles.wing),
  ).map((node, i) => ({
    node,
    far: i < 2,
    sign: i % 2 === 0 ? -1 : 1,
    offset: [-2, 2, -1, 1][i],
    base: add(node, "plate"),
    next: add(node, "plate"),
  }));
  let idx = wrap(settings?.initial ?? 0),
    ready = false,
    paused = motion.matches || settings?.autoplay === false,
    flight: Flight | null = null,
    drag: { x: number; id: number; dir?: number } | null = null;
  let raf = 0;
  let px = 0,
    py = 0,
    tx = 0,
    ty = 0,
    startTime = 0,
    lastTick = 0,
    due = Infinity,
    hover = 0,
    timer = 0,
    wheel = 0,
    lastWheel = 0;
  let width = 0,
    height = 0;
  function size() {
    width = gallery.offsetWidth;
    height = gallery.offsetHeight;
  }
  const observer = new ResizeObserver(() => {
    size();
    if (motion.matches) frame(performance.now());
  });
  observer.observe(gallery);
  size();
  const beneath = add(under, "plane"),
    bridge = add(under, "plane");
  function rest() {
    paper.hidden = true;
    shadow.style.opacity = String(0);
    bridge.style.opacity = String(0);
    beneath.style.cssText = "";
    paint(beneath, idx);
    for (const w of wings) {
      paint(w.base, idx + w.offset);
      w.next.style.opacity = "0";
    }
    onActive(idx);
    const title = items[idx].alt || items[idx].title;
    const keys =
      settings?.keyboard === false
        ? ""
        : motion.matches
          ? " Use arrow keys to browse."
          : " Use arrow keys to browse or Space to " +
            (paused ? "play." : "pause.");
    touch.setAttribute(
      "aria-label",
      items.length === 1
        ? title
        : "Showing " + title + ". Select to turn the photo." + keys,
    );
  }
  // Model each leaf as a flexible half-width sheet. Integrating unit tangents
  // preserves its arc length while the free edge turns ahead of the hinge.
  const paper = document.createElement("canvas"),
    ctx = paper.getContext("2d")!;
  paper.setAttribute("aria-hidden", "true");
  moving.append(paper);
  const shadow = add(under, "cast");
  let resolution = 0;
  function prepare() {
    const w = Math.min(
      720,
      2 *
        Math.ceil(
          width * Math.min(2, Math.max(1.35, window.devicePixelRatio)) * 0.5,
        ),
    );
    if (w === resolution || w < 2) return;
    resolution = w;
    paper.width = Math.round((w * 2.4) / 2) * 2;
    paper.height = Math.round((w * 2.1) / 2) * 2;
    ctx.imageSmoothingEnabled = true;
    ctx.translate(paper.width / 2, paper.height / 2);
  }
  function renderLeaf(photo: HTMLImageElement, sign: number, q: number) {
    const W = resolution,
      half = W * 0.5,
      amp = Math.sin(q * Math.PI),
      theta = q * Math.PI;
    const count = Math.ceil(half * 1.1),
      ds = 0.5 / count;
    let x = 0.5,
      z = 0,
      lastX = half,
      lastTop = -0.75 * W,
      lastBottom = 0.75 * W;
    // Match the CSS cover crop, including the editor's focal point.
    const sw = Math.min(photo.naturalWidth, (photo.naturalHeight * 2) / 3),
      sh = sw * 1.5,
      step = sw / (2 * count);
    const ox = ((photo.naturalWidth - sw) * (items[idx].focalX ?? 50)) / 100,
      oy = ((photo.naturalHeight - sh) * (items[idx].focalY ?? 50)) / 100;
    const pts: [number, number][] = [],
      bottom: [number, number][] = [];
    ctx.save();
    ctx.scale(sign, 1);
    // The outer edge stays attached. The inner edge rises towards the viewer.
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count;
      const angle = theta + amp * 1.22 * (2 * u - 1);
      x -= Math.cos(angle) * ds;
      z += Math.sin(angle) * ds;
      const scale = 1 / (1 - z / 2.25);
      const X = x * scale * W,
        dy = -amp * u * u * 0.105 * W;
      const top = -0.75 * W * scale + dy,
        bot = 0.75 * W * scale + dy;
      const ax = Math.round(lastX),
        bx = Math.round(X);
      if (ax !== bx) {
        const sx = sign === 1 ? sw * 0.5 + (count - i - 1) * step : i * step;
        const left = Math.min(ax, bx),
          span = Math.abs(bx - ax);
        const y = (lastTop + top) * 0.5,
          h = (lastBottom + bot) * 0.5 - y;
        ctx.drawImage(photo, ox + sx, oy, step, sh, left, y, span, h);
        ctx.fillStyle = inks[Math.round(clamp(angle / Math.PI) * 200)];
        ctx.fillRect(left, y, span, h);
      }
      if (i % 5 === 0) {
        pts.push([X, top]);
        bottom.push([X, bot]);
      }
      lastX = X;
      lastTop = top;
      lastBottom = bot;
    }
    ctx.strokeStyle = "rgba(255,231,196," + 0.83 * amp + ")";
    ctx.lineWidth = 0.0028 * W;
    ctx.beginPath();
    ctx.moveTo(half, -0.75 * W);
    for (const a of pts) ctx.lineTo(...a);
    ctx.lineTo(lastX, lastTop);
    ctx.lineTo(lastX, lastBottom);
    for (let j = bottom.length - 1; j >= 0; j--) ctx.lineTo(...bottom[j]);
    ctx.lineTo(half, 0.75 * W);
    ctx.stroke();
    ctx.restore();
  }
  function turn(photo: number, dir: number) {
    const image = pictures[photo];
    prepare();
    paper.hidden = false;
    return (t: number) => {
      prepare();
      const p = sine(t),
        lift = Math.sin(p * Math.PI);
      ctx.clearRect(
        -paper.width / 2,
        -paper.height / 2,
        paper.width,
        paper.height,
      );
      shadow.style.opacity = String(lift * 0.92);
      shadow.style.transform = "scaleX(" + (1 + 0.78 * p) + ")";
      paper.style.opacity = String(
        (1 - smooth((t - 0.51) / 0.45)) * smooth(t / 0.098),
      );
      for (const sign of [-1, 1])
        renderLeaf(image, sign, p + dir * sign * lift * 0.017);
    };
  }
  function begin(
    dir: number,
    manual = false,
    held = false,
    now = performance.now(),
  ) {
    if (!ready || flight || document.hidden || items.length < 2) return;
    clearTimeout(timer);
    due = now + 3000;
    if (motion.matches) {
      idx = wrap(idx + dir);
      rest();
      return;
    }
    const effect = turn(idx, dir);
    paint(bridge, idx);
    flight = {
      dir,
      effect,
      held,
      t: 0,
      from: 0,
      to: 1,
      origin: now,
      duration: manual ? 1650 : 1890,
      target: 0,
    };
    paint(beneath, idx + dir);
    wings.forEach((w) => {
      paint(w.next, idx + dir + w.offset);
    });
    if (manual) animate(0);
  }
  function animate(t: number) {
    if (!flight) return;
    const p = sine(t);
    flight.effect(t);
    bridge.style.opacity = String(1 - smooth((t - 0.095) / 0.11));
    beneath.style.transform = "scale(" + (1 + 0.053 * (1 - p)) + ")";
    beneath.style.filter = "brightness(" + (0.91 + 0.09 * p) + ")";
    for (const w of wings) {
      const forward = w.sign === flight.dir;
      w.next.style.opacity = String(
        sine((t - (forward ? 0.025 : 0.25) - (w.far ? 0.08 : 0)) / 0.635),
      );
    }
  }
  function finish() {
    if (!flight) return;
    if (flight.to) idx = wrap(idx + flight.dir);
    flight = null;
    rest();
  }
  function frame(now: number) {
    if (document.hidden || !ready || signal.aborted) return;
    if (!motion.matches) raf = requestAnimationFrame(frame);
    const dt = Math.min(55, Math.max(0, now - lastTick));
    lastTick = now;
    const time = motion.matches ? 10 : (now - startTime) / 1000,
      fan = motion.matches ? 1 : sine(time / 1.15);
    px += (tx - px) * (1 - Math.exp(-dt / 135));
    py += (ty - py) * (1 - Math.exp(-dt / 135));
    if (!flight && !paused && !drag && now >= due && items.length > 1)
      begin(1, false, false, now);
    if (flight) {
      const f = flight;
      if (f.held) {
        f.t += (f.target - f.t) * (1 - Math.exp(-dt / 39));
        animate(f.t);
      } else {
        const u = clamp((now - f.origin) / f.duration);
        f.t = mix(f.from, f.to, f.release ? 1 - (1 - u) ** 2 : u);
        animate(f.t);
        if (u >= 1) finish();
      }
    }
    const lift = flight ? Math.sin(flight.t * Math.PI) ** 2 : 0;
    const bob = motion.matches ? 0 : Math.sin(time * 1.12) * height * 0.008;
    gallery.style.transform =
      "translate3d(-50%,calc(-50% + " +
      bob +
      "px),0) rotateY(" +
      px * 7 +
      "deg) rotateX(" +
      -py * 5 +
      "deg)";
    for (const { node, far, sign } of wings) {
      const spread =
        (far ? 0.912 : 0.613) * (0.34 + 0.66 * fan) +
        lift * (far ? 0.045 : 0.036);
      const rotate = (far ? 43 : 33) + lift * 6 + (1 - fan) * 23;
      const depth = far ? -0.58 : -0.27;
      node.style.transform =
        "translate3d(" +
        spread * sign * 100 +
        "%," +
        (far ? 2.8 : 1.2) +
        "%," +
        width * depth +
        "px) rotateY(" +
        -sign * rotate +
        "deg) scale(" +
        (far ? 0.74 : 0.898) +
        ")";
    }
  }
  function reset() {
    clearTimeout(timer);
    hover = tx = ty = 0;
  }
  touch.onpointerleave = () => {
    if (!drag) reset();
  };
  touch.onpointerdown = (e) => {
    if (drag || e.button !== 0 || flight || !ready) return;
    clearTimeout(timer);
    touch.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, id: e.pointerId };
  };
  touch.onpointermove = (e) => {
    const r = touch.getBoundingClientRect(),
      x = ((e.clientX - r.left) / r.width) * 2 - 1,
      y = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (settings?.parallax !== false && !motion.matches) {
      tx = x;
      ty = y;
    }
    if (drag && drag.id === e.pointerId && settings?.swipe !== false) {
      const delta = drag.x - e.clientX;
      if (!drag.dir && Math.abs(delta) > 6) {
        drag.dir = Math.sign(delta);
        if (!motion.matches) begin(drag.dir, true, true);
      }
      if (flight?.held && drag.dir)
        flight.target = clamp((delta * drag.dir) / width);
      return;
    }
    if (
      drag ||
      settings?.mouse === false ||
      e.pointerType !== "mouse" ||
      motion.matches
    )
      return;
    const zone = Math.abs(x) > 0.48 ? Math.sign(x) : 0;
    if (hover !== zone) {
      clearTimeout(timer);
      hover = zone;
      if (zone && !flight)
        timer = window.setTimeout(() => begin(zone, true), 340);
    }
  };
  function release(e: PointerEvent, cancel: boolean) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (flight?.held) {
      const f = flight;
      f.to = !cancel && f.target > 0.21 ? 1 : 0;
      f.from = f.t;
      f.held = false;
      f.release = true;
      f.origin = performance.now();
      f.duration = Math.max(190, 1600 * Math.abs(f.to - f.t));
      due = f.origin + 3000;
    } else if (!cancel)
      begin(
        d.dir ||
          (e.clientX <
          touch.getBoundingClientRect().left + touch.clientWidth * 0.4
            ? -1
            : 1),
        true,
      );
    reset();
  }
  touch.onpointerup = (e) => release(e, false);
  touch.onpointercancel = touch.onlostpointercapture = (e) => release(e, true);
  touch.onclick = (e) => {
    if (e.detail === 0) begin(1, true);
  };
  touch.addEventListener(
    "wheel",
    (e) => {
      if (items.length < 2 || e.ctrlKey || e.metaKey || flight) return;
      const now = performance.now();
      if (now - lastWheel > 200) wheel = 0;
      lastWheel = now;
      wheel +=
        (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) *
        (e.deltaMode === 1 ? 16 : 1);
      if (Math.abs(wheel) > 46) {
        begin(Math.sign(wheel), true);
        wheel = 0;
      }
      e.preventDefault();
    },
    { passive: false, signal },
  );

  document.addEventListener(
    "keydown",
    (e) => {
      if (
        items.length < 2 ||
        settings?.keyboard === false ||
        e.defaultPrevented ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        (e.target !== document.body && e.target !== touch)
      )
        return;
      const rect = stage.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= innerHeight) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        begin(e.key === "ArrowRight" ? 1 : -1, true);
      }
      if (e.code === "Space" && !motion.matches && !e.repeat) {
        e.preventDefault();
        paused = !paused;
        due = performance.now() + 3000;
        touch.setAttribute(
          "aria-label",
          paused
            ? "Gallery paused. Space to play"
            : "Gallery playing. Space to pause",
        );
      }
    },
    { signal },
  );
  let pauseAt: number | undefined;
  function syncPlayback() {
    if (!ready) return;
    if (document.hidden) {
      pauseAt ??= performance.now();
      reset();
      drag = null;
      if (flight?.held) {
        flight = null;
        rest();
      }
      cancelAnimationFrame(raf);
      return;
    }
    if (pauseAt !== undefined) {
      const span = performance.now() - pauseAt;
      startTime += span;
      due += span;
      if (flight) flight.origin += span;
      pauseAt = undefined;
      raf = requestAnimationFrame(frame);
    }
  }
  document.addEventListener("visibilitychange", syncPlayback, { signal });
  motion.addEventListener(
    "change",
    () => {
      cancelAnimationFrame(raf);
      if (ready && !document.hidden) raf = requestAnimationFrame(frame);
      paused = motion.matches || settings?.autoplay === false;
      flight = drag = null;
      px = py = 0;
      reset();
      rest();
      due = performance.now() + 3000;
    },
    { signal },
  );
  rest();
  Promise.allSettled(
    pictures.map(async (img) => {
      try {
        await img.decode();
      } catch {
        if (signal.aborted) return;
        img.src = "/twin/ashtanga.webp";
        await img.decode();
      }
    }),
  ).then(() => {
    if (signal.aborted) return;
    const first = pictures.find((im) => im.naturalWidth);
    if (!first) return;
    pictures.forEach((im, i) => {
      if (!im.naturalWidth) pictures[i] = first;
    });
    rest();
    ready = true;
    startTime = performance.now();
    due = startTime + 3000;
    raf = requestAnimationFrame(frame);
    syncPlayback();
  });
  return () => {
    events.abort();
    observer.disconnect();
    cancelAnimationFrame(raf);
    reset();
    touch.onpointerleave =
      touch.onpointerdown =
      touch.onpointermove =
      touch.onpointerup =
      touch.onlostpointercapture =
      touch.onpointercancel =
      touch.onclick =
        null;
    under.replaceChildren();
    moving.replaceChildren();
    wings.forEach((w) => w.node.replaceChildren());
  };
}
