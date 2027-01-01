"use client";

import { useEffect } from "react";

const isEditable = (el: EventTarget | null) =>
  el instanceof HTMLElement &&
  !!el.closest("input, textarea, [contenteditable='true'], [contenteditable='']");

export default function SiteProtection() {
  // Disable right-click (except in editable fields)
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      if (isEditable(e.target)) return;
      e.preventDefault();
      return false;
    };
    document.addEventListener("contextmenu", handleContextMenu);
    return () => document.removeEventListener("contextmenu", handleContextMenu);
  }, []);

  // Disable text selection and copy (except in editable fields)
  useEffect(() => {
    const handleSelectStart = (e: Event) => {
      if (isEditable(e.target)) return;
      e.preventDefault();
    };
    const handleCopy = (e: ClipboardEvent) => {
      if (isEditable(e.target)) return;
      e.preventDefault();
    };
    document.addEventListener("selectstart", handleSelectStart);
    document.addEventListener("copy", handleCopy);
    return () => {
      document.removeEventListener("selectstart", handleSelectStart);
      document.removeEventListener("copy", handleCopy);
    };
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

  // Best-effort block of screenshot / print shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key;
      // PrintScreen key
      if (key === "PrintScreen" || key === "printscreen") {
        e.preventDefault();
        return;
      }
      // macOS screenshot shortcuts: Cmd+Shift+3/4/5, Cmd+Shift+Ctrl+3/4 (to clipboard)
      if (e.metaKey && e.shiftKey && ["3", "4", "5", "6"].includes(key)) {
        e.preventDefault();
        return;
      }
      // Print / save-as-PDF
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && key.toLowerCase() === "p") {
        e.preventDefault();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return null;
}
