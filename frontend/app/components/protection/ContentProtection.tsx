"use client";

import { useEffect, useRef, useState } from "react";
import { fetchMe } from "@/app/lib/roleAuth";
import styles from "./ContentProtection.module.css";

interface ContentProtectionProps {
  children: React.ReactNode;
  /** Show watermark overlay (default true for student content) */
  watermark?: boolean;
  /** Disable right-click (default true) */
  disableRightClick?: boolean;
  /** Disable text selection (default true) */
  disableTextSelect?: boolean;
}

export default function ContentProtection({
  children,
  watermark = true,
  disableRightClick = true,
  disableTextSelect = true,
}: ContentProtectionProps) {
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  // Fetch current user for watermark
  useEffect(() => {
    fetchMe().then((user) => {
      if (user) {
        setUserName(user.name || "");
        setUserEmail(user.email || "");
      }
    });
  }, []);

  // Disable right-click
  useEffect(() => {
    if (!disableRightClick) return;
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };
    document.addEventListener("contextmenu", handleContextMenu);
    return () => document.removeEventListener("contextmenu", handleContextMenu);
  }, [disableRightClick]);

  // Disable text selection
  useEffect(() => {
    if (!disableTextSelect) return;
    const handleSelectStart = (e: Event) => e.preventDefault();
    const handleCopy = (e: ClipboardEvent) => e.preventDefault();
    document.addEventListener("selectstart", handleSelectStart);
    document.addEventListener("copy", handleCopy);
    return () => {
      document.removeEventListener("selectstart", handleSelectStart);
      document.removeEventListener("copy", handleCopy);
    };
  }, [disableTextSelect]);

  // Prevent drag on images
  useEffect(() => {
    const handleDragStart = (e: DragEvent) => {
      if ((e.target as HTMLElement).tagName === "IMG") {
        e.preventDefault();
      }
    };
    document.addEventListener("dragstart", handleDragStart);
    return () => document.removeEventListener("dragstart", handleDragStart);
  }, []);

  return (
    <div ref={containerRef} className={styles.protected}>
      {children}

      {/* Watermark overlay */}
      {watermark && userName && (
        <div className={styles.watermarkContainer} aria-hidden="true">
          <div className={styles.watermarkGrid}>
            {Array.from({ length: 24 }).map((_, i) => (
              <span key={i} className={styles.watermarkItem}>
                {userName} • {userEmail}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
