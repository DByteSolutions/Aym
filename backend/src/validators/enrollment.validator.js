import { z } from "zod";

export const enrollSchema = z.object({
  courseId: z.string().trim().min(1, "Course ID is required"),
});

export const progressSchema = z.object({
  courseId: z.string().trim().min(1, "Course ID is required"),
  lessonId: z.string().trim().min(1, "Lesson ID is required"),
  completed: z.boolean(),
});
