import type { Course } from "@/app/types/CourseBuilder";

// Convert the API course JSON (toCourseJSON shape) into the frontend
// CourseBuilder `Course` type used by the admin course builder/detail UI.
export const toBuilderCourse = (api: any): Course => ({
  ...api,
  id: api.id,
  slug: api.slug || "",
  courseName: api.courseName || api.title || "",
  courseType: api.courseType || "paid",
  status: api.status || "draft",
  category: api.category || "",
  level: api.level || "",
  duration: api.duration || "",
  certification: api.certification || "",
  yogaStyle: api.yogaStyle || "",
  language: api.language || "",
  thumbnail: api.thumbnail || "",
  heroImage: api.heroImage || "",
  heroImageAlt: api.heroImageAlt || "",
  shortDescription: api.shortDescription || "",
  fullDescription: api.fullDescription || "",
  instructorId: api.instructorId || "",
  instructorName: api.instructorName || "",
  price: api.price || { oldPrice: 0, newPrice: 0, currency: "₹", startingFromLabel: "" },
  hero: api.hero || {},
  intro: api.intro || {},
  aims: api.aims || {},
  dates: api.dates || {},
  modules: api.modules || [],
  ashtangaHatha: api.ashtangaHatha || {},
  programs: api.programs || {},
  faq: api.faq || [],
  seo: api.seo || {},
  createdAt: api.createdAt || "",
  updatedAt: api.updatedAt || "",
  studentsEnrolled: api.studentsEnrolled || 0,
  completionRate: api.completionRate || 0,
});

// Strip server-generated fields before sending the builder payload back.
export const toCoursePayload = (course: Course): Record<string, any> => {
  const {
    id: _id,
    createdAt,
    updatedAt,
    studentsEnrolled,
    completionRate,
    instructorName,
    ...rest
  } = course as any;
  return rest;
};
