"use client";
import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import type { AnimationSettings } from "@/app/lib/websiteContent";
import { mountGallery, type Photo } from "./motion";
import styles from "../HeroSpatial/HeroSpatial.module.css";

export default function SpatialGallery({
  items,
  settings,
  enabled,
  expanded,
}: {
  items: Photo[];
  settings?: AnimationSettings;
  enabled: boolean;
  expanded: boolean;
}) {
  for (const item of items) preload(item.image, { as: "image" });
  const [active, setActive] = useState(settings?.initial ?? 0);
  const current = items[active];
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (enabled && stage.current)
      return mountGallery(stage.current, items, settings, setActive);
  }, [enabled, items, settings]);
  useEffect(() => {
    if (expanded)
      stage.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [expanded]);
  return (
    <div
      ref={stage}
      className={styles.stage}
      role="group"
      aria-label="Yoga photo gallery"
    >
      <div className={styles.halo} />
      <div className={styles.gallery} aria-hidden="true">
        {["far", "near"].map((depth) =>
          ["left", "right"].map((side) => (
            <div
              key={depth + side}
              className={[
                styles.wing,
                styles[depth],
                side === "right" ? styles.right : "",
              ].join(" ")}
              hidden={items.length < 2 || (depth === "far" && items.length < 4)}
            />
          )),
        )}
        <div
          className={styles.portrait}
          style={
            !enabled && current
              ? {
                  backgroundImage: "url(" + JSON.stringify(current.image) + ")",
                  backgroundPosition:
                    (current.focalX ?? 50) +
                    "% " +
                    (current.focalY ?? 50) +
                    "%",
                  backgroundSize: "cover",
                }
              : undefined
          }
        >
          <div className={styles.under} />
          <div className={styles.moving} />
        </div>
      </div>
      <button
        type="button"
        className={styles.touch}
        aria-label="Next photo"
        disabled={items.length < 2}
      />
      {expanded && current?.href && (
        <a className={styles.course} href={current.href}>
          {current.cta || current.title}
        </a>
      )}
    </div>
  );
}
