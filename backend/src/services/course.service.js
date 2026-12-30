import mongoose from "mongoose";
import Course from "../models/Course.model.js";
import CourseCategory from "../models/CourseCategory.model.js";
import CmsAuditLog from "../models/CmsAuditLog.model.js";
import User from "../models/User.model.js";
import Newsletter from "../models/Newsletter.model.js";
import ApiError from "../utils/ApiError.js";
import env from "../config/env.js";
import * as emailService from "./email.service.js";
import { notifyAdmins, notifyAllStudents, notifyAllInstructors } from "./notification.service.js";

// Email registered users + newsletter subscribers when a course goes live (fire-and-forget)
const notifyCourseLive = (course) => {
  (async () => {
    try {
      const courseUrl = `${env.clientUrl}/course/${course.slug || course._id}`;
      const [users, subscribers] = await Promise.all([
        User.find({ role: { $in: ["user", "instructor"] } }).select("email name").limit(500).lean(),
        Newsletter.find({}).select("email").limit(2000).lean(),
      ]);
      const seen = new Set(users.map((u) => u.email));
      const recipients = [
        ...users.filter((u) => u.email),
        ...subscribers.filter((s) => s.email && !seen.has(s.email)).map((s) => ({ email: s.email, name: "" })),
      ];
      await Promise.all(
        recipients.map((u) =>
          emailService
            .sendCourseAnnouncementEmail({
              to: u.email,
              name: u.name,
              courseTitle: course.title,
              courseUrl,
              shortDescription: course.shortDescription || "",
            })
            .catch(() => {})
        )
      );
      // In-app notifications: admins, students, instructors
      await Promise.all([
        notifyAdmins({
          type: "course",
          title: `New course published: ${course.title}`,
          message: `Course "${course.title}" is now live.`,
          link: "/admin/courses",
        }).catch(() => {}),
        notifyAllStudents({
          type: "course",
          title: `New course: ${course.title}`,
          message: `A new course "${course.title}" is now available. Check it out!`,
          link: `/course/${course.slug || course._id}`,
        }).catch(() => {}),
        notifyAllInstructors({
          type: "course",
          title: `New course published: ${course.title}`,
          message: `Course "${course.title}" is now live.`,
          link: "/admin/courses",
        }).catch(() => {}),
      ]);
    } catch {
      // ignore
    }
  })();
};

const SECTION_KEYS = ["hero", "intro", "aims", "dates", "ashtangaHatha", "programs", "seo"];
const CORE_KEYS = [
  "title", "slug", "courseType", "status", "category", "level", "duration",
  "totalHours", "deliveryMode", "location", "certification", "eligibility",
  "yogaStyle", "language", "thumbnail", "heroImage", "heroImageAlt",
  "galleryImages", "shortDescription", "fullDescription", "price", "priceUSD",
  "pricing", "batches", "enrollmentCapacity", "bookingAvailable",
  "paymentPolicy", "sourceUrl", "lastVerifiedAt",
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
  const policyObj = o.paymentPolicy && typeof o.paymentPolicy === "object" && o.paymentPolicy._id ? o.paymentPolicy : null;
  return {
    id: String(o._id),
    slug: o.slug || "",
    courseName: o.title,
    courseType: o.courseType || "paid",
    status: o.status || "draft",
    category: o.category || "",
    level: o.level || "",
    duration: o.duration || "",
    totalHours: o.totalHours || 0,
    deliveryMode: o.deliveryMode || "residential",
    location: o.location || "Rishikesh, India",
    certification: o.certification || "",
    eligibility: o.eligibility || "",
    yogaStyle: o.yogaStyle || "",
    language: o.language || "",
    thumbnail: o.thumbnail || "",
    heroImage: o.heroImage || "",
    heroImageAlt: o.heroImageAlt || "",
    galleryImages: o.galleryImages || [],
    shortDescription: o.shortDescription || "",
    fullDescription: o.fullDescription || "",
    instructorId: instructor ? String(instructor._id) : o.instructor ? String(o.instructor) : "",
    instructorName: instructor?.name || "",
    price: o.price || { oldPrice: 0, newPrice: 0, currency: "₹", startingFromLabel: "" },
    priceUSD: o.priceUSD || 0,
    pricing: o.pricing || {
      pricingStatus: "verified",
      inr: { min: null, max: null, display: "" },
      usd: { min: null, max: null, display: "" },
      accommodations: [],
      conflictingNotes: "",
    },
    batches: o.batches || [],
    enrollmentCapacity: o.enrollmentCapacity ?? 25,
    bookingAvailable: o.bookingAvailable !== false,
    paymentPolicy: policyObj ? { id: String(policyObj._id), ...policyObj } : o.paymentPolicy ? String(o.paymentPolicy) : null,
    sourceUrl: o.sourceUrl || "",
    lastVerifiedAt: o.lastVerifiedAt || null,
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
  if (body.paymentPolicy !== undefined) {
    data.paymentPolicy = mongoose.isValidObjectId(body.paymentPolicy)
      ? body.paymentPolicy
      : null;
  }
  if (body.lastVerifiedAt === "") data.lastVerifiedAt = null;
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
      .populate("paymentPolicy")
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
    .populate("paymentPolicy")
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
    .populate("paymentPolicy")
    .lean();
  return courses.map(toCourseJSON);
};

export const adminGetCourse = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid course ID");
  const course = await Course.findById(id)
    .populate("instructor", "name")
    .populate("paymentPolicy")
    .lean();
  if (!course) throw new ApiError(404, "Course not found");
  return toCourseJSON(course);
};

