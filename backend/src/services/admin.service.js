import crypto from "crypto";
import User from "../models/User.model.js";
import Course from "../models/Course.model.js";
import Enrollment from "../models/Enrollment.model.js";
import Assignment from "../models/Assignment.model.js";
import Submission from "../models/Submission.model.js";
import Payment from "../models/Payment.model.js";
import Certificate from "../models/Certificate.model.js";
import ActivityLog from "../models/ActivityLog.model.js";
import * as paymentService from "./payment.service.js";
import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";

const generatePassword = () =>
  `Aym@${crypto.randomBytes(4).toString("hex")}`;

const toInstructorJSON = (u) => ({
  id: u._id.toString(),
  name: u.name,
  email: u.email,
  mobile: u.phone,
  type: u.instructorType || "full-time",
  specializations: u.specializations || [],
  bio: u.bio || "",
  joinedOn: u.createdAt
    ? new Date(u.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "",
  classes: [],
  courses: (u.courseIds || []).map((c) => ({
    id: c._id.toString(),
    title: c.title,
  })),
});

export const getDashboard = async () => {
  const [totalCourses, freeCourses, totalStudents, totalInstructors, recentUsers, recentEnrollments, recentPayments] =
    await Promise.all([
      Course.countDocuments(),
      Course.countDocuments({ courseType: "free" }),
      User.countDocuments({ role: "user" }),
      User.countDocuments({ role: "instructor" }),
      User.find().sort({ createdAt: -1 }).limit(5).select("name email role createdAt"),
      Enrollment.find()
        .populate("user", "name")
        .populate("course", "title")
        .sort({ enrolledAt: -1 })
        .limit(5)
        .lean(),
      Payment.find({ status: "paid" })
        .sort({ paidAt: -1 })
        .limit(5)
        .lean(),
    ]);

  // Build recent enrollments with payment info
  const enrollmentsWithPayment = recentEnrollments.map((e) => {
    const payment = recentPayments.find((p) =>
      String(p.course) === String(e.course) && String(p.user) === String(e.user)
    );
    let status = "pending";
    if (payment?.status === "paid") status = "paid";
    if (payment?.status === "refunded") status = "refunded";
    return {
      id: e._id.toString(),
      studentName: e.user?.name || "Unknown",
      courseTitle: e.course?.title || "Unknown",
      enrolledOn: e.enrolledAt
        ? new Date(e.enrolledAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : "",
      amount: payment?.amount || 0,
      status,
    };
  });

  // Calculate total earnings from paid payments
  const totalEarnings = await Payment.aggregate([
    { $match: { status: "paid" } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  const earnings = totalEarnings[0]?.total || 0;

  // Get assignment stats
  const [pendingReview, revisionRequired] = await Promise.all([
    Submission.countDocuments({ reviewStatus: "pending" }),
    Submission.countDocuments({ reviewStatus: "revision-required" }),
  ]);

  return {
    stats: {
      totalCourses,
      freeCourses,
      totalStudents,
      totalInstructors,
      totalEarnings: earnings,
      avgCompletion: 0,
      activeBatches: 0,
      freeToPaidRate: 0,
      pendingReviews: pendingReview,
      assignmentsUnderReview: pendingReview,
      revisionRequired,
    },
    recentEnrollments: enrollmentsWithPayment,
    topCourses: await Course.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("title thumbnail courseType status")
      .lean(),
    freeCoursesList: await Course.find({ courseType: "free" })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("title thumbnail")
      .lean(),
    pendingAssignments: [],
    upcomingEvents: [],
    activity: recentUsers.map((u) => ({
      id: u._id.toString(),
      message: `New ${u.role} account created: ${u.name} (${u.email})`,
      time: u.createdAt,
      type: "instructor",
    })),
  };
};

export const listStudents = async ({ search, page, limit } = {}) => {
  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const query = { role: "user" };
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
    ];
  }
  const [total, users] = await Promise.all([
    User.countDocuments(query),
    User.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("name email phone createdAt isActive"),
  ]);

  return {
    students: users.map((u) => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      mobile: u.phone,
      joinedOn: u.createdAt
        ? new Date(u.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : "",
      accountStatus: u.isActive === false ? "disabled" : "active",
      enrollments: [],
    })),
    total,
    page,
    limit,
  };
};

export const deleteStudent = async (id) => {
  const user = await User.findOne({ _id: id, role: "user" });
  if (!user) throw new ApiError(404, "Student not found");
  await user.deleteOne();
};

export const listInstructors = async () => {
  const users = await User.find({ role: "instructor" })
    .sort({ createdAt: -1 })
    .populate("courseIds", "title")
    .select("name email phone instructorType specializations bio courseIds createdAt");
  return users.map(toInstructorJSON);
};

export const createInstructor = async (data) => {
  const exists = await User.findOne({ email: data.email });
  if (exists) throw new ApiError(409, "An account with this email already exists");

  const plainPassword = data.password || generatePassword();

  const user = await User.create({
    name: data.name,
    email: data.email,
    phone: data.mobile,
    password: plainPassword,
    role: "instructor",
    isEmailVerified: true,
    instructorType: data.type,
    specializations: data.specializations,
    bio: data.bio,
    courseIds: data.courseIds,
  });

  // Link the courses to this instructor — dashboards read Course.instructor
  if (data.courseIds?.length) {
    await Course.updateMany(
      { _id: { $in: data.courseIds } },
      { $set: { instructor: user._id } }
    );
  }

  const populated = await User.findById(user._id).populate("courseIds", "title");
  return { instructor: toInstructorJSON(populated), credentials: { email: data.email, password: plainPassword } };
};

export const deleteInstructor = async (id) => {
  const user = await User.findOne({ _id: id, role: "instructor" });
  if (!user) throw new ApiError(404, "Instructor not found");
  await user.deleteOne();
};

export const listCourses = async ({ search, type } = {}) => {
  const query = {};
  if (search) query.title = { $regex: search, $options: "i" };
  if (type === "paid" || type === "free") query.courseType = type;
  return Course.find(query)
    .sort({ createdAt: -1 })
    .populate("instructor", "name")
    .lean();
};

export const createCourse = async (data) => {
  const course = await Course.create({
    title: data.title,
    courseType: data.courseType,
    status: data.status,
    category: data.category,
    description: data.description,
    price: data.price,
    thumbnail: data.thumbnail,
    level: data.level,
    duration: data.duration,
    language: data.language,
    instructor: data.instructorId || undefined,
  });
  return course;
};

export const deleteCourse = async (id) => {
  const course = await Course.findById(id);
  if (!course) throw new ApiError(404, "Course not found");
  await course.deleteOne();
};

/* ---------------- course students ---------------- */

export const courseStudents = async (courseId) => {
  if (!mongoose.isValidObjectId(courseId)) throw new ApiError(400, "Invalid course ID");
  const course = await Course.findById(courseId).select("modules").lean();
  if (!course) throw new ApiError(404, "Course not found");

  const totalLessons = (course.modules || []).reduce(
    (n, m) => n + (m.lessons?.length || 0),
    0
  );

  const enrollments = await Enrollment.find({ course: courseId })
    .populate("user", "name email avatar")
    .sort({ enrolledAt: -1 })
    .lean();

  const studentIds = enrollments.map((e) => e.user?._id).filter(Boolean);
  const assignmentIds = await Assignment.distinct("_id", { course: courseId });
  const totalAssignments = assignmentIds.length;

  const subAgg = await Submission.aggregate([
    {
      $match: {
        student: { $in: studentIds },
        course: new mongoose.Types.ObjectId(courseId),
      },
    },
    {
      $group: {
        _id: "$student",
        submitted: { $sum: 1 },
        scored: { $sum: { $cond: [{ $ne: ["$score", null] }, 1, 0] } },
        scoreSum: { $sum: { $ifNull: ["$score", 0] } },
        revisionRequired: {
          $sum: { $cond: [{ $eq: ["$reviewStatus", "revision-required"] }, 1, 0] },
        },
        lastActivity: { $max: "$submittedAt" },
      },
    },
  ]);
  const subByStudent = new Map(subAgg.map((s) => [String(s._id), s]));

  const completedLessonCounts = new Map();
  for (const e of enrollments) {
    completedLessonCounts.set(
      String(e.user?._id),
      (e.progress || []).filter((p) => p.completed).length
    );
  }

  return enrollments.map((e) => {
    const uid = String(e.user?._id);
    const subs = subByStudent.get(uid);
    const completedLessons = completedLessonCounts.get(uid) || 0;
    return {
      studentId: uid,
      name: e.user?.name || "",
      email: e.user?.email || "",
      avatar: e.user?.avatar || "",
      enrolledAt: e.enrolledAt,
      status: e.status,
      progressPercent: e.progressPercent || 0,
      completedLessons,
      totalLessons,
      assignmentsSubmitted: subs?.submitted || 0,
      assignmentsPending: Math.max(0, totalAssignments - (subs?.submitted || 0)),
      avgScore: subs?.scored ? Math.round((subs.scoreSum / subs.scored) * 10) / 10 : null,
      revisionRequired: subs?.revisionRequired || 0,
      lastActivity: subs?.lastActivity || e.updatedAt || e.enrolledAt,
    };
  });
};

export const studentDetail = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid student ID");
  const user = await User.findById(id).lean();
  if (!user) throw new ApiError(404, "Student not found");

  const [enrollments, payments, submissions, certificates] = await Promise.all([
    Enrollment.find({ user: id })
      .populate("course", "title slug thumbnail modules")
      .sort({ enrolledAt: -1 })
      .lean(),
    Payment.find({ user: id }).populate("course", "title").sort({ createdAt: -1 }).lean(),
    Submission.find({ student: id })
      .populate("assignment", "title")
      .populate("course", "title modules")
      .sort({ submittedAt: -1 })
      .limit(200)
      .lean(),
    Certificate.find({ student: id }).populate("course", "title").lean(),
  ]);

  const certByEnrollment = new Map(certificates.map((c) => [String(c.enrollment), c]));
  const certByCourse = new Map(certificates.map((c) => [String(c.course?._id || c.course), c]));

  const courseIds = [...new Set(enrollments.map((e) => String(e.course?._id || e.course)))];
  const courseAssignments = await Assignment.find({ course: { $in: courseIds } })
    .select("_id course")
    .lean();
  const assignmentsPerCourse = new Map();
  for (const a of courseAssignments) {
    const key = String(a.course);
    assignmentsPerCourse.set(key, (assignmentsPerCourse.get(key) || 0) + 1);
  }

  const subsByCourse = new Map();
  for (const s of submissions) {
    const key = String(s.course?._id || s.course);
    if (!subsByCourse.has(key)) subsByCourse.set(key, []);
    subsByCourse.get(key).push(s);
  }

  const enrollmentList = enrollments.map((e) => {
    const course = e.course;
    const cid = String(course?._id || course);
    const totalLessons = (course?.modules || []).reduce(
      (n, m) => n + (m.lessons?.length || 0),
      0
    );
    const completedCount = (e.progress || []).filter((p) => p.completed).length;
    const cert = certByEnrollment.get(String(e._id)) || certByCourse.get(cid);
    const courseSubs = subsByCourse.get(cid) || [];
    const totalAssignments = assignmentsPerCourse.get(cid) || 0;
    const paid = payments.find(
      (p) => String(p.course?._id || p.course) === cid && p.status === "paid"
    );

    // Real per-lesson progress joined with course module titles
    const lessonProgress = [];
    const progressMap = new Map((e.progress || []).map((p) => [String(p.lessonId), p]));
    for (const m of course?.modules || []) {
      for (const l of m.lessons || []) {
        const rec = progressMap.get(String(l._id));
        lessonProgress.push({
          lessonId: String(l._id),
          moduleId: String(m._id),
          lessonTitle: l.title,
          moduleTitle: m.title,
          completed: !!rec?.completed,
          completionDate: rec?.completedAt || undefined,
        });
      }
    }

    return {
      id: String(e._id),
      courseId: cid,
      courseName: course?.title || "",
      courseSlug: course?.slug || "",
      courseThumbnail: course?.thumbnail || "",
      enrolledOn: e.enrolledAt,
      purchaseDate: paid?.paidAt || e.enrolledAt,
      amountPaid: paid?.amount || 0,
      paymentStatus: paid?.status || (courseIds.length ? "free" : "free"),
      progress: e.progressPercent || 0,
      status: e.status === "completed" ? "completed" : "in-progress",
      rawStatus: e.status,
      certificateNumber: cert?.certificateNumber || null,
      certificateFileName: cert?.fileName || null,
      certificateUrl: cert?.fileUrl || null,
      certificateId: cert ? String(cert._id) : null,
      completedLessons: completedCount,
      totalLessons,
      assignmentsSubmitted: courseSubs.length,
      assignmentsPending: Math.max(0, totalAssignments - courseSubs.length),
      lessonProgress,
    };
  });

  const submissionList = submissions.map((s) => {
    const a = s.assignment;
    const course = s.course;
    let moduleTitle = "";
    for (const m of course?.modules || []) {
      if ((m.lessons || []).some((l) => String(l._id) === String(s.lessonId))) {
        moduleTitle = m.title;
        break;
      }
    }
    return {
      id: String(s._id),
      assignmentId: String(s.assignment),
      assignmentTitle: a?.title || "",
      courseId: String(course?._id || course || ""),
      courseName: course?.title || "",
      moduleTitle,
      attemptNumber: s.attemptNumber,
      submissionText: s.submissionText || "",
      submittedFileName: s.fileName || "",
      fileUrl: s.fileUrl || "",
      submittedAt: s.submittedAt,
      score: s.score ?? null,
      grade: s.grade || "",
      instructorFeedback: s.instructorFeedback || "",
      revisionReason: s.revisionReason || "",
      reviewStatus: s.reviewStatus,
      answers: s.answers || [],
    };
  });

  return {
    student: {
      id: String(user._id),
      name: user.name || "",
      email: user.email || "",
      mobile: user.phone || "",
      avatar: user.avatar || "",
      joinedOn: user.createdAt,
      accountStatus: user.isActive === false ? "disabled" : "active",
      role: user.role,
    },
    enrollments: enrollmentList,
    payments: payments.map((p) => ({
      id: String(p._id),
      courseId: String(p.course?._id || p.course || ""),
      courseTitle: p.course?.title || "",
      gateway: p.gateway,
      amount: p.amount,
      currency: p.currency,
      status: p.status,
      paidAt: p.paidAt,
      createdAt: p.createdAt,
    })),
    submissions: submissionList,
    certificates: certificates.map((c) => ({
      id: String(c._id),
      courseId: String(c.course?._id || c.course),
      courseTitle: c.course?.title || "",
      certificateNumber: c.certificateNumber,
      issuedAt: c.issuedAt,
      fileName: c.fileName,
      fileUrl: c.fileUrl,
      enrollmentId: String(c.enrollment),
    })),
  };
};

export const setStudentStatus = async (id, status) => {
  if (!["active", "disabled"].includes(status)) throw new ApiError(400, "Invalid status");
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, "Student not found");
  user.isActive = status === "active";
  await user.save();
  return { id: String(user._id), accountStatus: status };
};

