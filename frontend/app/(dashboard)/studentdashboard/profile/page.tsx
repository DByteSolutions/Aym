"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Lock,
  BookOpen,
  Award,
  IndianRupee,
  Eye,
  EyeOff,
  Check,
  Camera,
  ShieldCheck,
  Clock3,
  Download,
  RefreshCcw,
  Video,
  Receipt,
  TrendingUp,
  CheckCircle2,
  XCircle,
  QrCode,
  CalendarDays,
  PlayCircle,
  BellRing,
  Layers,
  History,
  Inbox,
} from "lucide-react";
import { api, fetchMe, type AuthUser } from "@/app/lib/roleAuth";
import {
  getEnrollments,
  getCertificates,
  getPaymentHistory,
  getMyMeetings,
  type Enrollment,
  type Certificate as ApiCertificate,
  type PaymentRecord as ApiPayment,
  type Meeting,
} from "@/app/lib/studentApi";
import styles from "./page.module.css";

type Tab =
  | "personal"
  | "security"
  | "purchased"
  | "subscriptions"
  | "liveClasses"
  | "certificates"
  | "payments"
  | "progress";

/* ------------------------------------------------------------------ */
/*  TODO: move all the mock data below into app/data/profile.ts (or   */
/*  fetch it from your API) once real endpoints are ready.            */
/* ------------------------------------------------------------------ */

type SubscriptionStatus = "active" | "expired" | "cancelled";

interface Subscription {
  id: string;
  planName: string;
  description: string;
  status: SubscriptionStatus;
  startDate: string;
  renewalDate: string;
  price: number;
  billingCycle: "Monthly" | "Yearly";
  autoRenew: boolean;
}

const subscriptions: Subscription[] = []; // no subscription billing yet — one-time course purchases only

interface UpcomingLiveClass {
  id: string;
  title: string;
  courseTitle: string;
  instructor: string;
  day: string;
  month: string;
  time: string;
  duration: string;
  platform: string;
  isLive: boolean;
}

interface Certificate {
  id: string;
  courseTitle: string;
  instructor: string;
  issueDate: string;
  certificateId: string;
  grade?: string;
}

type PaymentStatus = "success" | "failed" | "pending";

interface PaymentRecord {
  id: string;
  date: string;
  description: string;
  amount: number;
  method: string;
  status: PaymentStatus;
  invoiceAvailable: boolean;
}

interface CourseProgressItem {
  id: string;
  title: string;
  instructor: string;
  totalModules: number;
  completedModules: number;
  progress: number;
  lastAccessed: string;
}

const TABS: { id: Tab; label: string; icon: typeof User }[] = [
  { id: "personal", label: "Personal Info", icon: User },
  { id: "security", label: "Security", icon: Lock },
  { id: "purchased", label: "Purchased Courses", icon: BookOpen },
  { id: "subscriptions", label: "Active Subscriptions", icon: RefreshCcw },
  { id: "liveClasses", label: "Upcoming Live Classes", icon: Video },
  { id: "certificates", label: "Certificates", icon: Award },
  { id: "payments", label: "Payment History", icon: Receipt },
  { id: "progress", label: "Course Progress", icon: TrendingUp },
];

