import mongoose from "mongoose";
import Course from "../models/Course.model.js";
import ApiError from "../utils/ApiError.js";

const SECTION_KEYS = ["hero", "intro", "aims", "dates", "ashtangaHatha", "programs", "seo"];
const CORE_KEYS = [
  "title", "slug", "courseType", "status", "category", "level", "duration",
  "certification", "yogaStyle", "language", "thumbnail", "heroImage",
  "heroImageAlt", "shortDescription", "fullDescription", "price", "priceUSD",
  "modules", "faq", ...SECTION_KEYS,
];

const toPlain = (doc) => (typeof doc.toObject === "function" ? doc.toObject() : doc);

const mapLesson = (l, moduleId) => ({
  id: String(l._id ?? l.id ?? ""),
  moduleId: String(moduleId),
  title: l.title,
  description: l.description || "",
  videoUrl: l.videoUrl || "",
  resources: l.resources || [],
  type: l.type || "video",
  quiz: l.quiz || null,
  isPreview: !!l.isPreview,
  order: l.order ?? 0,
  duration: l.duration || "",
  status: l.status || "published",
});

const mapModule = (m, courseId) => ({
  id: String(m._id ?? m.id ?? ""),
  courseId: String(courseId),
  moduleNumber: m.moduleNumber ?? 0,
  title: m.title,
  description: m.description || "",
  duration: m.duration || "",
  lessons: (m.lessons || []).map((l) => mapLesson(l, m._id ?? m.id)),
});

// Shape the document exactly like the frontend `Course` type
export const toCourseJSON = (doc) => {
  const o = toPlain(doc);
  const instructor = o.instructor && typeof o.instructor === "object" ? o.instructor : null;
  return {
    id: String(o._id),
    slug: o.slug || "",
    courseName: o.title,
    courseType: o.courseType || "paid",
    status: o.status || "draft",
    category: o.category || "",
    level: o.level || "",
    duration: o.duration || "",
    certification: o.certification || "",
    yogaStyle: o.yogaStyle || "",
    language: o.language || "",
    thumbnail: o.thumbnail || "",
    heroImage: o.heroImage || "",
    heroImageAlt: o.heroImageAlt || "",
    shortDescription: o.shortDescription || "",
    fullDescription: o.fullDescription || "",
    instructorId: instructor ? String(instructor._id) : o.instructor ? String(o.instructor) : "",
    instructorName: instructor?.name || "",
    price: o.price || { oldPrice: 0, newPrice: 0, currency: "₹", startingFromLabel: "" },
    priceUSD: o.priceUSD || 0,
    hero: o.hero || {},
    intro: o.intro || {},
    aims: o.aims || {},
    dates: o.dates || {},
    ashtangaHatha: o.ashtangaHatha || {},
    programs: o.programs || {},
    faq: o.faq || [],
    seo: o.seo || {},
    modules: (o.modules || []).map((m) => mapModule(m, o._id)),
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
    studentsEnrolled: o.studentsEnrolled || 0,
    completionRate: o.completionRate || 0,
  };
};

const sanitizeModules = (modules = []) =>
  modules.map((m, idx) => ({
    _id: mongoose.isValidObjectId(m.id || m._id) ? m.id || m._id : new mongoose.Types.ObjectId(),
    moduleNumber: m.moduleNumber ?? idx + 1,
    title: m.title,
    description: m.description || "",
    duration: m.duration || "",
    lessons: (m.lessons || []).map((l, lidx) => ({
      _id: mongoose.isValidObjectId(l.id || l._id) ? l.id || l._id : new mongoose.Types.ObjectId(),
      title: l.title,
      description: l.description || "",
      videoUrl: l.videoUrl || "",
      resources: l.resources || [],
      type: l.type === "quiz" ? "quiz" : "video",
      quiz: l.type === "quiz" ? l.quiz || null : null,
      isPreview: !!l.isPreview,
      order: l.order ?? lidx,
      duration: l.duration || "",
      status: l.status || "published",
    })),
  }));

// Accept either `title` or frontend's `courseName`
const normalizePayload = (body) => {
  const data = {};
  for (const key of CORE_KEYS) {
    if (body[key] !== undefined) data[key] = body[key];
  }
  if (body.courseName && !data.title) data.title = body.courseName;
  if (body.instructorId !== undefined) {
    data.instructor = mongoose.isValidObjectId(body.instructorId)
      ? body.instructorId
      : undefined;
  }
  if (Array.isArray(data.modules)) data.modules = sanitizeModules(data.modules);
  if (body.faq !== undefined && !Array.isArray(data.faq)) data.faq = [];
  return data;
};

/* ---------------- public ---------------- */

export const listPublicCourses = async ({ search, category, level, courseType, page = 1, limit = 12 } = {}) => {
  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));

  const query = { status: "active" };
  if (search) query.title = { $regex: search, $options: "i" };
  if (category) query.category = category;
  if (level) query.level = level;
  if (courseType === "paid" || courseType === "free") query.courseType = courseType;

  const [total, courses] = await Promise.all([
    Course.countDocuments(query),
    Course.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("instructor", "name")
      .lean(),
  ]);

  return {
    courses: courses.map(toCourseJSON),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};

export const getPublicCourse = async (idOrSlug) => {
  const filter = mongoose.isValidObjectId(idOrSlug)
    ? { $or: [{ _id: idOrSlug }, { slug: idOrSlug }] }
    : { slug: idOrSlug };

  const course = await Course.findOne(filter)
    .populate("instructor", "name")
    .lean();

  if (!course || course.status !== "active") {
    throw new ApiError(404, "Course not found");
  }
  return toCourseJSON(course);
};

export const listCategories = async () => {
  const cats = await Course.distinct("category", { status: "active", category: { $ne: "" } });
  return cats.sort();
};

/* ---------------- admin ---------------- */

export const adminListCourses = async ({ search, type } = {}) => {
  const query = {};
  if (search) query.title = { $regex: search, $options: "i" };
  if (type === "paid" || type === "free") query.courseType = type;
  const courses = await Course.find(query)
    .sort({ createdAt: -1 })
    .populate("instructor", "name")
    .lean();
  return courses.map(toCourseJSON);
};

export const adminGetCourse = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid course ID");
  const course = await Course.findById(id).populate("instructor", "name").lean();
  if (!course) throw new ApiError(404, "Course not found");
  return toCourseJSON(course);
};

export const adminCreateCourse = async (body) => {
  const data = normalizePayload(body);
  if (!data.title) throw new ApiError(400, "Course title is required", { title: "Title is required" });
  const course = await Course.create(data);
  return toCourseJSON(await Course.findById(course._id).populate("instructor", "name").lean());
};

export const adminUpdateCourse = async (id, body) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid course ID");
  const course = await Course.findById(id);
  if (!course) throw new ApiError(404, "Course not found");

  const data = normalizePayload(body);
  if (data.slug && data.slug !== course.slug) {
    const clash = await Course.findOne({ slug: data.slug, _id: { $ne: course._id } });
    if (clash) throw new ApiError(409, "A course with this slug already exists");
  }
  if (data.title) course.title = data.title;

  for (const key of CORE_KEYS) {
    if (key === "title" || key === "modules") continue;
    if (data[key] !== undefined) course[key] = data[key];
  }
  if (data.modules) course.modules = data.modules;
  await course.save();

  return toCourseJSON(await Course.findById(course._id).populate("instructor", "name").lean());
};

export const adminDeleteCourse = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid course ID");
  const course = await Course.findById(id);
  if (!course) throw new ApiError(404, "Course not found");
  await course.deleteOne();
};
