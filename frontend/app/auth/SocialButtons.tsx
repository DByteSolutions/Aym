"use client";

import { useEffect, useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaFacebook } from "react-icons/fa";
import styles from "./signup/signup.module.css";

export async function social<T>(path: string, body?: object): Promise<T> {
  const response = await fetch("/api/v1/auth/social/" + path, {
    cache: "no-store",
    ...(body && {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Sign-in failed. Please try again.");
  return data;
}

export default function SocialButtons({ signup = false }: { signup?: boolean }) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const reset = () => setBusy("");
    window.addEventListener("pageshow", reset);
    const reason = new URLSearchParams(location.search).get("social");
    if (reason) queueMicrotask(() => setError(reason === "cancelled" ? "Sign-in cancelled."
      : reason === "unavailable" ? "Student login unavailable for this account."
      : "Sign-in failed or expired. Please try again."));
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  async function start(provider: string) {
    if (busy) return;
    setBusy(provider);
    setError("");
    try {
      const { url } = await social<{ url: string }>(provider + "/start", {});
      location.assign(url);
    } catch {
      setBusy("");
      setError("Unable to start sign-in. Please try again later.");
    }
  }

  return <>
    <div className={styles.socialRow}>
      <button type="button" disabled={!!busy} className={styles.socialBtn} onClick={() => start("google")}>
        <FcGoogle size={18} /> {busy === "google" ? "Connecting…" : "Continue with Google"}
      </button>
      <button type="button" disabled={!!busy} className={styles.socialBtn + " " + styles.facebookBtn} onClick={() => start("facebook")}>
        <FaFacebook size={18} /> {busy === "facebook" ? "Connecting…" : "Continue with Facebook"}
      </button>
    </div>
    {error && <p role="alert" className={styles.errorText}>{error}</p>}
    <div className={styles.divider}><span>or {signup ? "sign up" : "log in"} with email</span></div>
  </>;
}