function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Inbox;
  title: string;
  description: string;
}) {
  return (
    <div className={styles.emptyState}>
      <div className={styles.emptyIcon}>
        <Icon size={22} />
      </div>
      <p className={styles.emptyTitle}>{title}</p>
      <p className={styles.emptyDesc}>{description}</p>
    </div>
  );
}

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<Tab>("personal");

  // API data
  const [me, setMe] = useState<AuthUser | null>(null);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [apiCertificates, setApiCertificates] = useState<ApiCertificate[]>([]);
  const [apiPayments, setApiPayments] = useState<ApiPayment[]>([]);
  const [apiMeetings, setApiMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);

  useEffect(() => {
    Promise.all([
      fetchMe(),
      getEnrollments().catch(() => []),
      getCertificates().catch(() => []),
      getPaymentHistory().catch(() => []),
      getMyMeetings().catch(() => []),
    ])
      .then(([user, enr, certs, pays, meetings]) => {
        setMe(user);
        setEnrollments(enr as Enrollment[]);
        setApiCertificates(certs);
        setApiPayments(pays);
        setApiMeetings(meetings);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const avatar = me?.avatar;
    if (!avatar) {
      setPhotoUrl(null);
      return;
    }
    if (/^https?:\/\//.test(avatar)) {
      setPhotoUrl(avatar);
      return;
    }
    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";
    fetch(`${apiBase}/media/resolve?key=${encodeURIComponent(avatar)}&kind=image`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((d) => {
        const url = d?.url || d?.data?.url;
        if (url) setPhotoUrl(url);
      })
      .catch(() => {});
  }, [me?.avatar]);

  const handlePhotoUpload = async (file: File | null) => {
    if (!file) return;
    setPhotoUploading(true);
    try {
      const form = new FormData();
      form.append("image", file);
      const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";
      const res = await fetch(`${apiBase}/user/upload/avatar`, {
        method: "POST",
        credentials: "include",
        body: form,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) {
        throw new Error(data.message || "Upload failed");
      }
      const key = data.avatar || data.data?.avatar;
      setMe((prev) => (prev ? { ...prev, avatar: key } : prev));
    } catch (e: any) {
      alert(e?.message || "Photo upload failed");
    } finally {
      setPhotoUploading(false);
    }
  };

  /* ---------------- derived profile data ---------------- */

  const nameParts = (me?.name || "").trim().split(/\s+/).filter(Boolean);
  const firstName = nameParts[0] || "";
  const lastName = nameParts.slice(1).join(" ");
  const initials = nameParts.map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "?";
  const memberSince = me?.createdAt
    ? new Date(me.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })
    : "";

  const userProfile = {
    id: me?.id || "",
    firstName,
    lastName,
    email: me?.email || "",
    phone: me?.phone || "",
    location: "",
    bio: me?.bio || "",
    avatarInitials: initials,
    role: "Student",
    memberSince,
  };

  const purchasedCourses = enrollments.map((e) => ({
    id: e.course?.slug || e.course?.id || e.courseId || e.id,
    courseId: e.courseId,
    title: e.course?.courseName || e.course?.title || "Course",
    instructor: e.course?.instructorName || "",
    progress: e.progressPercent || 0,
    status: (e.status === "completed" ? "completed" : "in-progress") as
      | "completed"
      | "in-progress",
    purchasedOn: e.enrolledAt
      ? new Date(e.enrolledAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
      : "",
    pricePaid: e.course?.price?.newPrice ?? 0,
    certificateAvailable: e.status === "completed",
  }));

  const profileStats = {
    totalCourses: purchasedCourses.length,
    completedCourses: purchasedCourses.filter((c) => c.status === "completed").length,
    certificatesEarned: purchasedCourses.filter((c) => c.certificateAvailable).length,
    totalSpent: purchasedCourses.reduce((sum, c) => sum + c.pricePaid, 0),
  };

  const fmtDate = (d?: string | null) =>
    d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "";

  const certificates: Certificate[] = apiCertificates.map((c) => ({
    id: c.id,
    courseTitle: c.courseTitle || "Course",
    instructor: "",
    issueDate: fmtDate(c.issuedOn),
    certificateId: c.certificateNumber,
  }));

  const paymentHistory: PaymentRecord[] = apiPayments.map((p) => ({
    id: p.id,
    date: fmtDate(p.createdAt),
    description: `${p.courseTitle || "Course"} — ${p.gateway === "razorpay" ? "Razorpay" : "Stripe"}`,
    amount: p.amount,
    method: p.gateway === "razorpay" ? "Razorpay" : "Card",
    status: p.status === "paid" ? "success" : p.status === "failed" ? "failed" : "pending",
    invoiceAvailable: p.status === "paid",
  }));

  const courseProgress: CourseProgressItem[] = enrollments.map((e) => {
    const total = (e.course?.modules || []).reduce(
      (s: number, m: any) => s + (m.lessons || []).filter((l: any) => l.status !== "draft").length,
      0,
    );
    const completed = (e.progress || []).filter((p) => p.completed).length;
    return {
      id: e.course?.slug || e.course?.id || e.courseId || e.id,
      title: e.course?.courseName || e.course?.title || "Course",
      instructor: e.course?.instructorName || "",
      totalModules: total || completed || 1,
      completedModules: completed,
      progress: e.progressPercent || 0,
      lastAccessed: e.enrolledAt ? new Date(e.enrolledAt).toLocaleDateString("en-IN") : "",
    };
  });

  const upcomingLiveClasses: UpcomingLiveClass[] = apiMeetings
    .filter((m) => new Date(m.startDateTime || m.scheduledAt) >= new Date(Date.now() - 24 * 60 * 60 * 1000))
    .slice(0, 10)
    .map((m) => {
      const d = new Date(m.startDateTime || m.scheduledAt);
      return {
        id: m.id,
        title: m.title,
        courseTitle: m.courseTitle || "General",
        instructor: m.instructorName || "",
        day: String(d.getDate()).padStart(2, "0"),
        month: d.toLocaleDateString("en-IN", { month: "short" }),
        time: m.scheduledTime || d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
        duration: `${m.durationMinutes || 60} min`,
        platform: m.platform === "zoom" ? "Zoom" : "Google Meet",
        isLive: false,
      };
    });

  // Personal info form state
  const [editFirstName, setEditFirstName] = useState("");
  const [editLastName, setEditLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [personalSaved, setPersonalSaved] = useState(false);
  const [personalError, setPersonalError] = useState("");
  const [savingPersonal, setSavingPersonal] = useState(false);

  // Sync form once profile loads
  useEffect(() => {
    if (!me) return;
    setEditFirstName(firstName);
    setEditLastName(lastName);
    setPhone(me.phone || "");
    setBio(me.bio || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me]);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSaved, setPasswordSaved] = useState(false);

  // Auto-clear success banners
  useEffect(() => {
    if (!personalSaved) return;
    const t = setTimeout(() => setPersonalSaved(false), 2500);
    return () => clearTimeout(t);
  }, [personalSaved]);

  useEffect(() => {
    if (!passwordSaved) return;
    const t = setTimeout(() => setPasswordSaved(false), 2500);
    return () => clearTimeout(t);
  }, [passwordSaved]);

  const handleSavePersonal = async (e: React.FormEvent) => {
    e.preventDefault();
    setPersonalError("");
    setSavingPersonal(true);
    const res = await api("/auth/me", {
      method: "PUT",
      body: {
        name: `${editFirstName.trim()} ${editLastName.trim()}`.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
      },
    });
    setSavingPersonal(false);
    if (res.ok) {
      setPersonalSaved(true);
      fetchMe().then(setMe);
    } else {
      setPersonalError(res.data?.message || "Could not save profile. Please try again.");
    }
  };

  const passwordRules = [
    { label: "At least 8 characters", valid: newPassword.length >= 8 },
    { label: "One uppercase letter", valid: /[A-Z]/.test(newPassword) },
    { label: "One number", valid: /\d/.test(newPassword) },
  ];

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");

    if (!currentPassword) {
      setPasswordError("Enter your current password.");
      return;
    }
    if (!passwordRules.every((r) => r.valid)) {
      setPasswordError("New password doesn't meet the requirements below.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation don't match.");
      return;
    }

    const res = await api("/auth/change-password", {
      method: "POST",
      body: { currentPassword, newPassword },
    });
    if (res.ok) {
      setPasswordSaved(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } else {
      setPasswordError(res.data?.message || "Could not update password. Please try again.");
    }
  };

  const totalPaid = paymentHistory
    .filter((p) => p.status === "success")
    .reduce((sum, p) => sum + p.amount, 0);

  const successfulPayments = paymentHistory.filter(
    (p) => p.status === "success",
  ).length;

  return (
    <div className={styles.page}>
      {/* Profile header */}
      <div className={styles.headerCard}>
        <div className={styles.avatarWrap}>
          <div className={styles.avatar}>
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoUrl} alt="" style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
            ) : (
              userProfile.avatarInitials
            )}
          </div>
          <label className={styles.avatarEditBtn} aria-label="Change photo" style={{ cursor: "pointer" }}>
            <Camera size={13} />
            <input
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              disabled={photoUploading}
              onChange={(e) => {
                handlePhotoUpload(e.target.files?.[0] || null);
                e.target.value = "";
              }}
            />
          </label>
        </div>

        <div className={styles.headerInfo}>
          <h1 className={styles.name}>
            {userProfile.firstName} {userProfile.lastName}
          </h1>
          <p className={styles.role}>
            {userProfile.role} • Member since {userProfile.memberSince}
          </p>
          <p className={styles.email}>
            <Mail size={13} /> {userProfile.email}
          </p>
        </div>

        <div className={styles.headerStats}>
          <div className={styles.statBadge}>
            <span className={styles.statValue}>
              {profileStats.totalCourses}
            </span>
            <span className={styles.statLabel}>Courses</span>
          </div>
          <div className={styles.statBadge}>
            <span className={styles.statValue}>
              {profileStats.completedCourses}
            </span>
            <span className={styles.statLabel}>Completed</span>
          </div>
          <div className={styles.statBadge}>
            <span className={styles.statValue}>
              {profileStats.certificatesEarned}
            </span>
            <span className={styles.statLabel}>Certificates</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`${styles.tab} ${activeTab === id ? styles.activeTab : ""}`}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={16} />
            {label}
            {id === "purchased" && ` (${purchasedCourses.length})`}
          </button>
        ))}
      </div>

      {/* Personal Info */}
      {activeTab === "personal" && (
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Personal information</h3>
          <p className={styles.panelSubtitle}>
            Update your name and contact details. Your email is used to sign in
            and can&apos;t be changed here.
          </p>

          <form className={styles.form} onSubmit={handleSavePersonal}>
            <div className={styles.formRow}>
              <div className={styles.field}>
                <label className={styles.label}>First name</label>
                <input
                  className={styles.input}
                  value={editFirstName}
                  onChange={(e) => setEditFirstName(e.target.value)}
                  required
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Last name</label>
                <input
                  className={styles.input}
                  value={editLastName}
                  onChange={(e) => setEditLastName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Email address</label>
              <div className={styles.disabledInputWrap}>
                <Mail size={15} className={styles.disabledInputIcon} />
                <input
                  className={styles.disabledInput}
                  value={userProfile.email}
                  disabled
                />
                <span className={styles.lockedTag}>
                  <Lock size={11} /> Locked
                </span>
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.field}>
                <label className={styles.label}>Phone number</label>
                <div className={styles.inputWithIcon}>
                  <Phone size={15} className={styles.inputIcon} />
                  <input
                    className={styles.input}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 00000 00000"
                  />
                </div>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Location</label>
                <div className={styles.inputWithIcon}>
                  <MapPin size={15} className={styles.inputIcon} />
                  <input
                    className={styles.input}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="City, State"
                  />
                </div>
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Bio</label>
              <textarea
                className={styles.textarea}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                placeholder="Tell other learners a little about yourself"
                maxLength={220}
              />
              <span className={styles.charCount}>{bio.length}/220</span>
            </div>

            {personalError && <p className={styles.errorMsg}>{personalError}</p>}

            <div className={styles.formFooter}>
              {personalSaved && (
                <span className={styles.savedMsg}>
                  <Check size={14} /> Changes saved
                </span>
              )}
              <button type="submit" className={styles.primaryBtn} disabled={savingPersonal}>
                {savingPersonal ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Security */}
      {activeTab === "security" && (
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Change password</h3>
          <p className={styles.panelSubtitle}>
            Choose a strong password you&apos;re not using anywhere else.
          </p>

          <form className={styles.form} onSubmit={handleSavePassword}>
            <div className={styles.field}>
              <label className={styles.label}>Current password</label>
              <div className={styles.passwordInputWrap}>
                <input
                  className={styles.input}
                  type={showCurrent ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                />
                <button
                  type="button"
                  className={styles.eyeBtn}
                  onClick={() => setShowCurrent((v) => !v)}
                  aria-label={showCurrent ? "Hide password" : "Show password"}
                >
                  {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.field}>
                <label className={styles.label}>New password</label>
                <div className={styles.passwordInputWrap}>
                  <input
                    className={styles.input}
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                  />
                  <button
                    type="button"
                    className={styles.eyeBtn}
                    onClick={() => setShowNew((v) => !v)}
                    aria-label={showNew ? "Hide password" : "Show password"}
                  >
                    {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Confirm new password</label>
                <input
                  className={styles.input}
                  type={showNew ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                />
              </div>
            </div>

            <ul className={styles.rulesList}>
              {passwordRules.map((rule) => (
                <li
                  key={rule.label}
                  className={`${styles.ruleItem} ${rule.valid ? styles.ruleValid : ""}`}
                >
                  <Check size={13} />
                  {rule.label}
                </li>
              ))}
            </ul>

            {passwordError && (
              <p className={styles.errorMsg}>{passwordError}</p>
            )}

            <div className={styles.formFooter}>
              {passwordSaved && (
                <span className={styles.savedMsg}>
                  <ShieldCheck size={14} /> Password updated
                </span>
              )}
              <button type="submit" className={styles.primaryBtn}>
                Update password
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Purchased courses */}
      {activeTab === "purchased" && (
        <div className={styles.panel}>
          <div className={styles.coursesHeaderRow}>
            <div>
              <h3 className={styles.panelTitle}>Purchased courses</h3>
              <p className={styles.panelSubtitle}>
                Everything you&apos;ve purchased so far.
              </p>
            </div>
            <div className={styles.totalSpent}>
              <IndianRupee size={14} />
              <span>
                {profileStats.totalSpent.toLocaleString()} total spent
              </span>
            </div>
          </div>

          {purchasedCourses.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No courses yet"
              description="Courses you purchase will show up here with their purchase history."
            />
          ) : (
            <div className={styles.courseList}>
              {purchasedCourses.map((course) => (
                <div key={course.id} className={styles.courseRow}>
                  <div className={styles.courseRowThumb} />
                  <div className={styles.courseRowInfo}>
                    <h4 className={styles.courseRowTitle}>{course.title}</h4>
                    <p className={styles.courseRowInstructor}>
                      By {course.instructor}
                    </p>
                    <div className={styles.courseRowMeta}>
                      <span>
                        <Clock3 size={12} /> Purchased {course.purchasedOn}
                      </span>
                      <span>₹{course.pricePaid.toLocaleString()}</span>
                      <span
                        className={`${styles.statusTag} ${
                          course.status === "completed"
                            ? styles.statusCompleted
                            : styles.statusInProgress
                        }`}
                      >
                        {course.status === "completed"
                          ? "Completed"
                          : "In progress"}
                      </span>
                    </div>
                    {course.status !== "completed" && (
                      <div className={styles.miniProgressBar}>
                        <div
                          className={styles.miniProgressFill}
                          style={{ width: `${course.progress}%` }}
                        />
                      </div>
                    )}
                  </div>
                  <div className={styles.courseRowActions}>
                    {course.certificateAvailable && (
                      <button className={styles.certBtn}>
                        <Award size={14} /> Certificate
                      </button>
                    )}
                    <Link
                      href={`/studentdashboard/learn/${course.id}`}
                      className={styles.continueBtn}
                    >
                      {course.status === "completed" ? "Review" : "Continue"}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Active subscriptions */}
      {activeTab === "subscriptions" && (
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Active subscriptions</h3>
          <p className={styles.panelSubtitle}>
            Manage your recurring plans, renewal dates, and auto-renew settings.
          </p>

          {subscriptions.length === 0 ? (
            <EmptyState
              icon={RefreshCcw}
              title="No subscriptions"
              description="Your active plans and their renewal dates will appear here."
            />
          ) : (
            <div className={styles.subscriptionGrid}>
              {subscriptions.map((sub) => (
                <div key={sub.id} className={styles.subscriptionCard}>
                  <div className={styles.subscriptionTop}>
                    <span className={styles.planName}>{sub.planName}</span>
                    <span
                      className={`${styles.statusPill} ${
                        sub.status === "active"
                          ? styles.statusActive
                          : sub.status === "expired"
                            ? styles.statusExpired
                            : styles.statusCancelled
                      }`}
                    >
                      {sub.status}
                    </span>
                  </div>
                  <p className={styles.planDesc}>{sub.description}</p>

                  <div className={styles.subscriptionMeta}>
                    <div className={styles.metaItem}>
                      <span className={styles.metaLabel}>Started</span>
                      <span className={styles.metaValue}>{sub.startDate}</span>
                    </div>
                    <div className={styles.metaItem}>
                      <span className={styles.metaLabel}>
                        {sub.status === "expired" ? "Expired on" : "Renews on"}
                      </span>
                      <span className={styles.metaValue}>
                        {sub.renewalDate}
                      </span>
                    </div>
                    <div className={styles.metaItem}>
                      <span className={styles.metaLabel}>Billing</span>
                      <span className={styles.metaValue}>
                        {sub.billingCycle}
                      </span>
                    </div>
                    <div className={styles.metaItem}>
                      <span className={styles.metaLabel}>Price</span>
                      <span className={styles.metaValue}>
                        ₹{sub.price.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className={styles.subscriptionFooter}>
                    <span className={styles.autoRenewTag}>
                      {sub.autoRenew ? (
                        <CheckCircle2 size={14} color="#4caf50" />
                      ) : (
                        <XCircle size={14} color="#c62828" />
                      )}
                      Auto-renew {sub.autoRenew ? "on" : "off"}
                    </span>
                    <button className={styles.manageBtn}>Manage plan</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Upcoming live classes */}
      {activeTab === "liveClasses" && (
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Upcoming live classes</h3>
          <p className={styles.panelSubtitle}>
            Sessions scheduled across your enrolled courses.
          </p>

          {upcomingLiveClasses.length === 0 ? (
            <EmptyState
              icon={Video}
              title="No live classes scheduled"
              description="Once an instructor schedules a live session for your course, it'll show up here."
            />
          ) : (
            <div className={styles.liveClassList}>
              {upcomingLiveClasses.map((lc) => (
                <div key={lc.id} className={styles.liveClassRow}>
                  <div className={styles.dateBox}>
                    <span className={styles.dateDay}>{lc.day}</span>
                    <span className={styles.dateMonth}>{lc.month}</span>
                  </div>
                  <div className={styles.liveClassInfo}>
                    <h4 className={styles.liveClassTitle}>{lc.title}</h4>
                    <p className={styles.liveClassCourse}>
                      {lc.courseTitle} • {lc.instructor}
                    </p>
                    <div className={styles.liveClassMeta}>
                      <span>
                        <Clock3 size={12} /> {lc.time}
                      </span>
                      <span>
                        <CalendarDays size={12} /> {lc.duration}
                      </span>
                      <span>
                        <Video size={12} /> {lc.platform}
                      </span>
                      {lc.isLive && (
                        <span>
                          <i className={styles.liveDot} /> Live now
                        </span>
                      )}
                    </div>
                  </div>
                  {lc.isLive ? (
                    <button
                      className={`${styles.joinBtn} ${styles.joinBtnLive}`}
                    >
                      <PlayCircle size={14} /> Join now
                    </button>
                  ) : (
                    <button className={styles.reminderBtn}>
                      <BellRing size={14} /> Set reminder
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Certificates */}
      {activeTab === "certificates" && (
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Certificates</h3>
          <p className={styles.panelSubtitle}>
            Download or verify certificates for courses you&apos;ve completed.
          </p>

          {certificates.length === 0 ? (
            <EmptyState
              icon={Award}
              title="No certificates yet"
              description="Complete a course to earn your first certificate."
            />
          ) : (
            <div className={styles.certGrid}>
              {certificates.map((cert) => (
                <div key={cert.id} className={styles.certCard}>
                  <div className={styles.certIconWrap}>
                    <Award size={20} />
                  </div>
                  <h4 className={styles.certCourseTitle}>{cert.courseTitle}</h4>
                  <p className={styles.certInstructor}>By {cert.instructor}</p>

                  <div className={styles.certMetaRow}>
                    <span>Issued {cert.issueDate}</span>
                    {cert.grade && <span>{cert.grade}</span>}
                  </div>
                  <div
                    className={styles.certMetaRow}
                    style={{ borderTop: "none", paddingTop: 0 }}
                  >
                    <span className={styles.certId}>{cert.certificateId}</span>
                  </div>

                  <div className={styles.certActions}>
                    <button className={styles.certDownloadBtn}>
                      <Download size={13} /> Download
                    </button>
                    <button className={styles.certVerifyBtn}>
                      <QrCode size={13} /> Verify
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Payment history */}
      {activeTab === "payments" && (
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Payment history</h3>
          <p className={styles.panelSubtitle}>
            All transactions across course purchases and subscriptions.
          </p>

          <div className={styles.paymentSummary}>
            <div className={styles.paymentSummaryCard}>
              <span className={styles.paymentSummaryLabel}>Total paid</span>
              <span className={styles.paymentSummaryValue}>
                ₹{totalPaid.toLocaleString()}
              </span>
            </div>
            <div className={styles.paymentSummaryCard}>
              <span className={styles.paymentSummaryLabel}>
                Successful payments
              </span>
              <span className={styles.paymentSummaryValue}>
                {successfulPayments}
              </span>
            </div>
            <div className={styles.paymentSummaryCard}>
              <span className={styles.paymentSummaryLabel}>
                Total transactions
              </span>
              <span className={styles.paymentSummaryValue}>
                {paymentHistory.length}
              </span>
            </div>
          </div>

          {paymentHistory.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No payments yet"
              description="Your transaction history will appear here."
            />
          ) : (
            <div className={styles.paymentList}>
              {paymentHistory.map((p) => (
                <div key={p.id} className={styles.paymentRow}>
                  <div className={styles.paymentIconWrap}>
                    <IndianRupee size={16} />
                  </div>
                  <div className={styles.paymentInfo}>
                    <p className={styles.paymentDesc}>{p.description}</p>
                    <span className={styles.paymentMeta}>
                      {p.date} • {p.method}
                    </span>
                  </div>
                  <span
                    className={`${styles.paymentStatusPill} ${
                      p.status === "success"
                        ? styles.paymentSuccess
                        : p.status === "failed"
                          ? styles.paymentFailed
                          : styles.paymentPending
                    }`}
                  >
                    {p.status}
                  </span>
                  <span className={styles.paymentAmount}>
                    ₹{p.amount.toLocaleString()}
                  </span>
                  {p.invoiceAvailable && (
                    <button className={styles.invoiceBtn}>
                      <Download size={12} /> Invoice
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Course progress */}
      {activeTab === "progress" && (
        <div className={styles.panel}>
          <h3 className={styles.panelTitle}>Course progress</h3>
          <p className={styles.panelSubtitle}>
            Track how far along you are in each of your enrolled courses.
          </p>

          {courseProgress.length === 0 ? (
            <EmptyState
              icon={TrendingUp}
              title="No progress to show"
              description="Start a course and your progress will be tracked here."
            />
          ) : (
            <div className={styles.progressList}>
              {courseProgress.map((cp) => (
                <div key={cp.id} className={styles.progressCard}>
                  <div className={styles.progressTop}>
                    <div>
                      <h4 className={styles.progressTitle}>{cp.title}</h4>
                      <p className={styles.progressInstructor}>
                        By {cp.instructor}
                      </p>
                    </div>
                    <span className={styles.progressPercent}>
                      {cp.progress}%
                    </span>
                  </div>

                  <div className={styles.progressBarLarge}>
                    <div
                      className={styles.progressBarLargeFill}
                      style={{ width: `${cp.progress}%` }}
                    />
                  </div>

                  <div className={styles.progressFooter}>
                    <div className={styles.progressStats}>
                      <span>
                        <Layers size={12} /> {cp.completedModules}/
                        {cp.totalModules} modules
                      </span>
                      <span>
                        <History size={12} /> Last accessed {cp.lastAccessed}
                      </span>
                    </div>
                    <Link
                      href={`/studentdashboard/learn/${cp.id}`}
                      className={styles.continueBtnSmall}
                    >
                      {cp.progress === 100
                        ? "Review course"
                        : "Continue learning"}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
