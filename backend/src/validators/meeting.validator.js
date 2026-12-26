import { z } from "zod";

export const meetingSchema = z.object({
  title: z.string().trim().min(3, "Title is required").max(200),
  description: z.string().trim().max(2000).optional().default(""),
  courseId: z.string().trim().optional().nullable(),
  instructorId: z.string().trim().optional().nullable(),
  courseName: z.string().trim().max(200).optional().default(""),
  level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
  platform: z.enum(["zoom", "google-meet", "other"]).optional().default("zoom"),
  joinUrl: z.string().trim().url("Enter a valid meeting URL").max(1000),
  meetingId: z.string().trim().max(100).optional().default(""),
  passcode: z.string().trim().max(50).optional().default(""),
  scheduledAt: z.string().trim().min(1, "Schedule date/time is required"),
  durationMinutes: z.number().int().min(1).max(600).optional().default(60),
  status: z.enum(["upcoming", "live", "ended"]).optional(),
});

export const meetingUpdateSchema = meetingSchema.partial();
