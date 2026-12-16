import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  phone: z.string().trim().max(20).optional().default(""),
  subject: z.string().trim().max(150).optional().default(""),
  message: z.string().trim().min(10, "Please enter a message").max(5000),
});

export const contactStatusSchema = z.object({
  status: z.enum(["new", "replied", "closed"]),
});
