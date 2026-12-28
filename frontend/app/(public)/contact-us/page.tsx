"use client";
import { useCopy } from "@/app/lib/site";


import { useEffect, useMemo, useState } from "react";
import { Mail, MapPin, Phone, Clock, Send, CheckCircle2 } from "lucide-react";
import { submitContact } from "@/app/lib/studentApi";
import Modal from "@/app/components/ui/Modal";
import styles from "./ContactUs.module.css";

const originalStudio = {
  name: "AYM Yoga School",
  addressLine1: "12 Tapovan Road, Near Ganga Ghat",
  addressLine2: "Rishikesh, Uttarakhand 249192, India",
  phone: "+91 98765 43210",
  email: "hello@aymyoga.school",
  mapQuery: "Tapovan, Rishikesh, Uttarakhand, India",
};

const HOURS: Record<number, [number, number] | null> = {
  0: [7, 13],
  1: [6, 20],
  2: [6, 20],
  3: [6, 20],
  4: [6, 20],
  5: [6, 20],
  6: [7, 18], 
};

function useStudioOpenStatus() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  return useMemo(() => {
    if (!now) return { label: "Checking hours…", open: null as boolean | null };
    const day = now.getDay();
    const hour = now.getHours() + now.getMinutes() / 60;
    const window = HOURS[day];
    const open = !!window && hour >= window[0] && hour < window[1];

    if (!window) return { label: "Closed today", open: false };
    const formatHour = (h: number) => {
      const period = h >= 12 ? "PM" : "AM";
      const h12 = h % 12 === 0 ? 12 : h % 12;
      return `${h12}${period}`;
    };
    const label = open
      ? `Open now · closes ${formatHour(window[1])}`
      : `Closed · opens ${formatHour(window[0])}`;
    return { label, open };
  }, [now]);
}

type FormState = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

const EMPTY_FORM: FormState = { name: "", email: "", subject: "", message: "" };

