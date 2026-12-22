"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { social } from "../SocialButtons";
import styles from "../signup/signup.module.css";

type Profile = { name?: string; email?: string; provider: string };

export default function Complete() {
  const [profile, setProfile] = useState<Profile>();
  const [link, setLink] = useState<boolean>();
  const [devCode, setDevCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    social<Profile>("profile").then(setProfile).catch(() => setError("Sign-in expired. Start again."));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      if (link === undefined) {
        const result = await social<{ link: boolean; devCode?: string }>("email", values);
        setLink(result.link);
        setDevCode(result.devCode || "");
      } else {
        await social("finish", { ...values, link });
        location.replace("/studentdashboard");
        return;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again.");
    }
    setBusy(false);
  }

  return <main className={styles.rightPanel} style={{ minHeight: "100vh", width: "100%" }}>
    <div className={styles.formWrap}>
      <h1 className={styles.title}>Complete sign-in</h1>
      {profile && <form className={styles.form} onSubmit={submit}>
        <p>Use your existing student email to link your {profile.provider} login.</p>
        <label>Email<input className={styles.input} name="email" type="email" required
          defaultValue={profile.email} readOnly={link !== undefined} /></label>
        {link !== undefined && <>
          <label>Code sent to your email<input className={styles.input} name="code" autoComplete="one-time-code"
            inputMode="numeric" required pattern="[0-9]{6}" /></label>
          {devCode && <p className={styles.errorText} style={{ color: "#b45309" }}>
            Dev mode (no SMTP): your code is <strong>{devCode}</strong>
          </p>}
          {link ? <p>Confirm to add this {profile.provider} login to your existing student account.</p> : <>
            <label>Full name<input className={styles.input} name="name" required defaultValue={profile.name} /></label>
            <label>Mobile number<input className={styles.input} name="phone" type="tel" required pattern="[6-9][0-9]{9}" /></label>
            <label>Date of birth (optional)<input className={styles.input} name="dob" type="date" /></label>
          </>}
          <button type="button" disabled={busy} onClick={() => setLink(undefined)}>Change email or resend code</button>
        </>}
        <button className={styles.submitBtn} disabled={busy}>{busy ? "Please wait…" :
          link === undefined ? "Send verification code" : link ? "Confirm and link account" : "Create student account"}</button>
      </form>}
      {error && <p role="alert" className={styles.errorText}>{error}</p>}
      <Link className={styles.link} href="/auth/login">Back to login</Link>
    </div>
  </main>;
}
