"use client";

import { useState } from "react";
import { X, Copy, Check, ShieldAlert } from "lucide-react";
import type { InstructorCredentials } from "@/app/lib/adminApi";
import styles from "./CredentialsModal.module.css";

interface Props {
  instructorName: string;
  credentials: InstructorCredentials;
  onClose: () => void;
}

type CopyKey = "email" | "password" | "all";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for http pages and older browsers
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  }
}

export default function CredentialsModal({ instructorName, credentials, onClose }: Props) {
  const [copied, setCopied] = useState<CopyKey | null>(null);

  const handleCopy = async (key: CopyKey, text: string) => {
    if (await copyText(text)) {
      setCopied(key);
      setTimeout(() => setCopied(null), 1800);
    }
  };

  const allText = `Email: ${credentials.email}\nPassword: ${credentials.password}`;

  return (
    // The overlay does not close on click, so the password is not lost by accident
    <div className={styles.overlay}>
      <div className={styles.modal} role="dialog" aria-modal="true">
        <div className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Instructor created</p>
            <h3 className={styles.title}>{instructorName}</h3>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className={styles.body}>
          <p className={styles.note}>
            Share these login details with the instructor. They can use them on the login page.
          </p>

          <div className={styles.field}>
            <span className={styles.label}>Email (Login ID)</span>
            <div className={styles.valueRow}>
              <code className={styles.value}>{credentials.email}</code>
              <button
                type="button"
                className={styles.copyBtn}
                onClick={() => handleCopy("email", credentials.email)}
              >
                {copied === "email" ? <Check size={14} /> : <Copy size={14} />}
                {copied === "email" ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          <div className={styles.field}>
            <span className={styles.label}>Password</span>
            <div className={styles.valueRow}>
              <code className={styles.value}>{credentials.password}</code>
              <button
                type="button"
                className={styles.copyBtn}
                onClick={() => handleCopy("password", credentials.password)}
              >
                {copied === "password" ? <Check size={14} /> : <Copy size={14} />}
                {copied === "password" ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          <div className={styles.warning}>
            <ShieldAlert size={16} />
            <span>
              This password is shown only once. You will not be able to see it again after
              closing this window.
            </span>
          </div>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.copyAllBtn}
              onClick={() => handleCopy("all", allText)}
            >
              {copied === "all" ? <Check size={15} /> : <Copy size={15} />}
              {copied === "all" ? "Copied" : "Copy both"}
            </button>
            <button type="button" className={styles.doneBtn} onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}