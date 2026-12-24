"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { social } from "../SocialButtons";
import { MapPin } from "lucide-react";
import styles from "./complete.module.css";

const COUNTRY_CODES = [
  { code: "+91", label: "India", countryCode: "IN" },
  { code: "+1", label: "USA/Canada", countryCode: "INT" },
  { code: "+44", label: "UK", countryCode: "INT" },
  { code: "+61", label: "Australia", countryCode: "INT" },
  { code: "+49", label: "Germany", countryCode: "INT" },
  { code: "+33", label: "France", countryCode: "INT" },
  { code: "+81", label: "Japan", countryCode: "INT" },
  { code: "+86", label: "China", countryCode: "INT" },
  { code: "+971", label: "UAE", countryCode: "INT" },
  { code: "+65", label: "Singapore", countryCode: "INT" },
  { code: "+31", label: "Netherlands", countryCode: "INT" },
  { code: "+39", label: "Italy", countryCode: "INT" },
  { code: "+34", label: "Spain", countryCode: "INT" },
  { code: "+46", label: "Sweden", countryCode: "INT" },
  { code: "+47", label: "Norway", countryCode: "INT" },
  { code: "+351", label: "Portugal", countryCode: "INT" },
  { code: "+41", label: "Switzerland", countryCode: "INT" },
  { code: "+43", label: "Austria", countryCode: "INT" },
  { code: "+55", label: "Brazil", countryCode: "INT" },
  { code: "+52", label: "Mexico", countryCode: "INT" },
  { code: "+27", label: "South Africa", countryCode: "INT" },
];

type Profile = { name?: string; email?: string; provider: string };

interface FormState {
  name: string;
  email: string;
  phone: string;
  phoneCountryCode: string;
  country: string;
  postalCode: string;
  dob: string;
}

export default function Complete() {
  const [profile, setProfile] = useState<Profile>();
  const [link, setLink] = useState<boolean>();
  const [devCode, setDevCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    phone: "",
    phoneCountryCode: "+91",
    country: "IN",
    postalCode: "",
    dob: "",
  });

  useEffect(() => {
    social<Profile>("profile").then((p) => {
      setProfile(p);
      setForm((prev) => ({ ...prev, name: p.name || "", email: p.email || "" }));
    }).catch(() => setError("Sign-in expired. Start again."));
  }, []);

  const handleChange = (field: keyof FormState, value: string) => {
    setForm({ ...form, [field]: value });
    // Sync country <-> phoneCountryCode
    if (field === "country") {
      const matchingCode = COUNTRY_CODES.find((c) => c.countryCode === value);
      if (matchingCode) setForm((prev) => ({ ...prev, phoneCountryCode: matchingCode.code }));
    }
    if (field === "phoneCountryCode") {
      const matching = COUNTRY_CODES.find((c) => c.code === value);
      if (matching) setForm((prev) => ({ ...prev, country: matching.countryCode }));
    }
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      if (link === undefined) {
        // First step: just send email, no profile validation yet
        const result = await social<{ link: boolean; devCode?: string }>("email", { email: values.email });
        setLink(result.link);
        setDevCode(result.devCode || "");
      } else {
        // Second step: validate profile before finishing
        if (form.country === "IN" && !form.postalCode) {
          setError("PIN code is required for India");
          setBusy(false);
          return;
        }
        if (form.postalCode && form.country === "IN" && !/^\d{6}$/.test(form.postalCode)) {
          setError("Indian PIN code must be 6 digits");
          setBusy(false);
          return;
        }
        const password = values.password as string;
        const confirmPassword = values.confirmPassword as string;
        if (!link) {
          if (!password || !confirmPassword) {
            setError("Password and confirm password are required.");
            setBusy(false);
            return;
          }
          if (password !== confirmPassword) {
            setError("Passwords do not match.");
            setBusy(false);
            return;
          }
          if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password)) {
            setError("Password must be at least 8 characters with a letter and a number.");
            setBusy(false);
            return;
          }
        }
        // Merge phone with country code
        const fullPhone = form.phoneCountryCode + (values.phone as string || "");
        const payload: Record<string, unknown> = {
          ...values,
          phone: fullPhone,
          country: form.country,
          postalCode: form.postalCode,
        };
        await social("finish", { ...payload, link });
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
            <label>Country
              <select className={styles.input} name="country" value={form.country} onChange={(e) => handleChange("country", e.target.value)} required>
                <option value="" disabled>Select your country</option>
                <option value="IN">India</option>
                <option value="INT">International (outside India)</option>
              </select>
            </label>
            <label>Phone Number
              <div className={styles.phoneRow}>
                <select className={styles.phonePrefix} value={form.phoneCountryCode} onChange={(e) => handleChange("phoneCountryCode", e.target.value)}>
                  {COUNTRY_CODES.map((c: { code: string; label: string }) => (
                    <option key={c.code} value={c.code}>{c.code} {c.label}</option>
                  ))}
                </select>
                <input className={styles.input} name="phone" type="tel" required
                  placeholder={form.country === "IN" ? "10-digit mobile" : "phone number"}
                  maxLength={15} value={form.phone} onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value.replace(/\D/g, "") }))} />
              </div>
            </label>
            <label>Postal Code{form.country === "IN" ? <span className={styles.errorText} style={{ color: "#777", fontWeight: 400, fontSize: 12 }}> (required)</span> : <span className={styles.optionalTag}> (optional)</span>}
              <div className={styles.inputWrap}>
                <MapPin size={16} className={styles.inputIcon} />
                <input className={styles.input} name="postalCode" type="text"
                  placeholder={form.country === "IN" ? "6-digit PIN code" : "Postal code"}
                  maxLength={12} value={form.postalCode} onChange={(e) => setForm((prev) => ({ ...prev, postalCode: e.target.value.replace(/\D/g, "") }))} />
              </div>
            </label>
            <label>Date of birth (optional)<input className={styles.input} name="dob" type="date" /></label>
            <label>Password
              <input className={styles.input} name="password" type="password" autoComplete="new-password" minLength={8} required />
            </label>
            <label>Confirm password
              <input className={styles.input} name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required />
            </label>
            <p className={styles.optionalTag} style={{ margin: "-8px 0 0" }}>Min. 8 characters with at least one letter and one number.</p>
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