const uniqueSlug = async (base) => {
  const root =
    String(base || "course")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "course";
  let slug = root;
  let i = 2;
  while (await Course.exists({ slug })) {
    slug = `${root}-${i++}`;
  }
  return slug;
};

export const adminCreateCourse = async (body) => {
  const data = normalizePayload(body);
  if (!data.title) throw new ApiError(400, "Course title is required", { title: "Title is required" });
  if (!body.slug) data.slug = await uniqueSlug(data.title);
  const course = await Course.create(data);
  if (course.status === "active") notifyCourseLive(course);
  return toCourseJSON(
    await Course.findById(course._id).populate("instructor", "name").populate("paymentPolicy").lean(),
  );
};

export const adminUpdateCourse = async (id, body, actorId = null) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid course ID");
  const course = await Course.findById(id);
  if (!course) throw new ApiError(404, "Course not found");
  const wasActive = course.status === "active";

  const prevPricing = {
    price: course.price ? JSON.parse(JSON.stringify(course.price)) : null,
    priceUSD: course.priceUSD ?? 0,
    pricing: course.pricing ? JSON.parse(JSON.stringify(course.pricing)) : null,
    paymentPolicy: course.paymentPolicy ? String(course.paymentPolicy) : null,
  };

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
  if (!wasActive && course.status === "active") notifyCourseLive(course);

  const nextPricing = {
    price: course.price ? JSON.parse(JSON.stringify(course.price)) : null,
    priceUSD: course.priceUSD ?? 0,
    pricing: course.pricing ? JSON.parse(JSON.stringify(course.pricing)) : null,
    paymentPolicy: course.paymentPolicy ? String(course.paymentPolicy) : null,
  };
  if (actorId && JSON.stringify(prevPricing) !== JSON.stringify(nextPricing)) {
    await CmsAuditLog.create({
      actor: actorId,
      action: "edit",
      entityType: "course_pricing",
      entityId: String(course._id),
      summary: `${course.title} pricing/policy updated`,
      snapshot: { previous: prevPricing, updated: nextPricing },
    });
  }

  return toCourseJSON(
    await Course.findById(course._id).populate("instructor", "name").populate("paymentPolicy").lean(),
  );
};

export const adminDeleteCourse = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid course ID");
  const course = await Course.findById(id);
  if (!course) throw new ApiError(404, "Course not found");
  await course.deleteOne();
};

export const listCourseCategories = async () =>
  CourseCategory.find().sort({ order: 1, name: 1 }).lean();

export const createCourseCategory = async (body) => {
  if (!body?.name?.trim()) throw new ApiError(400, "Category name is required");
  return CourseCategory.create({
    name: body.name.trim(),
    slug: body.slug?.trim() || undefined,
    description: body.description || "",
    order: Number(body.order) || 0,
    visible: body.visible !== false,
  });
};

export const updateCourseCategory = async (id, body) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid category ID");
  const cat = await CourseCategory.findByIdAndUpdate(
    id,
    {
      ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
      ...(body.slug !== undefined ? { slug: String(body.slug).trim() } : {}),
      ...(body.description !== undefined ? { description: String(body.description) } : {}),
      ...(body.order !== undefined ? { order: Number(body.order) || 0 } : {}),
      ...(body.visible !== undefined ? { visible: Boolean(body.visible) } : {}),
    },
    { new: true, runValidators: true },
  ).lean();
  if (!cat) throw new ApiError(404, "Category not found");
  return cat;
};

export const deleteCourseCategory = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid category ID");
  const cat = await CourseCategory.findByIdAndDelete(id);
  if (!cat) throw new ApiError(404, "Category not found");
};
