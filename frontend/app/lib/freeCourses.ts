import { getPublicCourse, getPublicCourses } from "./studentApi";
import type { FreeYogaCourse, YogaLesson, YogaModule } from "@/app/data/freeCourses";

const FALLBACK_THUMBNAIL =
  "https://images.pexels.com/photos/3822724/pexels-photo-3822724.jpeg";

const LEVEL_MAP: Record<string, FreeYogaCourse["level"]> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  all: "All Levels",
  "all levels": "All Levels",
};

const pickList = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value
      .map((v) => (typeof v === "string" ? v : (v as any)?.title || (v as any)?.text || ""))
      .filter(Boolean);
  }
  return [];
};

export const toFreeYogaCourse = (api: any): FreeYogaCourse => {
  const modules: YogaModule[] = (api.modules || []).map((m: any, mi: number) => ({
    id: String(m.id || m._id || `m${mi}`),
    title: m.title || `Module ${mi + 1}`,
    description: m.description || "",
    lessons: (m.lessons || []).map((l: any, li: number) => ({
      id: String(l.id || l._id || `l${mi}-${li}`),
      title: l.title || `Lesson ${li + 1}`,
      duration: l.duration || "",
      videoUrl: l.videoUrl || "",
      isFree: true,
    })),
  }));

  const aims = api.aims || {};
  const intro = api.intro || {};
  const learningOutcomes =
    pickList(aims.items).length > 0
      ? pickList(aims.items)
      : pickList(aims.learningOutcomes);
  const benefits =
    pickList(intro.benefits).length > 0 ? pickList(intro.benefits) : undefined;
  const isFree = api.courseType === "free";
  const inrPrice = isFree
    ? 0
    : (api.pricing?.inr?.amount ?? api.pricing?.inr?.minAmount ?? api.price?.newPrice ?? 0);
  const inrOldPrice =
    api.pricing?.inr?.originalAmount ?? api.pricing?.inr?.maxAmount ?? api.price?.oldPrice ?? 0;
  const usdPrice = isFree
    ? 0
    : (api.pricing?.usd?.amount ?? api.pricing?.usd?.minAmount ?? api.priceUSD ?? 0);
  const usdOldPrice =
    api.pricing?.usd?.originalAmount ?? api.pricing?.usd?.maxAmount ?? 0;

  return {
    id: api.slug || api.id,
    title: api.courseName || api.title || "",
    description: api.shortDescription || api.fullDescription || "",
    thumbnail: api.heroImage || api.thumbnail || FALLBACK_THUMBNAIL,
    instructor: api.instructorName || "AYM Yoga School",
    instructorImage: "",
    category: api.category || "Yoga",
    yogaStyle: api.yogaStyle || api.category || "Yoga",
    level: LEVEL_MAP[(api.level || "").toLowerCase()] || "All Levels",
    duration: api.duration || "",
    rating: 4.5,
    students: api.studentsEnrolled || 0,
    price: inrPrice,
    originalPrice: inrOldPrice > inrPrice ? inrOldPrice : undefined,
    priceUSD: usdPrice,
    originalPriceUSD: usdOldPrice > usdPrice ? usdOldPrice : undefined,
    learningOutcomes: learningOutcomes.length ? learningOutcomes : undefined,
    benefits,
    targetAudience: typeof intro.targetAudience === "string" ? intro.targetAudience : undefined,
    modules,
  };
};

export const fetchFreeCourses = async (): Promise<FreeYogaCourse[]> => {
  const res = await getPublicCourses({ courseType: "free", limit: 50 });
  const raw = res.courses || [];
  // Fall back to all active courses if none are flagged free
  const list = raw.length ? raw : (await getPublicCourses({ limit: 50 })).courses || [];
  return list.map(toFreeYogaCourse);
};

export const fetchFreeCourse = async (idOrSlug: string): Promise<FreeYogaCourse | null> => {
  const res: any = await getPublicCourse(idOrSlug);
  const api = res?.course || res;
  if (!api || !api.id) return null;
  return toFreeYogaCourse(api);
};
