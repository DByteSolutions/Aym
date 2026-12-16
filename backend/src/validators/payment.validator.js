import { z } from "zod";

export const paymentOrderSchema = z.object({
  courseId: z.string().trim().min(1, "Course ID is required"),
});

export const razorpayVerifySchema = z.object({
  courseId: z.string().trim().optional(),
  razorpay_order_id: z.string().trim().min(1),
  razorpay_payment_id: z.string().trim().min(1),
  razorpay_signature: z.string().trim().min(1),
});
