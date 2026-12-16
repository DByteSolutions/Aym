import { z } from "zod";

export const noteSchema = z.object({
  courseId: z.string().trim().min(1, "Course is required"),
  lessonId: z.string().trim().optional().default(""),
  title: z.string().trim().min(1, "Title is required").max(200),
  content: z.string().trim().max(50000).optional().default(""),
  fileName: z.string().trim().max(300).optional().default(""),
  fileUrl: z.string().trim().max(1000).optional().default(""),
  sizeMb: z.number().min(0).optional().default(0),
});

export const noteUpdateSchema = noteSchema.omit({ courseId: true }).partial();
