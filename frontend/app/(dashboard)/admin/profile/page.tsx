"use client";

import { useState, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Check,
  Camera,
  ShieldCheck,
} from "lucide-react";
import { api, fetchMe, type AuthUser } from "@/app/lib/roleAuth";
import styles from "./page.module.css";

type Tab = "personal" | "security";

const TABS: { id: Tab; label: string; icon: typeof User }[] = [
  { id: "personal", label: "Personal Info", icon: User },
  { id: "security", label: "Security", icon: Lock },
];

export default function AdminProfilePage() {
  const [activeTab, setActiveTab] = useState<Tab>("personal");
  const [me, setMe] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);

  useEffect(() => {
    fetchMe()
      .then(setMe)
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
    bio: me?.bio || "",
    avatarInitials: initials,
    role: me?.role === "admin" ? "Admin" : "Instructor",
    memberSince,
  };

  // Personal info form state
  const [editFirstName, setEditFirstName] = useState("");
  const [editLastName, setEditLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [personalSaved, setPersonalSaved] = useState(false);
  const [personalError, setPersonalError] = useState("");
  const [savingPersonal, setSavingPersonal] = useState(false);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSaved, setPasswordSaved] = useState(false);

  useEffect(() => {
    if (!me) return;
    setEditFirstName(firstName);
    setEditLastName(lastName);
    setPhone(me.phone || "");
    setBio(me.bio || "");
  }, [me, firstName, lastName]);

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

  if (loading) {
    return <div className={styles.page}><p>Loading…</p></div>;
  }

  return (
    <div className={styles.page}>
      {/* Profile header */}
      <div className={styles.headerCard}>
        <div className={styles.avatarWrap}>
          <div className={styles.avatar}>
            {photoUrl ? (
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
              <label className={styles.label}>Bio</label>
              <textarea
                className={styles.textarea}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                placeholder="Tell us a little about yourself"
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
    </div>
  );
}
