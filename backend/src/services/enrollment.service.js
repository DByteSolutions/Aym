import mongoose from "mongoose";
import Enrollment from "../models/Enrollment.model.js";
import Course from "../models/Course.model.js";
import ApiError from "../utils/ApiError.js";
import { toCourseJSON } from "./course.service.js";
import { resolveMediaUrl } from "./upload.service.js";
import User from "../models/User.model.js";
import Payment from "../models/Payment.model.js";
import * as emailService from "./email.service.js";
import { notifyEnrollment as notifyEnrollmentDb, notifyPayment, notifyAdmins, createNotification } from "./notification.service.js";

const sendEnrollmentEmails = async (userId, courseId, { isPaid = false, paymentId = null } = {}) => {
  try {
    const [user, course, payment] = await Promise.all([
      User.findById(userId).select("name email").lean(),
      Course.findById(courseId).select("title courseName instructor").lean(),
      paymentId ? Payment.findById(paymentId).select("amount currency").lean() : null,
    ]);
    if (!user?.email) return;
    const courseTitle = course?.title || course?.courseName || "your course";
    await emailService.sendEnrollmentEmail({
      to: user.email,
      name: user.name,
      courseTitle,
      isPaid,
    });
    // Create in-app notification
    await notifyEnrollmentDb(userId, courseTitle, courseId);
    if (payment) {
      await emailService.sendPaymentReceiptEmail({
        to: user.email,
        name: user.name,
        courseTitle,
        amount: payment.amount,
        currency: payment.currency || "INR",
      });
      // Create payment notification
      await notifyPayment(userId, courseTitle, payment.amount, payment.currency || "INR");
    }
    // Notify admins about the new enrollment
    await notifyAdmins({
      type: isPaid ? "payment" : "course",
      title: isPaid ? "New paid enrollment" : "New enrollment",
      message: `${user.name} enrolled in "${courseTitle}"${payment ? ` for ${payment.currency || "INR"} ${payment.amount}` : ""}.`,
      link: "/admin/students",
    }).catch(() => {});
    // Notify the course instructor about the new student
    if (course?.instructor) {
      await createNotification({
        userId: course.instructor,
        type: "course",
        title: `New student enrolled: ${courseTitle}`,
        message: `${user.name} just enrolled in your course "${courseTitle}".`,
        link: "/instructor/students",
      }).catch(() => {});
    }
  } catch {
    // email failures must never break enrollment
  }
};

const countPublishedLessons = (course) =>
  (course.modules || []).reduce(
    (sum, m) => sum + (m.lessons || []).filter((l) => l.status !== "draft").length,
    0
  );

const recomputeProgress = async (enrollmentId) => {
  const enrollment = await Enrollment.findById(enrollmentId);
  if (!enrollment) return;
  const course = await Course.findById(enrollment.course).lean();
  const total = countPublishedLessons(course || {});
  const done = (enrollment.progress || []).filter((p) => p.completed).length;
  enrollment.progressPercent = total > 0 ? Math.round((done / total) * 100) : 0;
  if (enrollment.progressPercent >= 100 && enrollment.status === "active") {
    enrollment.status = "completed";
    enrollment.completedAt = new Date();
  }
  await enrollment.save();

  // Auto-issue a certificate on course completion (non-blocking on failure)
  if (enrollment.status === "completed") {
    try {
      const { issueForEnrollment } = await import("./certificate.service.js");
      await issueForEnrollment(enrollment);
    } catch (err) {
      console.error("Certificate issuance failed:", err?.message);
    }
  }

  // Keep course-level stats roughly in sync
  if (course) {
    const agg = await Enrollment.aggregate([
      { $match: { course: enrollment.course } },
      { $group: { _id: null, avg: { $avg: "$progressPercent" }, count: { $sum: 1 } } },
    ]);
    if (agg[0]) {
      await Course.updateOne(
        { _id: enrollment.course },
        {
          $set: {
            studentsEnrolled: agg[0].count,
            completionRate: Math.round(agg[0].avg),
          },
        }
      );
    }
  }
};

export const listMyEnrollments = async (userId) => {
  const enrollments = await Enrollment.find({ user: userId, status: { $ne: "cancelled" } })
    .populate("course")
    .sort({ enrolledAt: -1 });

  return enrollments.map((e) => {
    const course = e.course ? toCourseJSON(e.course) : null;
    return {
      id: e._id.toString(),
      courseId: e.course?._id?.toString(),
      course,
      status: e.status,
      enrolledAt: e.enrolledAt,
      completedAt: e.completedAt || null,
      progressPercent: e.progressPercent,
      progress: e.progress || [],
    };
  });
};

