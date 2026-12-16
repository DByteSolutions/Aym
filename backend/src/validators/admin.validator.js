import { z } from "zod";

const emailField = z.string().trim().toLowerCase().email("Enter a valid email");
const PHONE_REGEX = /^[6-9]\d{9}$/;

export const createInstructorSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name is required")
    .max(80),
  email: emailField,
  mobile: z
    .string()
    .trim()
    .regex(PHONE_REGEX, "Enter a valid 10-digit mobile number"),
  password: z.string().min(8, "Password must be at least 8 characters").optional(),
  type: z.enum(["full-time", "guest"]).default("full-time"),
  specializations: z.array(z.string().trim().min(1)).default([]),
  bio: z.string().trim().max(2000).optional().default(""),
  courseIds: z.array(z.string().trim()).default([]),
});

export const createCourseSchema = z.object({
  title: z.string().trim().min(3, "Title is required").max(150),
  courseType: z.enum(["paid", "free"]).default("paid"),
  status: z.enum(["draft", "active", "inactive"]).default("draft"),
  category: z.string().trim().max(80).optional().default(""),
  description: z.string().trim().max(5000).optional().default(""),
  price: z.number().min(0).optional().default(0),
  thumbnail: z.string().trim().optional().default(""),
  instructorId: z.string().trim().optional(),
  level: z.string().trim().max(80).optional().default(""),
  duration: z.string().trim().max(80).optional().default(""),
  language: z.string().trim().max(80).optional().default(""),
});

export const studentStatusSchema = z.object({
  status: z.enum(["active", "disabled"]),
});