export default function ContactUsPage() {
const contact=useCopy("contact")
const STUDIO=contact.address?{...originalStudio,addressLine1:contact.address,addressLine2:"",phone:contact.phone!,email:contact.email!,mapQuery:contact.address}:originalStudio
  const copy = useCopy("page:contact-us");

  const { label: hoursLabel, open } = useStudioOpenStatus();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [errors, setErrors] = useState<Partial<FormState>>({});

  const update =
    (field: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));

  const validate = (): boolean => {
    const next: Partial<FormState> = {};
    if (!form.name.trim()) next.name = "Enter your name.";
    if (!form.email.trim()) next.email = "Enter your email.";
    else if (!/^\S+@\S+\.\S+$/.test(form.email))
      next.email = "Enter a valid email.";
    if (!form.message.trim()) next.message = "Write a short message.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      await submitContact({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim() || undefined,
        message: form.message.trim(),
      });
      setSubmitted(true);
      setForm(EMPTY_FORM);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to send message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(
    STUDIO.mapQuery,
  )}&output=embed`;

  return (
    <div className={styles.page}>
      {/* ---------------- Banner ---------------- */}
      <div className={styles.banner}>
        <img
          className={styles.bannerImage}
          src="https://images.pexels.com/photos/3822724/pexels-photo-3822724.jpeg"
          alt=""
          aria-hidden="true"
        />
        <div className={styles.bannerScrim} aria-hidden="true" />
        <svg
          className={styles.bannerPattern}
          viewBox="0 0 600 200"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <g stroke="currentColor" strokeWidth="1" fill="none" opacity="0.5">
            <circle cx="80" cy="40" r="26" />
            <circle cx="80" cy="40" r="14" />
            <circle cx="520" cy="150" r="34" />
            <circle cx="520" cy="150" r="18" />
            <path d="M 250 20 Q 300 0 350 20 Q 300 55 250 20 Z" />
            <path d="M 130 170 Q 180 150 230 170 Q 180 205 130 170 Z" />
          </g>
        </svg>

        <div className={styles.bannerInner}>
          <span className={styles.eyebrow}>{copy.text1 ?? "We'd love to hear from you"}</span>
          <h1 className={styles.bannerTitle}>{copy.text2 ?? "Get in Touch"}</h1>
          <p className={styles.bannerSubtitle}>{copy.text3 ?? "Questions about a course, a batch date, or just want to say namaste? Reach out — a real person from our team replies within one business day."}</p>

          <span
            className={`${styles.statusPill} ${open ? styles.statusOpen : styles.statusClosed}`}
          >
            <Clock size={14} />
            {hoursLabel}
          </span>
        </div>
      </div>

      {/* ---------------- Body ---------------- */}
      <div className={styles.body}>
        {/* Quick contact cards */}
        <div className={styles.infoGrid}>
          <div className={styles.infoCard}>
            <span className={styles.infoIcon} style={{ background: "#ff7a00" }}>
              <MapPin size={18} />
            </span>
            <h3 className={styles.infoTitle}>{copy.text4 ?? "Visit the studio"}</h3>
            <p className={styles.infoText}>
              {STUDIO.addressLine1}
              <br />
              {STUDIO.addressLine2}
            </p>
          </div>

          <div className={styles.infoCard}>
            <span className={styles.infoIcon} style={{ background: "#a5622f" }}>
              <Phone size={18} />
            </span>
            <h3 className={styles.infoTitle}>{copy.text5 ?? "Call us"}</h3>
            <p className={styles.infoText}>
              <a
                className={styles.infoLink}
                href={`tel:${STUDIO.phone.replace(/\s+/g, "")}`}
              >
                {STUDIO.phone}
              </a>
              <br />{copy.text6 ?? "Mon–Sat, 6am–8pm IST"}</p>
          </div>

          <div className={styles.infoCard}>
            <span className={styles.infoIcon} style={{ background: "#7c6a94" }}>
              <Mail size={18} />
            </span>
            <h3 className={styles.infoTitle}>{copy.text7 ?? "Email us"}</h3>
            <p className={styles.infoText}>
              <a className={styles.infoLink} href={`mailto:${STUDIO.email}`}>
                {STUDIO.email}
              </a>
              <br />{copy.text8 ?? "We reply within 1 business day"}</p>
          </div>
        </div>

        {/* Form + Map */}
        <div className={styles.mainGrid}>
          <div className={styles.panel}>
            <h2 className={styles.panelTitle}>{copy.text9 ?? "Send us a message"}</h2>
            <p className={styles.panelSubtitle}>{copy.text10 ?? "Tell us what you're looking for and we'll point you to the right course or batch."}</p>

            <Modal
              isOpen={submitted}
              onClose={() => setSubmitted(false)}
              size="sm"
            >
              <div style={{ textAlign: "center", padding: "8px 4px" }}>
                <CheckCircle2
                  size={44}
                  style={{ color: "#17a37a", marginBottom: 12 }}
                />
                <p style={{ fontSize: 16, fontWeight: 600, color: "#302426", margin: "0 0 6px" }}>
                  {copy.text11 ?? "Thanks — your message is in. We'll get back to you soon."}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  style={{
                    marginTop: 14,
                    padding: "10px 28px",
                    border: "none",
                    borderRadius: 8,
                    background: "#ba1e2e",
                    color: "#fff",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  OK
                </button>
              </div>
            </Modal>

            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              <div className={styles.formRow}>
                <div className={styles.field}>
                  <label className={styles.label} htmlFor="name">{copy.text12 ?? "Name"}</label>
                  <input
                    id="name"
                    className={`${styles.input} ${errors.name ? styles.inputError : ""}`}
                    type="text"
                    placeholder="Your full name"
                    value={form.name}
                    onChange={update("name")}
                  />
                  {errors.name && (
                    <span className={styles.errorText}>{errors.name}</span>
                  )}
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="email">{copy.text13 ?? "Email"}</label>
                  <input
                    id="email"
                    className={`${styles.input} ${errors.email ? styles.inputError : ""}`}
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={update("email")}
                  />
                  {errors.email && (
                    <span className={styles.errorText}>{errors.email}</span>
                  )}
                </div>
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="subject">{copy.text14 ?? "Subject "}<span className={styles.optional}>{copy.text15 ?? "(optional)"}</span>
                </label>
                <input
                  id="subject"
                  className={styles.input}
                  type="text"
                  placeholder="e.g. Batch timing for 200-Hour YTT"
                  value={form.subject}
                  onChange={update("subject")}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="message">{copy.text16 ?? "Message"}</label>
                <textarea
                  id="message"
                  className={`${styles.textarea} ${errors.message ? styles.inputError : ""}`}
                  placeholder="How can we help?"
                  rows={5}
                  value={form.message}
                  onChange={update("message")}
                />
                {errors.message && (
                  <span className={styles.errorText}>{errors.message}</span>
                )}
              </div>

              {submitError && <span className={styles.errorText}>{submitError}</span>}
              <button type="submit" className={styles.submitBtn} disabled={submitting}>
                <Send size={15} />
                {submitting ? "Sending…" : "Send message"}
              </button>
            </form>
          </div>

          <div className={styles.panel}>
            <h2 className={styles.panelTitle}>{copy.text17 ?? "Find us"}</h2>
            <p className={styles.panelSubtitle}>{copy.text18 ?? "Nestled by the Ganga in Tapovan — a two-minute walk from Laxman Jhula."}</p>
            <div className={styles.mapWrap}>
              <iframe
                className={styles.map}
                src={mapSrc}
                title="AYM Yoga School location"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <a
              className={styles.directionsLink}
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                STUDIO.mapQuery,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
            >{copy.text19 ?? "Get directions"}</a>
          </div>
        </div>
      </div>
    </div>
  );
}