export const getMyCourseProgress = async (userId, courseIdOrSlug) => {
  const course = await Course.findOne(
    mongoose.isValidObjectId(courseIdOrSlug)
      ? { $or: [{ _id: courseIdOrSlug }, { slug: courseIdOrSlug }] }
      : { slug: courseIdOrSlug }
  ).lean();
  if (!course) throw new ApiError(404, "Course not found");

  const enrollment = await Enrollment.findOne({ user: userId, course: course._id });
  if (!enrollment) throw new ApiError(403, "You are not enrolled in this course");

  const totalLessons = countPublishedLessons(course);
  const completedIds = new Set(
    (enrollment.progress || []).filter((p) => p.completed).map((p) => p.lessonId)
  );

  const modules = (course.modules || []).map((m) => ({
    id: String(m._id),
    moduleNumber: m.moduleNumber,
    title: m.title,
    duration: m.duration || "",
    lessons: (m.lessons || []).map((l) => ({
      id: String(l._id),
      title: l.title,
      description: l.description || "",
      duration: l.duration || "",
      order: l.order ?? 0,
      status: l.status || "published",
      completed: completedIds.has(String(l._id)),
    })),
  }));

  return {
    enrollmentId: enrollment._id.toString(),
    course: toCourseJSON(course),
    status: enrollment.status,
    progressPercent: enrollment.progressPercent,
    totalLessons,
    completedLessons: completedIds.size,
    modules,
  };
};

export const enrollInCourse = async (userId, courseIdOrSlug) => {
  const course = await Course.findOne(
    mongoose.isValidObjectId(courseIdOrSlug)
      ? { $or: [{ _id: courseIdOrSlug }, { slug: courseIdOrSlug }] }
      : { slug: courseIdOrSlug }
  );
  if (!course) throw new ApiError(404, "Course not found");
  if (course.status !== "active") throw new ApiError(400, "This course is not available");

  const existing = await Enrollment.findOne({ user: userId, course: course._id });
  if (existing) {
    return { enrollment: existing, alreadyEnrolled: true };
  }

  // Paid courses require a completed payment — free courses enroll instantly.
  // Payment verification is handled by the payments module (Step 4).
  if (course.courseType === "paid") {
    throw new ApiError(402, "Payment required to enroll in this course", {
      courseId: String(course._id),
    });
  }

  const enrollment = await Enrollment.create({ user: userId, course: course._id });
  await Course.updateOne({ _id: course._id }, { $inc: { studentsEnrolled: 1 } });
  sendEnrollmentEmails(userId, course._id, { isPaid: false });
  return { enrollment, alreadyEnrolled: false };
};

export const updateLessonProgress = async (userId, { courseId, lessonId, completed }) => {
  const course = await Course.findOne(
    mongoose.isValidObjectId(courseId)
      ? { $or: [{ _id: courseId }, { slug: courseId }] }
      : { slug: courseId }
  ).select("_id");
  if (!course) throw new ApiError(404, "Course not found");

  const enrollment = await Enrollment.findOne({ user: userId, course: course._id });
  if (!enrollment) throw new ApiError(403, "You are not enrolled in this course");

  return applyProgress(enrollment._id, lessonId, completed);
};

const applyProgress = async (enrollmentId, lessonId, completed) => {
  const enrollment = await Enrollment.findById(enrollmentId);
  if (!enrollment) throw new ApiError(404, "Enrollment not found");

  const idx = enrollment.progress.findIndex((p) => p.lessonId === String(lessonId));
  if (idx === -1) {
    enrollment.progress.push({
      lessonId: String(lessonId),
      completed: !!completed,
      completedAt: completed ? new Date() : undefined,
    });
  } else {
    enrollment.progress[idx].completed = !!completed;
    enrollment.progress[idx].completedAt = completed ? new Date() : undefined;
  }
  await enrollment.save();
  await recomputeProgress(enrollment._id);

  const fresh = await Enrollment.findById(enrollment._id);
  return {
    progressPercent: fresh.progressPercent,
    status: fresh.status,
    lessonId: String(lessonId),
    completed: !!completed,
  };
};

