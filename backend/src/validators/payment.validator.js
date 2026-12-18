import { z } from "zod";

export const paymentOrderSchema = z.object({
  courseId: z.string().trim().min(1, "Course ID is required"),
  paymentMode: z.enum(["full", "deposit"]).optional(),
  accommodationType: z
    .enum(["dormitory", "shared", "private", "luxury", "course-only"])
    .optional(),
  batchId: z.string().trim().max(80).optional(),
});

export const razorpayVerifySchema = z.object({
  courseId: z.string().trim().optional(),
  razorpay_order_id: z.string().trim().min(1),
  razorpay_payment_id: z.string().trim().min(1),
  razorpay_signature: z.string().trim().min(1),
});

export const stripeConfirmSchema = z.object({
  paymentIntentId: z.string().trim().min(1),
});