export const exportPaymentsRows = async (filters = {}) => {
  const { payments } = await paymentService.adminListPayments({ ...filters, page: 1, limit: 10000 });
  return payments.map((p) => ({
    date: p.paidAt || p.createdAt || "",
    student: p.userName || "",
    email: p.userEmail || "",
    course: p.courseTitle || "",
    gateway: p.gateway || "",
    amount: p.amount ?? "",
    currency: p.currency || "",
    status: p.status || "",
    transactionId: p.paymentId || p.orderId || "",
  }));
};

export const exportPaymentsCsv = async (filters = {}) => {
  const rows = await exportPaymentsRows(filters);
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const header = "Date,Student,Email,Course,Gateway,Amount,Currency,Status,Transaction ID";
  const lines = rows.map((r) =>
    [r.date, r.student, r.email, r.course, r.gateway, r.amount, r.currency, r.status, r.transactionId]
      .map(esc)
      .join(",")
  );
  return [header, ...lines].join("\n");
};

export const getSettings = async () => {
  const { default: Setting } = await import("../models/Setting.model.js");
  let s = await Setting.findOne({ key: "site" });
  if (!s) s = await Setting.create({ key: "site" });
  return {
    schoolName: s.schoolName,
    supportEmail: s.supportEmail,
    currency: s.currency,
    timezone: s.timezone,
    enrollmentAlerts: s.enrollmentAlerts,
    assignmentAlerts: s.assignmentAlerts,
    paymentProvider: s.paymentProvider,
  };
};