// Creates an enrollment for a course whose payment was already verified.
// Safe to call twice — returns the existing enrollment if present.
export const createPaidEnrollment = async (
  userId,
  courseId,
  paymentId,
  { pricingSnapshot = null, batchId = "", accommodationType = "" } = {}
) => {
  const existing = await Enrollment.findOne({ user: userId, course: courseId });
  if (existing) return { enrollment: existing, alreadyEnrolled: true };

  const enrollment = await Enrollment.create({
    user: userId,
    course: courseId,
    payment: paymentId,
    ...(pricingSnapshot ? { pricingSnapshot } : {}),
    ...(batchId ? { batchId } : {}),
    ...(accommodationType ? { accommodationType } : {}),
  });
  await Course.updateOne({ _id: courseId }, { $inc: { studentsEnrolled: 1 } });
  sendEnrollmentEmails(userId, courseId, { isPaid: true, paymentId });
  return { enrollment, alreadyEnrolled: false };
};

export const isEnrolled = async (userId, courseId) => {
  return Enrollment.exists({
    user: userId,
    course: courseId,
    status: { $in: ["active", "completed"] },
  });
};

// Returns a playable URL for a lesson — external URLs pass through,
// S3 keys become time-limited signed URLs. Enrolled students only.
export const getLessonStream = async (userId, courseIdOrSlug, lessonId) => {
  const course = await Course.findOne(
    mongoose.isValidObjectId(courseIdOrSlug)
      ? { $or: [{ _id: courseIdOrSlug }, { slug: courseIdOrSlug }] }
      : { slug: courseIdOrSlug }
  ).lean();
  if (!course) throw new ApiError(404, "Course not found");

  let lesson = null;
  for (const m of course.modules || []) {
    for (const l of m.lessons || []) {
      if (String(l._id) === String(lessonId)) lesson = l;
    }
  }
  if (!lesson) throw new ApiError(404, "Lesson not found");

  let enrolled = await isEnrolled(userId, course._id);
  if (!enrolled && lesson.isPreview) {
    enrolled = true; // free preview lesson
  }
  if (!enrolled) {
    if (course.courseType === "free") {
      // Free courses auto-enroll on first access
      await Enrollment.create({ user: userId, course: course._id });
      await Course.updateOne({ _id: course._id }, { $inc: { studentsEnrolled: 1 } });
      enrolled = true;
    } else {
      throw new ApiError(403, "Enroll in this course to watch this lesson");
    }
  }

  const media = await resolveMediaUrl(lesson.videoUrl, { kind: "video" });
  return {
    lesson: {
      id: String(lesson._id),
      title: lesson.title,
      duration: lesson.duration || "",
    },
    url: media?.url || null,
    signed: media?.signed ?? false,
    expiresIn: media?.expiresIn ?? null,
  };
};

// Signed URL for a lesson resource (book/PDF/material).
// Enrolled students only — or free-preview lessons.
export const getLessonResource = async (userId, courseIdOrSlug, lessonId, resourceIndex) => {
  const course = await Course.findOne(
    mongoose.isValidObjectId(courseIdOrSlug)
      ? { $or: [{ _id: courseIdOrSlug }, { slug: courseIdOrSlug }] }
      : { slug: courseIdOrSlug }
  ).lean();
  if (!course) throw new ApiError(404, "Course not found");

  let lesson = null;
  for (const m of course.modules || []) {
    for (const l of m.lessons || []) {
      if (String(l._id) === String(lessonId)) lesson = l;
    }
  }
  if (!lesson) throw new ApiError(404, "Lesson not found");

  const idx = parseInt(resourceIndex, 10);
  const resource = (lesson.resources || [])[idx];
  if (!resource) throw new ApiError(404, "Resource not found");

  let enrolled = await isEnrolled(userId, course._id);
  if (!enrolled && lesson.isPreview) enrolled = true;
  if (!enrolled) {
    if (course.courseType === "free") {
      await Enrollment.create({ user: userId, course: course._id });
      await Course.updateOne({ _id: course._id }, { $inc: { studentsEnrolled: 1 } });
      enrolled = true;
    }
  }
  if (!enrolled) throw new ApiError(403, "Enroll in this course to download this resource");

  const media = await resolveMediaUrl(resource, { kind: "book" });
  return { url: media?.url || null, signed: media?.signed ?? false, expiresIn: media?.expiresIn ?? null };
};
