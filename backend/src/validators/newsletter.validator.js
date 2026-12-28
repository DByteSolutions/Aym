import { z } from "zod";

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  source: z.enum(["footer", "blog"]).optional().default("footer"),
});
