import crypto from "crypto";
import Certificate from "../models/Certificate.model.js";
import Enrollment from "../models/Enrollment.model.js";
import ApiError from "../utils/ApiError.js";
import { notifyCertificate } from "./notification.service.js";

const toJSON = (doc) => {
  const o = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: String(o._id),
    studentId: String(o.student?._id || o.student),
    courseId: String(o.course?._id || o.course),
    courseTitle: o.course?.title || "",
    enrollmentId: String(o.enrollment),
    certificateNumber: o.certificateNumber,
    issuedOn: o.issuedAt,
    fileName: o.fileName || "",
    fileUrl: o.fileUrl || "",
  };
};

export const myCertificates = async (userId) => {
  const certs = await Certificate.find({ student: userId })
    .populate("course", "title")
    .sort({ issuedAt: -1 })
    .lean();
  return certs.map(toJSON);
};

// Issues a certificate when an enrollment completes (idempotent)
export const issueForEnrollment = async (enrollment) => {
  const existing = await Certificate.findOne({ enrollment: enrollment._id });
  if (existing) return existing;

  const cert = await Certificate.create({
    student: enrollment.user,
    course: enrollment.course,
    enrollment: enrollment._id,
    certificateNumber: `AYM-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
  });

  // Fire-and-forget certificate email and notification
  try {
    const [user, course] = await Promise.all([
      (await import("../models/User.model.js")).default.findById(enrollment.user).select("name email").lean(),
      (await import("../models/Course.model.js")).default.findById(enrollment.course).select("title courseName").lean(),
    ]);
    if (user?.email) {
      const { sendCertificateEmail } = await import("./email.service.js");
      sendCertificateEmail({
        to: user.email,
        name: user.name,
        courseTitle: course?.title || course?.courseName || "your course",
        certificateNumber: cert.certificateNumber,
      }).catch(() => {});
    }
    // Create in-app notification
    await notifyCertificate(
      enrollment.user,
      course?.title || course?.courseName || "your course",
      cert.certificateNumber
    ).catch(() => {});
  } catch {
    // ignore email errors
  }
  return cert;
};

export const getMyCertificate = async (userId, id) => {
  const cert = await Certificate.findOne({ _id: id, student: userId })
    .populate("course", "title")
    .lean();
  if (!cert) throw new ApiError(404, "Certificate not found");
  return toJSON(cert);
};

export const adminList = async ({ courseId, search } = {}) => {
  const query = {};
  if (courseId) query.course = courseId;
  const certs = await Certificate.find(query)
    .populate("course", "title")
    .populate("student", "name email")
    .sort({ issuedAt: -1 })
    .limit(500)
    .lean();
  return certs.map((c) => ({
    ...toJSON(c),
    studentName: c.student?.name || "",
    studentEmail: c.student?.email || "",
  }));
};