export const updateSettings = async (patch) => {
  const { default: Setting } = await import("../models/Setting.model.js");
  const s = await Setting.findOneAndUpdate(
    { key: "site" },
    { $set: { ...patch, key: "site" } },
    { new: true, upsert: true, runValidators: true }
  );
  return {
    schoolName: s.schoolName,
    supportEmail: s.supportEmail,
    currency: s.currency,
    timezone: s.timezone,
    enrollmentAlerts: s.enrollmentAlerts,
    assignmentAlerts: s.assignmentAlerts,
    paymentProvider: s.paymentProvider,
  };
};

export const listActivityLogs = async ({ search, role, method, status, page, limit } = {}) => {
  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

  const query = {};
  if (role) query.userRole = role;
  if (method) query.method = method.toUpperCase();
  if (status === "success") query.statusCode = { $lt: 400 };
  else if (status === "client") query.statusCode = { $gte: 400, $lt: 500 };
  else if (status === "error") query.statusCode = { $gte: 500 };
  if (search) {
    query.$or = [
      { path: { $regex: search, $options: "i" } },
      { userEmail: { $regex: search, $options: "i" } },
    ];
  }

  const [total, logs] = await Promise.all([
    ActivityLog.countDocuments(query),
    ActivityLog.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
  ]);

  return {
    logs: logs.map((l) => ({
      id: l._id.toString(),
      userEmail: l.userEmail || "Guest",
      userRole: l.userRole || "guest",
      method: l.method,
      path: l.path,
      statusCode: l.statusCode,
      ip: l.ip || "",
      createdAt: l.createdAt,
    })),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};
