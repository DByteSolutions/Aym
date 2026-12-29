"use client";

import { useEffect, useRef, useState } from "react";
import { fetchMe } from "@/app/lib/roleAuth";
import styles from "./ContentProtection.module.css";

interface ContentProtectionProps {
  children: React.ReactNode;
  /** Show watermark overlay (default true for student content) */
  watermark?: boolean;
  /** Pause video on window blur (default true) */
  pauseOnBlur?: boolean;
  /** Disable right-click (default true) */
  disableRightClick?: boolean;
  /** Disable text selection (default true) */
  disableTextSelect?: boolean;
}

export default function ContentProtection({
  children,
  watermark = true,
  pauseOnBlur = true,
  disableRightClick = true,
  disableTextSelect = true,
}: ContentProtectionProps) {
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [isWindowBlurred, setIsWindowBlurred] = useState(false);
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

  // Window blur detection — pause videos when tab loses focus
  useEffect(() => {
    if (!pauseOnBlur) return;
    const handleBlur = () => {
      setIsWindowBlurred(true);
      // Pause all videos on the page
      document.querySelectorAll("video").forEach((v) => v.pause());
    };
    const handleFocus = () => setIsWindowBlurred(false);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
    };
  }, [pauseOnBlur]);

  // DevTools detection (basic)
  useEffect(() => {
    const threshold = 160;
    let devtoolsOpen = false;
    const checkDevTools = () => {
      const widthThreshold = window.outerWidth - window.innerWidth > threshold;
      const heightThreshold = window.outerHeight - window.innerHeight > threshold;
      if (widthThreshold || heightThreshold) {
        if (!devtoolsOpen) {
          devtoolsOpen = true;
          // Pause videos if DevTools detected
          document.querySelectorAll("video").forEach((v) => v.pause());
        }
      } else {
        devtoolsOpen = false;
      }
    };
    const interval = setInterval(checkDevTools, 1000);
    return () => clearInterval(interval);
  }, []);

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

      {/* Blur overlay when window loses focus */}
      {isWindowBlurred && pauseOnBlur && (
        <div className={styles.blurOverlay}>
          <div className={styles.blurContent}>
            <p>Content hidden</p>
            <span>Switch back to continue watching</span>
          </div>
        </div>
      )}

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
