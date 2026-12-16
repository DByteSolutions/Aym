import { z } from "zod";

const optStr = (max = 5000) => z.string().trim().max(max).optional();

const recordedModuleSchema = z.looseObject({
  id: z.string().optional(),
  _id: z.string().optional(),
  title: z.string().trim().min(1, "Module title is required").max(200),
  description: optStr(2000),
  videoUrl: optStr(1000),
  thumbnail: optStr(1000),
  duration: optStr(50),
  classDate: optStr(50),
  instructor: optStr(200),
  order: z.number().optional(),
});

export const recordedClassSchema = z.looseObject({
  title: z.string().trim().min(3, "Title is required").max(150),
  slug: optStr(200),
  subtitle: optStr(300),
  thumbnail: optStr(1000),
  totalHours: optStr(50),
  description: optStr(20000),
  status: z.enum(["draft", "published"]).optional(),
  modules: z.array(recordedModuleSchema).optional(),
});

export const recordedClassUpdateSchema = recordedClassSchema.partial();
