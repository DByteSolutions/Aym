"use client";

import { useEffect, useState } from "react";
import { X, AlertCircle, Eye, EyeOff } from "lucide-react";
import type { Instructor, InstructorType } from "@/app/data/instructorsData";
import {
  ApiError,
  createInstructor,
  getCourses,
  type CourseOption,
  type InstructorCredentials,
} from "@/app/lib/adminApi";
import styles from "./AddInstructorModal.module.css";

interface Props {
  onClose: () => void;
  onCreated: (instructor: Instructor, credentials: InstructorCredentials) => void;
}

const emptyForm = {
  name: "",
  email: "",
  mobile: "",
  password: "",
  confirmPassword: "",
  type: "full-time" as InstructorType,
  specializations: "",
  bio: "",
};

export default function AddInstructorModal({ onClose, onCreated }: Props) {
  const [form, setForm] = useState(emptyForm);
  const [courseIds, setCourseIds] = useState<string[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getCourses()
      .then((list) => {
        if (active) setCourses(list);
      })
      .catch(() => {
        if (active) setError("Could not load courses. Please close and try again.");
      })
      .finally(() => {
        if (active) setCoursesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const availableCourses = courses.filter((c) => !courseIds.includes(c.id));

  const handleChange = (field: keyof typeof emptyForm, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    setError(null);
  };

  const handleMobileChange = (value: string) => {
    const digitsOnly = value.replace(/\D/g, "").slice(0, 10);
    setForm((f) => ({ ...f, mobile: digitsOnly }));
    setError(null);
  };

  const handleAddCourse = (id: string) => {
    if (id && !courseIds.includes(id)) setCourseIds((prev) => [...prev, id]);
    setError(null);
  };

  const removeCourse = (id: string) => {
    setCourseIds((prev) => prev.filter((c) => c !== id));
  };

  const handleSave = async () => {
    const namePattern = /^[A-Za-z][A-Za-z.\s]{1,49}$/;
    if (!namePattern.test(form.name.trim())) {
      setError("Please enter a valid name (letters only, min 2 characters).");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(form.email.trim())) {
      setError("Please enter a valid email address (this will be the login ID).");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    // Password is optional: when left blank, the backend generates one
    if (form.password) {
      if (!/^(?=.*[A-Za-z])(?=.*\d).{8,64}$/.test(form.password)) {
        setError("Password must be 8-64 characters and include both letters and numbers.");
        return;
      }
      if (form.password !== form.confirmPassword) {
        setError("Password and Confirm Password do not match.");
        return;
      }
    }

    if (!/^[A-Za-z\s]+(,\s*[A-Za-z\s]+)*$/.test(form.specializations.trim())) {
      setError("Specializations should be comma-separated words (e.g. Hatha Yoga, Anatomy).");
      return;
    }

    if (courseIds.length === 0) {
      setError("Please assign at least one course.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const { instructor, credentials } = await createInstructor({
        name: form.name.trim(),
        email: form.email.trim(),
        mobile: form.mobile.trim(),
        type: form.type,
        specializations: form.specializations
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        bio: form.bio.trim(),
        courseIds,
        password: form.password || undefined,
      });
      onCreated(instructor, credentials);
    } catch (err) {
      if (err instanceof ApiError) {
        const firstFieldError = err.fieldErrors ? Object.values(err.fieldErrors)[0] : null;
        setError(firstFieldError || err.message);
      } else {
        setError("Network error. Please check your connection and try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className={styles.modalHeader}>
          <div>
            <p className={styles.eyebrow}>New instructor</p>
            <h3 className={styles.modalTitle}>Add Instructor</h3>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close" type="button">
            <X size={18} />
          </button>
        </div>

        <div className={styles.modalBody}>
          <div className={styles.formRow}>
            <label className={styles.formLabel}>
              Full name
              <input
                className={styles.formInput}
                type="text"
                placeholder="e.g. Kavya Reddy"
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
              />
            </label>
          </div>

          <div className={styles.formRow2}>
            <label className={styles.formLabel}>
              Email (Login ID)
              <input
                className={styles.formInput}
                type="email"
                placeholder="instructor@example.com"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                autoComplete="off"
              />
            </label>
            <label className={styles.formLabel}>
              Mobile (10 digits)
              <input
                className={styles.formInput}
                type="tel"
                inputMode="numeric"
                placeholder="9000000000"
                value={form.mobile}
                onChange={(e) => handleMobileChange(e.target.value)}
                maxLength={10}
              />
            </label>
          </div>

          <div className={styles.formRow2}>
            <label className={styles.formLabel}>
              Password (optional)
              <div className={styles.passwordWrap}>
                <input
                  className={styles.formInput}
                  type={showPassword ? "text" : "password"}
                  placeholder="Leave blank to auto-generate"
                  value={form.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className={styles.eyeBtn}
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              <span className={styles.hint}>
                If left blank, a secure password is generated automatically.
              </span>
            </label>
            <label className={styles.formLabel}>
              Confirm Password
              <div className={styles.passwordWrap}>
                <input
                  className={styles.formInput}
                  type={showPassword ? "text" : "password"}
                  placeholder="Only if you set a password"
                  value={form.confirmPassword}
                  onChange={(e) => handleChange("confirmPassword", e.target.value)}
                  autoComplete="new-password"
                />
              </div>
            </label>
          </div>

          <div className={styles.formRow2}>
            <label className={styles.formLabel}>
              Instructor type
              <select
                className={styles.formInput}
                value={form.type}
                onChange={(e) => handleChange("type", e.target.value)}
              >
                <option value="full-time">Full-time</option>
                <option value="guest">Guest Teacher</option>
              </select>
            </label>
            <label className={styles.formLabel}>
              Specializations
              <input
                className={styles.formInput}
                type="text"
                placeholder="e.g. Hatha Yoga, Anatomy"
                value={form.specializations}
                onChange={(e) => handleChange("specializations", e.target.value)}
              />
            </label>
          </div>

          {/* Course assignment */}
          <div className={styles.formRow}>
            <label className={styles.formLabel}>
              Assign course(s)
              <select
                className={styles.formInput}
                value=""
                onChange={(e) => handleAddCourse(e.target.value)}
                disabled={coursesLoading || availableCourses.length === 0}
              >
                <option value="" disabled>
                  {coursesLoading
                    ? "Loading courses…"
                    : availableCourses.length === 0
                    ? "All courses selected"
                    : "Select a course"}
                </option>
                {availableCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>

            {courseIds.length > 0 && (
              <div className={styles.chips}>
                {courseIds.map((id) => {
                  const course = courses.find((c) => c.id === id);
                  return (
                    <span key={id} className={styles.chip}>
                      {course?.title ?? id}
                      <button
                        type="button"
                        className={styles.chipRemove}
                        onClick={() => removeCourse(id)}
                        aria-label={`Remove ${course?.title ?? id}`}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          <div className={styles.formRow}>
            <label className={styles.formLabel}>
              Bio (optional)
              <textarea
                className={styles.formTextarea}
                placeholder="Short bio about the instructor"
                value={form.bio}
                onChange={(e) => handleChange("bio", e.target.value)}
                rows={3}
              />
            </label>
          </div>

          {error && (
            <div className={styles.errorBox}>
              <AlertCircle size={14} /> {error}
            </div>
          )}

          <div className={styles.formActions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="button" className={styles.saveBtn} onClick={handleSave} disabled={saving}>
              {saving ? "Creating…" : "Add Instructor"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}