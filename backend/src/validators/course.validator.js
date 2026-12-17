import { z } from "zod";

const optStr = (max = 5000) => z.string().trim().max(max).optional();

const lessonSchema = z.looseObject({
  id: z.string().optional(),
  _id: z.string().optional(),
  moduleId: z.string().optional(),
  title: z.string().trim().min(1, "Lesson title is required").max(200),
  description: optStr(2000),
  videoUrl: optStr(1000),
  resources: z.array(z.string()).optional(),
  type: z.enum(["video", "quiz"]).optional(),
  quiz: z.looseObject({
    questions: z.array(z.looseObject({
      id: z.string().optional(),
      question: z.string(),
      options: z.array(z.string()),
      correctAnswer: z.number(),
      explanation: z.string().optional(),
      points: z.number().optional(),
    })).optional(),
    passingScore: z.number().optional(),
  }).nullable().optional(),
  isPreview: z.boolean().optional(),
  order: z.number().optional(),
  duration: optStr(50),
  status: z.enum(["draft", "published"]).optional(),
});

const moduleSchema = z.looseObject({
  id: z.string().optional(),
  _id: z.string().optional(),
  moduleNumber: z.number().optional(),
  title: z.string().trim().min(1, "Module title is required").max(200),
  description: optStr(2000),
  duration: optStr(50),
  lessons: z.array(lessonSchema).optional(),
});

const priceSchema = z.looseObject({
  oldPrice: z.number().min(0).optional(),
  newPrice: z.number().min(0).optional(),
  currency: optStr(10),
  startingFromLabel: optStr(100),
});

const accommodationSchema = z.looseObject({
  type: z.enum(["dormitory", "shared", "private", "luxury", "course-only"]),
  label: optStr(120),
  inr: z.number().min(0).nullable().optional(),
  usd: z.number().min(0).nullable().optional(),
  available: z.boolean().optional(),
  notes: optStr(500),
});

const batchSchema = z.looseObject({
  id: optStr(80),
  startDate: optStr(40),
  endDate: optStr(40),
  label: optStr(150),
  seatsTotal: z.number().int().min(0).optional(),
  seatsBooked: z.number().int().min(0).optional(),
  priceInr: z.number().min(0).nullable().optional(),
  priceUsd: z.number().min(0).nullable().optional(),
  status: z.enum(["open", "filling-fast", "full", "closed"]).optional(),
});

const pricingSchema = z.looseObject({
  pricingStatus: z.enum(["verified", "enquire", "needs-confirmation"]).optional(),
  inr: z.looseObject({
    min: z.number().min(0).nullable().optional(),
    max: z.number().min(0).nullable().optional(),
    display: optStr(120),
  }).optional(),
  usd: z.looseObject({
    min: z.number().min(0).nullable().optional(),
    max: z.number().min(0).nullable().optional(),
    display: optStr(120),
  }).optional(),
  accommodations: z.array(accommodationSchema).optional(),
  conflictingNotes: optStr(2000),
});

// Loose object so rich content sections (hero, intro, aims, dates, etc.)
// pass through untouched — the course builder owns their shape.
export const coursePayloadSchema = z.looseObject({
  title: optStr(150),
  courseName: optStr(150),
  slug: optStr(200),
  courseType: z.enum(["paid", "free"]).optional(),
  status: z.enum(["draft", "active", "inactive", "archived"]).optional(),
  category: optStr(80),
  level: optStr(80),
  duration: optStr(80),
  totalHours: z.number().min(0).optional(),
  deliveryMode: z.enum(["residential", "live-online", "recorded", "hybrid"]).optional(),
  location: optStr(150),
  certification: optStr(200),
  eligibility: optStr(1000),
  yogaStyle: optStr(200),
  language: optStr(80),
  thumbnail: optStr(1000),
  heroImage: optStr(1000),
  heroImageAlt: optStr(300),
  galleryImages: z.array(optStr(1000)).optional(),
  shortDescription: optStr(2000),
  fullDescription: optStr(20000),
  instructorId: optStr(50),
  price: priceSchema.optional(),
  priceUSD: z.number().min(0).optional(),
  pricing: pricingSchema.optional(),
  batches: z.array(batchSchema).optional(),
  enrollmentCapacity: z.number().int().min(0).optional(),
  bookingAvailable: z.boolean().optional(),
  paymentPolicy: optStr(80).nullable().optional(),
  sourceUrl: optStr(1000),
  lastVerifiedAt: optStr(40).nullable().optional(),
  hero: z.any().optional(),
  intro: z.any().optional(),
  aims: z.any().optional(),
  dates: z.any().optional(),
  ashtangaHatha: z.any().optional(),
  programs: z.any().optional(),
  faq: z.array(z.any()).optional(),
  seo: z.any().optional(),
  modules: z.array(moduleSchema).optional(),
});

export const courseListQuerySchema = z.looseObject({
  search: optStr(100),
  category: optStr(80),
  level: optStr(80),
  courseType: z.enum(["paid", "free"]).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});
