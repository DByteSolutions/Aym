import { z } from "zod";

const optStr = (max = 5000) => z.string().trim().max(max).optional();

export const blogPayloadSchema = z.looseObject({
  title: z.string().trim().min(3, "Title is required").max(200),
  slug: optStr(200),
  excerpt: optStr(500),
  content: optStr(50000),
  thumbnail: optStr(1000),
  category: optStr(60),
  authorName: optStr(120),
  authorBio: optStr(300),
  authorImage: optStr(1000),
  tags: z.array(z.string()).optional(),
  status: z.enum(["draft", "published"]).optional(),
});

export const blogUpdateSchema = blogPayloadSchema.partial();
