"use client";
import { useCopy } from "@/app/lib/site";


import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./privacy-policy.module.css";

const LAST_UPDATED = "August 18, 2026";

const SECTIONS = [
  { id: "introduction", title: "1. Introduction" },
  { id: "information-we-collect", title: "2. Information We Collect" },
  { id: "how-we-use", title: "3. How We Use Your Information" },
  {
    id: "live-class-recordings",
    title: "4. Live Class Recordings & Video Data",
  },
  { id: "cookies", title: "5. Cookies & Tracking Technologies" },
  { id: "sharing", title: "6. How We Share Information" },
  { id: "payment-data", title: "7. Payment Data" },
  { id: "security", title: "8. Data Storage & Security" },
  { id: "retention", title: "9. Data Retention" },
  { id: "your-rights", title: "10. Your Rights & Choices" },
  { id: "children", title: "11. Children's Privacy" },
  { id: "international", title: "12. International Data Transfers" },
  { id: "changes", title: "13. Changes to This Policy" },
  { id: "grievance", title: "14. Grievance Officer" },
  { id: "contact", title: "15. Contact Us" },
];

export default function PrivacyPolicyPage() {
  const copy = useCopy("page:privacy-policy");

  const [activeId, setActiveId] = useState(SECTIONS[0].id);
  const [progress, setProgress] = useState(0);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-15% 0px -70% 0px", threshold: 0 },
    );

    SECTIONS.forEach(({ id }) => {
      const el = sectionRefs.current[id];
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    function handleScroll() {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop || document.body.scrollTop;
      const scrollHeight =
        (doc.scrollHeight || document.body.scrollHeight) - doc.clientHeight;
      setProgress(scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0);
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function handleTocClick(id: string) {
    setMobileNavOpen(false);
    const el = sectionRefs.current[id];
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.progressTrack}>
        <div className={styles.progressBar} style={{ width: `${progress}%` }} />
      </div>

      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href={copy.href1 ?? "/"} className={styles.brand}>{copy.text2 ?? "AYM Yoga School"}</Link>
          <div className={styles.headerRight}>
            <span className={styles.badge}>{copy.text3 ?? "Updated "}{LAST_UPDATED}</span>
            <button
              type="button"
              className={styles.mobileNavToggle}
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-expanded={mobileNavOpen}
              aria-controls="pp-mobile-toc"
            >{copy.text4 ?? "Contents"}<ChevronIcon open={mobileNavOpen} />
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <nav id="pp-mobile-toc" className={styles.mobileToc}>
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                className={`${styles.mobileTocItem} ${activeId === s.id ? styles.tocLinkActive : ""}`}
                onClick={() => handleTocClick(s.id)}
              >
                {s.title}
              </button>
            ))}
          </nav>
        )}
      </header>

      <div className={styles.hero}>
        <span className={styles.brandTag}>{copy.text5 ?? "Legal"}</span>
        <h1 className={styles.title}>{copy.text6 ?? "Privacy Policy"}</h1>
        <p className={styles.subtitle}>{copy.text7 ?? "This policy explains what information AYM Yoga School collects when you use our learning platform, how we use it, and the choices you have."}</p>
      </div>

      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <nav className={styles.tocNav} aria-label="Table of contents">
            <p className={styles.tocHeading}>{copy.text8 ?? "On this page"}</p>
            <ul className={styles.tocList}>
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <button
                    className={`${styles.tocLink} ${activeId === s.id ? styles.tocLinkActive : ""}`}
                    onClick={() => handleTocClick(s.id)}
                  >
                    {s.title}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <article className={styles.content}>
          <Section
            id="introduction"
            num="1"
            title="Introduction"
            refCallback={(el) => (sectionRefs.current["introduction"] = el)}
          >
            <p>{copy.text9 ?? "AYM Yoga School (\"we\", \"us\", \"our\") respects your privacy and is committed to protecting the personal information you share with us through our learning platform (the \"Platform\"). This Privacy Policy explains what data we collect, how we use and protect it, and the rights you have over it."}</p>
            <p>{copy.text10 ?? "By using the Platform, you consent to the practices described in this policy."}</p>
          </Section>

          <Section
            id="information-we-collect"
            num="2"
            title="Information We Collect"
            refCallback={(el) =>
              (sectionRefs.current["information-we-collect"] = el)
            }
          >
            <p>{copy.text11 ?? "We collect the following categories of information:"}</p>
            <ul className={styles.list}>
              <li>
                <strong>{copy.text12 ?? "Account information"}</strong>{copy.text13 ?? " — name, email address, phone number, and password when you register."}</li>
              <li>
                <strong>{copy.text14 ?? "Profile & enrollment data"}</strong>{copy.text15 ?? " — course selections, batch details, progress, assignment submissions, and certificates earned."}</li>
              <li>
                <strong>{copy.text16 ?? "Payment information"}</strong>{copy.text17 ?? " — billing name, address, and transaction details processed via our third-party payment gateway (see Section 7)."}</li>
              <li>
                <strong>{copy.text18 ?? "Usage data"}</strong>{copy.text19 ?? " — pages visited, videos watched, time spent on lessons, device type, browser, and IP address."}</li>
              <li>
                <strong>{copy.text20 ?? "Communications"}</strong>{copy.text21 ?? " — messages you send us for support, feedback, or during live classes (chat messages, Q&A submissions)."}</li>
              <li>
                <strong>{copy.text22 ?? "Live class data"}</strong>{copy.text23 ?? " — audio, video, and chat activity during live sessions, as described in Section 4."}</li>
            </ul>
          </Section>

          <Section
            id="how-we-use"
            num="3"
            title="How We Use Your Information"
            refCallback={(el) => (sectionRefs.current["how-we-use"] = el)}
          >
            <ul className={styles.list}>
              <li>{copy.text24 ?? "To create and manage your account and course enrollments."}</li>
              <li>{copy.text25 ?? "To deliver recorded classes, live sessions, and assignments, and to track your progress."}</li>
              <li>{copy.text26 ?? "To process payments and send enrollment or payment confirmations."}</li>
              <li>{copy.text27 ?? "To communicate with you about schedule changes, course updates, or support requests."}</li>
              <li>{copy.text28 ?? "To improve the Platform, including analyzing which lessons are most useful or where students face difficulty."}</li>
              <li>{copy.text29 ?? "To detect, prevent, and address technical issues, fraud, or violations of our Terms of Service."}</li>
              <li>{copy.text30 ?? "To send you optional marketing communications, which you can opt out of at any time."}</li>
            </ul>
          </Section>

          <Section
            id="live-class-recordings"
            num="4"
            title="Live Class Recordings & Video Data"
            refCallback={(el) =>
              (sectionRefs.current["live-class-recordings"] = el)
            }
          >
            <p>{copy.text31 ?? "Live classes may be recorded for quality assurance and to make sessions available to students who could not attend live. Recordings may capture your video, audio, and any messages posted in session chat if these features are enabled on your end."}</p>
            <p>{copy.text32 ?? "Recordings are accessible only to enrolled students of the relevant course and authorized staff, and are retained only for as long as reasonably necessary for educational and record-keeping purposes as described in Section 9. If you prefer not to appear on camera, you may keep your video off during live sessions."}</p>
          </Section>

          <Section
            id="cookies"
            num="5"
            title="Cookies & Tracking Technologies"
            refCallback={(el) => (sectionRefs.current["cookies"] = el)}
          >
            <p>{copy.text33 ?? "We use cookies and similar technologies to keep you logged in, remember your preferences, and understand how you use the Platform. This includes:"}</p>
            <ul className={styles.list}>
              <li>
                <strong>{copy.text34 ?? "Essential cookies"}</strong>{copy.text35 ?? " — required for login sessions and core functionality."}</li>
              <li>
                <strong>{copy.text36 ?? "Analytics cookies"}</strong>{copy.text37 ?? " — help us understand usage patterns to improve course content and site performance."}</li>
              <li>
                <strong>{copy.text38 ?? "Preference cookies"}</strong>{copy.text39 ?? " — remember settings like video playback quality."}</li>
            </ul>
            <p>{copy.text40 ?? "You can control or disable cookies through your browser settings; however, disabling essential cookies may affect your ability to use the Platform."}</p>
          </Section>

          <Section
            id="sharing"
            num="6"
            title="How We Share Information"
            refCallback={(el) => (sectionRefs.current["sharing"] = el)}
          >
            <p>{copy.text41 ?? "We do not sell your personal information. We may share information with:"}</p>
            <ul className={styles.list}>
              <li>
                <strong>{copy.text42 ?? "Service providers"}</strong>{copy.text43 ?? " — payment gateways, video hosting and conferencing providers, email/SMS providers, and cloud hosting services, solely to operate the Platform."}</li>
              <li>
                <strong>{copy.text44 ?? "Instructors"}</strong>{copy.text45 ?? " — course instructors can view your enrollment, progress, and assignment submissions relevant to their course."}</li>
              <li>
                <strong>{copy.text46 ?? "Legal & compliance"}</strong>{copy.text47 ?? " — where required to comply with applicable law, regulation, legal process, or governmental request."}</li>
              <li>
                <strong>{copy.text48 ?? "Business transfers"}</strong>{copy.text49 ?? " — in connection with a merger, acquisition, or sale of assets, subject to continued protection under this policy."}</li>
            </ul>
          </Section>

          <Section
            id="payment-data"
            num="7"
            title="Payment Data"
            refCallback={(el) => (sectionRefs.current["payment-data"] = el)}
          >
            <p>{copy.text50 ?? "All payments are processed through PCI-DSS compliant third-party payment gateways. We do not store your full card number, CVV, or banking credentials on our servers. We retain only transaction records (amount, date, and status) necessary for invoicing, refunds, and accounting."}</p>
          </Section>

          <Section
            id="security"
            num="8"
            title="Data Storage & Security"
            refCallback={(el) => (sectionRefs.current["security"] = el)}
          >
            <p>{copy.text51 ?? "We use industry-standard technical and organizational measures — including encryption in transit, access controls, and secure hosting — to protect your data against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission or storage is 100% secure, and we cannot guarantee absolute security."}</p>
          </Section>

          <Section
            id="retention"
            num="9"
            title="Data Retention"
            refCallback={(el) => (sectionRefs.current["retention"] = el)}
          >
            <p>{copy.text52 ?? "We retain your personal information for as long as your account is active or as needed to provide you services, comply with legal obligations, resolve disputes, and enforce our agreements. Live class recordings are generally retained for the duration of the relevant course plus a reasonable review period, after which they may be archived or deleted."}</p>
          </Section>

          <Section
            id="your-rights"
            num="10"
            title="Your Rights & Choices"
            refCallback={(el) => (sectionRefs.current["your-rights"] = el)}
          >
            <p>{copy.text53 ?? "Depending on your location, you may have the right to:"}</p>
            <ul className={styles.list}>
              <li>{copy.text54 ?? "Access the personal information we hold about you."}</li>
              <li>{copy.text55 ?? "Request correction of inaccurate or incomplete data."}</li>
              <li>{copy.text56 ?? "Request deletion of your personal information, subject to legal and contractual retention requirements."}</li>
              <li>{copy.text57 ?? "Withdraw consent for optional data uses, such as marketing communications."}</li>
              <li>{copy.text58 ?? "Request a copy of your data in a portable format."}</li>
            </ul>
            <p id="social-data">Google and Facebook sign-in use your provider ID, available name, email, verification status and profile picture to identify your account and complete registration. To request deletion of linked sign-in data, email <a href="mailto:support@aymyogaschool.com">support@aymyogaschool.com</a> from your registered email with the subject &quot;Social login data deletion&quot;. Specify Google or Facebook and whether you also want your school account deleted. Never send passwords or verification codes.</p>
            <p>{copy.text59 ?? "To exercise any of these rights, contact us using the details in Section 15. We will respond within a reasonable timeframe as required by applicable law."}</p>
          </Section>

          <Section
            id="children"
            num="11"
            title="Children's Privacy"
            refCallback={(el) => (sectionRefs.current["children"] = el)}
          >
            <p>{copy.text60 ?? "The Platform is not intended for children under 16. We do not knowingly collect personal information from children under 16 without verified parental or guardian consent. If you believe a child has provided us personal data without appropriate consent, please contact us so we can remove it."}</p>
          </Section>

          <Section
            id="international"
            num="12"
            title="International Data Transfers"
            refCallback={(el) => (sectionRefs.current["international"] = el)}
          >
            <p>{copy.text61 ?? "Your information may be stored or processed on servers located outside your country of residence, including in countries where our service providers operate. Where this occurs, we take reasonable steps to ensure your data continues to receive an adequate level of protection consistent with this policy."}</p>
          </Section>

          <Section
            id="changes"
            num="13"
            title="Changes to This Policy"
            refCallback={(el) => (sectionRefs.current["changes"] = el)}
          >
            <p>{copy.text62 ?? "We may update this Privacy Policy from time to time to reflect changes in our practices or for legal, operational, or regulatory reasons. Material changes will be communicated via email or an in-Platform notice. The \"Updated\" date at the top of this page reflects the most recent revision."}</p>
          </Section>

          <Section
            id="grievance"
            num="14"
            title="Grievance Officer"
            refCallback={(el) => (sectionRefs.current["grievance"] = el)}
          >
            <p>{copy.text63 ?? "In accordance with applicable Indian data protection and information technology regulations, we have designated a Grievance Officer to address any concerns or complaints regarding this Privacy Policy or the handling of your personal data."}</p>
            <ul className={styles.list}>
              <li>{copy.text64 ?? "Name: Grievance Officer, AYM Yoga School"}</li>
              <li>{copy.text65 ?? "Email:"}{" "}
                <a
                  href="mailto:grievance@aymyogaschool.com"
                  className={styles.inlineLink}
                >
                  grievance@aymyogaschool.com
                </a>
              </li>
              <li>{copy.text66 ?? "Location: Dehradun, Uttarakhand, India"}</li>
            </ul>
            <p>{copy.text67 ?? "We aim to acknowledge grievances within 24 hours and resolve them within 30 days."}</p>
          </Section>

          <Section
            id="contact"
            num="15"
            title="Contact Us"
            refCallback={(el) => (sectionRefs.current["contact"] = el)}
          >
            <p>{copy.text68 ?? "If you have any questions about this Privacy Policy or how we handle your data, please contact us at"}{" "}
              <a
                href="mailto:support@aymyogaschool.com"
                className={styles.inlineLink}
              >
                support@aymyogaschool.com
              </a>
              .
            </p>
          </Section>

          <div className={styles.footerNote}>
            <p>{copy.text69 ?? "This policy should be read alongside our"}{" "}
              <Link href={copy.href70 ?? "/terms-of-service"} className={styles.inlineLink}>{copy.text71 ?? "Terms of Service"}</Link>
              .
            </p>
          </div>
        </article>
      </div>
    </main>
  );
}

function Section({
  id,
  num,
  title,
  children,
  refCallback,
}: {
  id: string;
  num: string;
  title: string;
  children: React.ReactNode;
  refCallback: (el: HTMLElement | null) => void;
}) {
  return (
    <section id={id} ref={refCallback} className={styles.section}>
      <span className={styles.sectionNumber}>{num}</span>
      <h2 className={styles.sectionTitle}>{title}</h2>
      <div className={styles.sectionBody}>{children}</div>
    </section>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      style={{
        transform: open ? "rotate(180deg)" : "none",
        transition: "transform 0.2s",
      }}
    >
      <path
        d="M6 9l6 6 6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
