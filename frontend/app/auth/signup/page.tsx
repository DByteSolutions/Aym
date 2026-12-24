"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/app/lib/roleAuth";
import { useCurrency } from "@/app/context/CurrencyContext";
import {
  Eye,
  EyeOff,
  Mail,
  User,
  Phone,
  Calendar,
  Globe,
  MapPin,
  Lock,
  CheckCircle2,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import SocialButtons from "../SocialButtons";
import styles from "./signup.module.css";

interface FormState {
  name: string;
  email: string;
  phone: string;
  phoneCountryCode: string; // +91, +1, +44, etc.
  country: string; // "IN" = India, "INT" = international
  postalCode: string; // optional
  dob: string; // optional
  password: string;
  confirmPassword: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  country?: string;
  postalCode?: string;
  password?: string;
  confirmPassword?: string;
  captcha?: string;
  otp?: string;
  api?: string;
}

// Backend (utils/validators.js) wale same rules
const NAME_REGEX = /^[A-Za-z][A-Za-z\s.'-]{1,59}$/;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/;

const normalizePhone = (p: string) => p.replace(/[\s\-()]/g, "");
const isValidPhone = (phone: string, country: string) => {
  const p = normalizePhone(phone);
  if (country === "INT") return /^\+(?!91)\d{7,15}$/.test(p);
  return /^(?:\+91)?[6-9]\d{9}$/.test(p);
};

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

export { COUNTRY_CODES };

export default function SignupPage() {
  const router = useRouter();
  const { detectedCountry } = useCurrency();

  const [form, setForm] = useState<FormState>({
    name: "",
    email: "",
    phone: "",
    phoneCountryCode: "+91",
    country: detectedCountry ? (detectedCountry === "IN" ? "IN" : "INT") : "",
    postalCode: "",
    dob: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [notRobot, setNotRobot] = useState(false);

  // ---- Email verification ----
  const [otpSent, setOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleChange = (field: keyof FormState, value: string) => {
    setForm({ ...form, [field]: value });
    if (errors[field as keyof FormErrors]) {
      setErrors({ ...errors, [field]: undefined });
    }
    // Sync country <-> phoneCountryCode
    if (field === "country") {
      const matchingCode = COUNTRY_CODES.find((c) => c.countryCode === value);
      if (matchingCode) setForm((prev) => ({ ...prev, phoneCountryCode: matchingCode.code }));
    }
    if (field === "phoneCountryCode") {
      const matching = COUNTRY_CODES.find((c) => c.code === value);
      if (matching) setForm((prev) => ({ ...prev, country: matching.countryCode }));
    }
    // Verify hone ke baad email badle to verification reset
    if (field === "email" && emailVerified) {
      setEmailVerified(false);
      setOtpSent(false);
      setOtpValue("");
    }
  };

  const isValidEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSendOtp = async () => {
    if (!isValidEmail(form.email)) {
      setErrors({ ...errors, email: "Enter a valid email first" });
      return;
    }
    setSendingOtp(true);
    const res = await api("/auth/send-otp", {
      method: "POST",
      body: { email: form.email.trim() },
    });
    setSendingOtp(false);
    if (!res.ok) {
      setErrors({
        ...errors,
        email:
          res.data?.errors?.email || res.data?.message || "Could not send code",
      });
      return;
    }
    setErrors({ ...errors, email: undefined });
    setOtpSent(true);
  };

  const handleVerifyOtp = async () => {
    if (otpValue.trim().length !== 6) {
      setErrors({ ...errors, otp: "Enter the 6-digit code" });
      return;
    }
    setVerifyingOtp(true);
    const res = await api("/auth/verify-otp", {
      method: "POST",
      body: { email: form.email.trim(), otp: otpValue.trim() },
    });
    setVerifyingOtp(false);
    if (!res.ok) {
      setErrors({
        ...errors,
        otp:
          res.data?.errors?.otp || res.data?.message || "Verification failed",
      });
      return;
    }
    setEmailVerified(true);
    setErrors({ ...errors, otp: undefined, email: undefined });
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!form.name.trim()) newErrors.name = "Name is required";
    else if (!NAME_REGEX.test(form.name.trim()))
      newErrors.name = "Name can contain only letters, spaces, . ' -";

    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!isValidEmail(form.email)) newErrors.email = "Enter a valid email";
    else if (!emailVerified) newErrors.email = "Please verify your email";

    if (!form.phone.trim()) newErrors.phone = "Phone number is required";
    else if (!isValidPhone(form.phoneCountryCode + form.phone, form.country))
      newErrors.phone =
        form.country === "INT"
          ? "Enter a valid phone number"
          : "Enter a valid 10-digit mobile number";

    if (!form.country) newErrors.country = "Please select your country";
    if (form.country === "IN" && !form.postalCode)
      newErrors.postalCode = "PIN code is required for India";
    if (form.postalCode && form.country === "IN" && !/^\d{6}$/.test(form.postalCode))
      newErrors.postalCode = "Indian PIN code must be 6 digits";

    if (!form.password) newErrors.password = "Password is required";
    else if (!PASSWORD_REGEX.test(form.password))
      newErrors.password =
        "Min. 8 characters with at least one letter and one number";

    if (!form.confirmPassword)
      newErrors.confirmPassword = "Please confirm your password";
    else if (form.password !== form.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";

    if (!notRobot) newErrors.captcha = "Please confirm you are not a robot";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    const res = await api("/auth/signup", {
      method: "POST",
      body: {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phoneCountryCode + form.phone.trim(),
        country: form.country,
        postalCode: form.postalCode.trim(),
        dob: form.dob,
        password: form.password,
        confirmPassword: form.confirmPassword,
      },
    });
    setSubmitting(false);

    if (!res.ok) {
      const be = res.data?.errors || {};
      setErrors({
        name: be.name,
        email: be.email,
        phone: be.phone,
        country: be.country,
        postalCode: be.postalCode,
        password: be.password,
        confirmPassword: be.confirmPassword,
        api: res.data?.message,
      });
      return;
    }

    setSubmitSuccess(true);
    // Signup ke baad login page par redirect
    setTimeout(() => router.push("/auth/login?registered=1"), 1500);
  };

  return (
    <div className={styles.page}>
      {/* Left - image / branding panel */}
      <div className={styles.leftPanel}>
        <div className={styles.leftOverlay} />
        <div className={styles.leftContent}>
          <Link href="/">
            <span className={styles.brandTag}>AYM Yoga School</span>
          </Link>
          <h2 className={styles.leftTitle}>Begin your yoga teacher journey</h2>
          <p className={styles.leftSubtitle}>
            Join thousands of students learning yoga, philosophy, and teaching
            methodology from certified instructors.
          </p>
        </div>
      </div>

      {/* Right - form panel */}
      <div className={styles.rightPanel}>
        <div className={styles.formWrap}>
          <div className={styles.formHeader}>
            <h1 className={styles.title}>Create your account</h1>
            <p className={styles.subtitle}>
              Already have an account?{" "}
              <Link href="/auth/login" className={styles.link}>
                Log in
              </Link>
            </p>
          </div>

          {submitSuccess ? (
            <div className={styles.successBox}>
              <CheckCircle2 size={40} className={styles.successIcon} />
              <h3>Account created!</h3>
              <p>Redirecting you to the login page...</p>
            </div>
          ) : (
            <>
              <SocialButtons signup />
              <form className={styles.form} onSubmit={handleSubmit} noValidate>
                {/* Name */}
                <div className={styles.field}>
                  <label className={styles.label}>Full Name</label>
                  <div className={styles.inputWrap}>
                    <User size={16} className={styles.inputIcon} />
                    <input
                      type="text"
                      placeholder="Enter your full name"
                      className={styles.input}
                      value={form.name}
                      onChange={(e) => handleChange("name", e.target.value)}
                    />
                  </div>
                  {errors.name && (
                    <span className={styles.errorText}>{errors.name}</span>
                  )}
                </div>

                {/* Email + verify */}
                <div className={styles.field}>
                  <label className={styles.label}>Email Address</label>
                  <div className={styles.emailRow}>
                    <div className={styles.inputWrap}>
                      <Mail size={16} className={styles.inputIcon} />
                      <input
                        type="email"
                        placeholder="you@example.com"
                        className={styles.input}
                        value={form.email}
                        onChange={(e) => handleChange("email", e.target.value)}
                        disabled={emailVerified}
                      />
                      {emailVerified && (
                        <CheckCircle2
                          size={16}
                          className={styles.verifiedIcon}
                        />
                      )}
                    </div>
                    {!emailVerified && (
                      <button
                        type="button"
                        className={styles.verifyBtn}
                        onClick={handleSendOtp}
                        disabled={sendingOtp || !form.email}
                      >
                        {sendingOtp ? (
                          <Loader2 size={14} className={styles.spin} />
                        ) : otpSent ? (
                          "Resend"
                        ) : (
                          "Verify"
                        )}
                      </button>
                    )}
                  </div>
                  {errors.email && (
                    <span className={styles.errorText}>{errors.email}</span>
                  )}

                  {otpSent && !emailVerified && (
                    <div className={styles.otpRow}>
                      <div className={styles.inputWrap}>
                        <ShieldCheck size={16} className={styles.inputIcon} />
                        <input
                          type="text"
                          placeholder="Enter 6-digit code"
                          className={styles.input}
                          maxLength={6}
                          value={otpValue}
                          onChange={(e) =>
                            setOtpValue(e.target.value.replace(/\D/g, ""))
                          }
                        />
                      </div>
                      <button
                        type="button"
                        className={styles.verifyBtn}
                        onClick={handleVerifyOtp}
                        disabled={verifyingOtp}
                      >
                        {verifyingOtp ? (
                          <Loader2 size={14} className={styles.spin} />
                        ) : (
                          "Confirm"
                        )}
                      </button>
                    </div>
                  )}
                  {errors.otp && (
                    <span className={styles.errorText}>{errors.otp}</span>
                  )}
                  {otpSent && !emailVerified && !errors.otp && (
                    <span className={styles.hintText}>
                      A 6-digit verification code was sent to your email.
                    </span>
                  )}
                </div>

                {/* Phone + DOB */}
                <div className={styles.fieldRow}>
                  <div className={styles.field}>
                    <label className={styles.label}>Phone Number</label>
                    <div className={styles.phoneRow}>
                      <select
                        className={styles.phonePrefix}
                        value={form.phoneCountryCode}
                        onChange={(e) => handleChange("phoneCountryCode", e.target.value)}
                      >
                        {COUNTRY_CODES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.code} {c.label}
                          </option>
                        ))}
                      </select>
                      <div className={styles.inputWrap}>
                        <Phone size={16} className={styles.inputIcon} />
                        <input
                          type="tel"
                          placeholder={
                            form.country === "IN"
                              ? "10-digit mobile"
                              : "phone number"
                          }
                          className={styles.input}
                          maxLength={15}
                          value={form.phone}
                          onChange={(e) =>
                            handleChange(
                              "phone",
                              e.target.value.replace(/\D/g, ""),
                            )
                          }
                        />
                      </div>
                    </div>
                    {errors.phone && (
                      <span className={styles.errorText}>{errors.phone}</span>
                    )}
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label}>
                      Date of Birth{" "}
                      <span className={styles.optionalTag}>(optional)</span>
                    </label>
                    <div className={styles.inputWrap}>
                      <Calendar size={16} className={styles.inputIcon} />
                      <input
                        type="date"
                        className={styles.input}
                        value={form.dob}
                        onChange={(e) => handleChange("dob", e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Country */}
                <div className={styles.field}>
                  <label className={styles.label}>Country</label>
                  <div className={styles.inputWrap}>
                    <Globe size={16} className={styles.inputIcon} />
                    <select
                      className={styles.input}
                      value={form.country}
                      onChange={(e) => {
                        handleChange("country", e.target.value);
                        setErrors((prev) => ({ ...prev, phone: undefined, postalCode: undefined }));
                      }}
                    >
                      <option value="" disabled>
                        Select your country
                      </option>
                      <option value="IN">India</option>
                      <option value="INT">International (outside India)</option>
                    </select>
                  </div>
                  {errors.country && (
                    <span className={styles.errorText}>{errors.country}</span>
                  )}
                  <span className={styles.hintText}>
                    Used to show prices in ₹ (INR) or $ (USD).
                  </span>
                </div>

                {/* Postal Code */}
                <div className={styles.field}>
                  <label className={styles.label}>
                    Postal Code
                    {form.country !== "IN" && (
                      <span className={styles.optionalTag}>(optional)</span>
                    )}
                  </label>
                  <div className={styles.inputWrap}>
                    <MapPin size={16} className={styles.inputIcon} />
                    <input
                      type="text"
                      placeholder={
                        form.country === "IN"
                          ? "6-digit PIN code"
                          : "Postal code"
                      }
                      className={styles.input}
                      maxLength={12}
                      value={form.postalCode}
                      onChange={(e) =>
                        handleChange(
                          "postalCode",
                          e.target.value.replace(/\D/g, ""),
                        )
                      }
                    />
                  </div>
                  {errors.postalCode && (
                    <span className={styles.errorText}>
                      {errors.postalCode}
                    </span>
                  )}
                </div>

                {/* Password + Confirm */}
                <div className={styles.fieldRow}>
                  <div className={styles.field}>
                    <label className={styles.label}>Password</label>
                    <div className={styles.inputWrap}>
                      <Lock size={16} className={styles.inputIcon} />
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Min. 8 characters"
                        className={styles.input}
                        value={form.password}
                        onChange={(e) =>
                          handleChange("password", e.target.value)
                        }
                      />
                      <button
                        type="button"
                        className={styles.eyeBtn}
                        onClick={() => setShowPassword(!showPassword)}
                        tabIndex={-1}
                      >
                        {showPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <span className={styles.errorText}>
                        {errors.password}
                      </span>
                    )}
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label}>Confirm Password</label>
                    <div className={styles.inputWrap}>
                      <Lock size={16} className={styles.inputIcon} />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Re-enter password"
                        className={styles.input}
                        value={form.confirmPassword}
                        onChange={(e) =>
                          handleChange("confirmPassword", e.target.value)
                        }
                      />
                      <button
                        type="button"
                        className={styles.eyeBtn}
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        tabIndex={-1}
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <span className={styles.errorText}>
                        {errors.confirmPassword}
                      </span>
                    )}
                  </div>
                </div>

                {/* Not a robot */}
                <div className={styles.captchaBox}>
                  <label className={styles.captchaLabel}>
                    <input
                      type="checkbox"
                      checked={notRobot}
                      onChange={(e) => {
                        setNotRobot(e.target.checked);
                        if (errors.captcha)
                          setErrors({ ...errors, captcha: undefined });
                      }}
                    />
                    <span className={styles.checkboxCustom}>
                      {notRobot && <CheckCircle2 size={14} />}
                    </span>
                    I&apos;m not a robot
                  </label>
                  <ShieldCheck size={22} className={styles.captchaLogo} />
                </div>
                {errors.captcha && (
                  <span className={styles.errorText}>{errors.captcha}</span>
                )}

                {errors.api && (
                  <span className={styles.errorText}>{errors.api}</span>
                )}

                <button
                  type="submit"
                  className={styles.submitBtn}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={16} className={styles.spin} />
                      Creating account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </button>

                <p className={styles.terms}>
                  By signing up, you agree to our{" "}
                  <Link href="/terms-of-service" className={styles.link}>
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy-policy" className={styles.link}>
                    Privacy Policy
                  </Link>
                  .
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}