"use client";
import { revealDepth } from "../revealDepth";
import { useCopy } from "@/app/lib/site";


import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Award, Download, Lock } from "lucide-react";
import styles from "./Certifications.module.css";
import { fetchMe, type AuthUser } from "@/app/lib/roleAuth";
import {
  getCertificates,
  getEnrollments,
  type Certificate as ApiCertificate,
  type Enrollment,
} from "@/app/lib/studentApi";

type Certification = {
  id: string;
  name: string;
  tags: string;
  badges: { icon: string; bg: string }[];
  description?: string;
  courseSlug?: string;
  icons?: string;
};

const originalcertifications: Certification[] = [
  {
    id: "cert1",
    name: "Yoga Alliance RYT-200",
    tags: "Hatha, Vinyasa, Ashtanga",
    description:
      "Internationally recognized 200-hour teacher training certification",
    courseSlug: "",
    badges: [
      { icon: "🧘", bg: "linear-gradient(135deg, #f0923f, #d9631a)" },
      { icon: "🕉", bg: "#ffffff" },
      { icon: "🧘‍♀️", bg: "linear-gradient(135deg, #f6b26b, #e67e22)" },
      { icon: "☀️", bg: "#ffffff" },
      { icon: "🪷", bg: "linear-gradient(135deg, #d9631a, #b34e15)" },
      { icon: "🧘", bg: "#ffffff" },
    ],
  },
  {
    id: "cert2",
    name: "AYM Ayurveda Certificate",
    tags: "Nutrition, Doshas, Ritucharya",
    description:
      "Comprehensive Ayurveda certification covering classical texts",
    courseSlug: "",
    badges: [
      { icon: "🌿", bg: "linear-gradient(135deg, #17a37a, #0f8163)" },
      { icon: "🥗", bg: "#ffffff" },
      { icon: "🌾", bg: "linear-gradient(135deg, #2f9e6e, #1c7a53)" },
      { icon: "💧", bg: "#ffffff" },
      { icon: "🌱", bg: "linear-gradient(135deg, #17a37a, #0f8163)" },
      { icon: "🍵", bg: "#ffffff" },
    ],
  },
  {
    id: "cert3",
    name: "Meditation & Breathwork",
    tags: "Pranayama, Mindfulness",
    description: "Master ancient meditation and breathing techniques",
    courseSlug: "",
    badges: [
      { icon: "🌬", bg: "linear-gradient(135deg, #6c63d1, #4b3fa0)" },
      { icon: "🧠", bg: "#ffffff" },
      { icon: "✨", bg: "linear-gradient(135deg, #8a7fe0, #6c63d1)" },
      { icon: "🕯", bg: "#ffffff" },
      { icon: "🔮", bg: "linear-gradient(135deg, #4b3fa0, #362d78)" },
      { icon: "🌙", bg: "#ffffff" },
    ],
  },
];

const badgeBackgrounds = [
  "linear-gradient(135deg, #f0923f, #d9631a)",
  "#ffffff",
  "linear-gradient(135deg, #17a37a, #0f8163)",
  "linear-gradient(135deg, #6c63d1, #4b3fa0)",
];

