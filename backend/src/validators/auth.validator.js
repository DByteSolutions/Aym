import { z } from "zod";

const emailField = z.string().trim().toLowerCase().email("Enter a valid email");

const NAME_REGEX = /^[a-zA-Z][a-zA-Z\s.'-]{1,79}$/;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

export const normalizePhone = (p) => String(p || "").replace(/[\s\-()]/g, "");
const IN_PHONE_REGEX = /^(?:\+91)?[6-9]\d{9}$/;
const INT_PHONE_REGEX = /^\+(?!91)\d{7,15}$/;
export const isPhoneValidForCountry = (phone, country) => {
  const p = normalizePhone(phone);
  return country === "INT" ? INT_PHONE_REGEX.test(p) : IN_PHONE_REGEX.test(p);
};
export const isAnyValidPhone = (phone) => {
  const p = normalizePhone(phone);
  return IN_PHONE_REGEX.test(p) || INT_PHONE_REGEX.test(p);
};
export const countryForPhone = (phone) =>
  INT_PHONE_REGEX.test(normalizePhone(phone)) ? "INT" : "IN";

export const sendOtpSchema = z.object({
  email: emailField,
});

export const verifyOtpSchema = z.object({
  email: emailField,
  otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"),
});

export const signupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name is required")
      .max(80)
      .regex(NAME_REGEX, "Name can contain only letters, spaces, . ' -"),
    email: emailField,
    phone: z.string().trim().min(5, "Enter a valid phone number").max(20),
    country: z.string().trim().min(2).max(8).optional(),
    postalCode: z.string().trim().max(12).optional(),
    dob: z.string().trim().optional().or(z.literal("")),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(PASSWORD_REGEX, "Min. 8 characters with at least one letter and one number"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .superRefine((d, ctx) => {
    if (d.phone && !isPhoneValidForCountry(d.phone, d.country)) {
      ctx.addIssue({
        code: "custom",
        path: ["phone"],
        message:
          d.country === "INT"
            ? "Enter your number with country code, e.g. +1 555 123 4567"
            : "Enter a valid Indian mobile number (10 digits or +91 ...)",
      });
    }
    if (d.country === "IN" && !d.postalCode) {
      ctx.addIssue({
        code: "custom",
        path: ["postalCode"],
        message: "PIN code is required for India",
      });
    }
    if (d.postalCode && d.country === "IN" && !/^\d{6}$/.test(d.postalCode)) {
      ctx.addIssue({
        code: "custom",
        path: ["postalCode"],
        message: "Indian PIN code must be 6 digits",
      });
    }
  });

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export const resetPasswordSchema = z
  .object({
    email: emailField,
    otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(PASSWORD_REGEX, "Min. 8 characters with at least one letter and one number"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(20).optional(),
  country: z.string().trim().min(2).max(8).optional(),
  postalCode: z.string().trim().max(12).optional(),
  dob: z.string().trim().optional().nullable(),
  bio: z.string().trim().max(2000).optional(),
  avatar: z.string().trim().max(1000).optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().regex(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/, "Password must be at least 8 characters with a letter and a number"),
});
