import { z } from "zod";

export const assignmentSchema = z.looseObject({
  title: z.string().trim().min(3, "Title is required").max(200),
  description: z.string().trim().max(5000).optional().default(""),
  instructions: z.string().trim().max(10000).optional().default(""),
  courseId: z.string().trim().min(1, "Course is required"),
  moduleId: z.string().trim().optional().default(""),
  lessonId: z.string().trim().optional().default(""),
  dueDate: z.string().trim().optional().nullable(),
  maxScore: z.number().min(0).max(10000).optional().default(100),
  passingScore: z.number().min(0).max(10000).optional().default(0),
  submissionType: z.enum(["file", "text", "file+text"]).optional().default("file+text"),
  attachmentName: z.string().trim().max(300).optional().default(""),
  attachmentUrl: z.string().trim().max(1000).optional().default(""),
  allowResubmission: z.boolean().optional().default(true),
  maxAttempts: z.number().int().min(1).max(20).optional().default(3),
  status: z.enum(["draft", "published", "closed"]).optional().default("draft"),
  questions: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        type: z.enum(["mcq", "text"]),
        question: z.string().trim().min(1).max(2000),
        points: z.number().min(0).max(1000).optional().default(0),
        options: z.array(z.string().trim().max(500)).max(10).optional(),
        correctAnswer: z.number().int().min(0).optional(),
        explanation: z.string().trim().max(2000).optional().default(""),
      })
    )
    .max(100)
    .optional(),
});

export const assignmentUpdateSchema = assignmentSchema.partial();

export const submissionSchema = z.object({
  submissionText: z.string().trim().max(20000).optional().default(""),
  fileName: z.string().trim().max(300).optional().default(""),
  fileUrl: z.string().trim().max(1000).optional().default(""),
  answers: z
    .array(
      z.object({
        questionId: z.string(),
        mcqAnswer: z.number().int().optional(),
        textAnswer: z.string().max(20000).optional().default(""),
      })
    )
    .optional()
    .default([]),
});

export const reviewSchema = z.object({
  score: z.number().min(0).max(10000).optional(),
  grade: z.string().trim().max(10).optional(),
  feedback: z.string().trim().max(5000).optional(),
  revisionReason: z.string().trim().max(5000).optional(),
  reviewStatus: z.enum(["under-review", "approved", "revision-required", "completed"]).optional(),
});