export default function Certifications() {
  const copy = useCopy<Record<string,string> & {certifications:typeof originalcertifications}>("certifications");
  const certifications = (copy.certifications ?? originalcertifications).map(
    (c, i) => ({
      ...c,
      badges:
        c.badges && c.badges.length
          ? c.badges
          : (c.icons ?? "")
              .split("|")
              .filter(Boolean)
              .map((icon, j) => ({
                icon: icon.trim(),
                bg: badgeBackgrounds[(i + j) % badgeBackgrounds.length],
              })),
    })
  );

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [certificates, setCertificates] = useState<ApiCertificate[]>([]);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    let active = true;
    fetchMe()
      .then(async (u) => {
        if (!active) return;
        setUser(u);
        if (u?.role === "user") {
          const [e, c] = await Promise.all([
            getEnrollments().catch(() => [] as Enrollment[]),
            getCertificates().catch(() => [] as ApiCertificate[]),
          ]);
          if (active) {
            setEnrollments(e);
            setCertificates(c);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setAuthChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  // courseSlug -> { enrollment, certificate }
  const progressBySlug = useMemo(() => {
    const map = new Map<
      string,
      { enrollment: Enrollment; certificate?: ApiCertificate }
    >();
    for (const e of enrollments) {
      const slug = e.course?.slug;
      if (!slug) continue;
      map.set(slug, {
        enrollment: e,
        certificate: certificates.find((c) => c.courseId === e.courseId),
      });
    }
    return map;
  }, [enrollments, certificates]);

  const isStudent = user?.role === "user";
  const studentCerts = isStudent
    ? certifications.filter((c) => c.courseSlug && progressBySlug.has(c.courseSlug))
    : [];

  const thumb = (cert: Certification) => (
    <div ref={revealDepth} className={styles.thumb}>
      {cert.badges.map((b, i) => (
        <span
          key={i}
          className={styles.badgeIcon}
          style={{
            background: b.bg,
            color: b.bg === "#ffffff" ? "#302426" : "#ffffff",
            animationDelay: `${i * 0.1}s`,
          }}
        >
          {b.icon}
        </span>
      ))}
    </div>
  );

  const cardBody = (cert: Certification) => (
    <>
      <h3 className={styles.name}>{cert.name}</h3>
      <p className={styles.tags}>{cert.tags}</p>
      {cert.description && (
        <p className={styles.description}>{cert.description}</p>
      )}
    </>
  );

  return (
    <section className={styles.section}>
      {/* Decorative Elements */}
      <div className={styles.decorativeCircle1} />
      <div className={styles.decorativeCircle2} />
      <div className={styles.decorativeLine} />

      <div className={styles.textCol}>
        <div className={styles.badge}>
          <span className={styles.badgeDot} />
          <span className={styles.eyebrow}>{copy.text1 ?? "CERTIFICATIONS"}</span>
        </div>

        <h2 ref={revealDepth} className={styles.heading}>{copy.text2 ?? "Get certified and get"}{" "}
          <span className={styles.headingAccent}>{copy.text3 ?? "ahead"}</span>{copy.text4 ?? " in your practice"}</h2>
        <p className={styles.text}>{copy.text5 ?? "Every AYM course path ends with a recognized certificate — with practice assessments and instructor sign-off along the way."}</p>
        <Link href="/all-courses" className={styles.link}>{copy.text6 ?? "Explore certifications"}<svg viewBox="0 0 20 20" className={styles.linkArrow}>
            <line
              x1="4"
              y1="10"
              x2="15"
              y2="10"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <polyline
              points="10.5 5 15.5 10 10.5 15"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      </div>

      <div className={styles.cards}>
        {/* Logged-in student: only certifications for their enrolled courses */}
        {isStudent && authChecked ? (
          studentCerts.length === 0 ? (
            <div className={styles.emptyCard}>
              <Award size={28} className={styles.emptyIcon} />
              <p className={styles.emptyTitle}>No certification courses yet</p>
              <p className={styles.emptyText}>
                Enroll in a course to start earning your certification.
              </p>
              <Link href="/all-courses" className={styles.emptyLink}>
                Explore courses →
              </Link>
            </div>
          ) : (
            studentCerts.map((cert) => {
              const entry = progressBySlug.get(cert.courseSlug!);
              const enrollment = entry?.enrollment;
              const certificate = entry?.certificate;
              const pct = Math.min(100, Math.max(0, enrollment?.progressPercent ?? 0));
              const completed =
                !!certificate ||
                enrollment?.status === "completed" ||
                pct >= 100;
              const isHovered = hoveredId === cert.id;
              return (
                <div
                  key={cert.id}
                  className={`${styles.card} ${isHovered ? styles.cardHovered : ""}`}
                  onMouseEnter={() => setHoveredId(cert.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <div className={styles.cardGlow} />
                  {thumb(cert)}
                  {cardBody(cert)}
                  <div className={styles.cardFooter}>
                    {completed ? (
                      <>
                        <span className={styles.certBadge}>
                          <Award size={14} /> Certified
                        </span>
                        {certificate?.fileUrl ? (
                          <a
                            href={certificate.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={styles.downloadBtn}
                          >
                            <Download size={14} /> Download
                          </a>
                        ) : (
                          <Link href="/studentdashboard/profile" className={styles.downloadBtn}>
                            View certificate
                          </Link>
                        )}
                      </>
                    ) : (
                      <div className={styles.lockWrap}>
                        <span className={styles.lockRow}>
                          <Lock size={13} /> {pct}% complete
                        </span>
                        <div className={styles.progressTrack}>
                          <div
                            className={styles.progressFill}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className={styles.lockHint}>Finish the course to unlock</span>
                      </div>
                    )}
                  </div>
                  {!completed && cert.courseSlug && (
                    <Link href={`/course/${cert.courseSlug}`} className={styles.continueLink}>
                      Continue course →
                    </Link>
                  )}
                </div>
              );
            })
          )
        ) : (
          certifications.map((cert) => {
            const isHovered = hoveredId === cert.id;
            return (
              <Link
                key={cert.id}
                href={cert.courseSlug ? `/course/${cert.courseSlug}` : "/all-courses"}
                className={`${styles.card} ${isHovered ? styles.cardHovered : ""}`}
                onMouseEnter={() => setHoveredId(cert.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                <div className={styles.cardGlow} />
                {thumb(cert)}
                {cardBody(cert)}
                <div className={styles.cardFooter}>
                  <span className={styles.certBadge}>{copy.text7 ?? "✓ Certified"}</span>
                  <span className={styles.learnMoreBtn}>{copy.text8 ?? "Learn More"}<svg viewBox="0 0 20 20" className={styles.cardArrow}>
                      <line
                        x1="4"
                        y1="10"
                        x2="15"
                        y2="10"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                      <polyline
                        points="10.5 5 15.5 10 10.5 15"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </section>
  );
}
