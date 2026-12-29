import mongoose from "mongoose";
import Assignment from "../models/Assignment.model.js";
import Submission from "../models/Submission.model.js";
import Enrollment from "../models/Enrollment.model.js";
import Course from "../models/Course.model.js";
import User from "../models/User.model.js";
import * as emailService from "./email.service.js";
import ApiError from "../utils/ApiError.js";
import { notifyAssignmentFeedback, notifyAdmins, createNotification, createBulkNotifications } from "./notification.service.js";

const toAssignmentJSON = (doc) => {
  const o = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: String(o._id),
    title: o.title,
    description: o.description || "",
    instructions: o.instructions || "",
    courseId: o.course ? String(o.course?._id || o.course) : "",
    courseTitle: o.course?.title || "",
    moduleTitle:
      (o.course?.modules || []).find(
        (m) => String(m._id) === String(o.moduleId)
      )?.title || "",
    moduleId: o.moduleId || "",
    lessonId: o.lessonId || "",
    dueDate: o.dueDate || null,
    maxScore: o.maxScore,
    passingScore: o.passingScore,
    submissionType: o.submissionType,
    attachmentName: o.attachmentName || "",
    attachmentUrl: o.attachmentUrl || "",
    allowResubmission: o.allowResubmission,
    maxAttempts: o.maxAttempts,
    status: o.status,
    questions: (o.questions || []).map((q) => ({
      id: q.id,
      type: q.type,
      question: q.question,
      points: q.points,
      options: q.options,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation || "",
    })),
    createdAt: o.createdAt,
  };
};

// Student-facing: hide correctAnswer/explanation until submitted
const toStudentAssignmentJSON = (a, submitted) => {
  const base = toAssignmentJSON(a);
  return {
    ...base,
    questions: (base.questions || []).map((q) =>
      submitted
        ? q
        : { ...q, correctAnswer: undefined, explanation: undefined }
    ),
  };
};

const toSubmissionJSON = (doc) => {
  const o = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: String(o._id),
    assignmentId: String(o.assignment?._id || o.assignment),
    studentId: String(o.student?._id || o.student),
    studentName: o.student?.name || "",
    studentEmail: o.student?.email || "",
    courseId: String(o.course?._id || o.course),
    courseTitle: o.course?.title || "",
    attemptNumber: o.attemptNumber,
    submissionText: o.submissionText || "",
    fileName: o.fileName || "",
    fileUrl: o.fileUrl || "",
    submittedAt: o.submittedAt,
    score: o.score ?? null,
    grade: o.grade || "",
    instructorFeedback: o.instructorFeedback || "",
    revisionReason: o.revisionReason || "",
    reviewStatus: o.reviewStatus,
    answers: o.answers || [],
    mcqScore: o.mcqScore ?? null,
    createdAt: o.createdAt,
  };
};

/* ---------------- admin / instructor ---------------- */

export const adminList = async ({ courseId, courseIds, status, search } = {}) => {
  const query = {};
  const ids = courseIds || (courseId ? [courseId] : null);
  if (ids && ids.length) {
    const valid = ids.filter((i) => mongoose.isValidObjectId(i)).map((i) => new mongoose.Types.ObjectId(i));
    if (valid.length) query.course = { $in: valid };
  }
  if (["draft", "published", "closed"].includes(status)) query.status = status;
  if (search) query.title = { $regex: search, $options: "i" };
  const items = await Assignment.find(query)
    .populate("course", "title modules")
    .sort({ createdAt: -1 })
    .limit(500)
    .lean();

  const assignmentIds = items.map((a) => a._id);
  const assignmentCourseIds = [
    ...new Set(items.map((a) => String(a.course?._id || a.course))),
  ];

  const [enrolledAgg, subAgg] = await Promise.all([
    Enrollment.aggregate([
      { $match: { course: { $in: assignmentCourseIds.map((id) => new mongoose.Types.ObjectId(id)) }, status: { $in: ["active", "completed"] } } },
      { $group: { _id: "$course", count: { $sum: 1 } } },
    ]),
    Submission.aggregate([
      { $match: { assignment: { $in: assignmentIds } } },
      {
        $group: {
          _id: "$assignment",
          total: { $sum: 1 },
          underReview: { $sum: { $cond: [{ $in: ["$reviewStatus", ["submitted", "under-review", "resubmitted"]] }, 1, 0] } },
          revisionRequired: { $sum: { $cond: [{ $eq: ["$reviewStatus", "revision-required"] }, 1, 0] } },
          scored: { $sum: { $cond: [{ $ne: ["$score", null] }, 1, 0] } },
          scoreSum: { $sum: { $ifNull: ["$score", 0] } },
        },
      },
    ]),
  ]);

  const enrolledByCourse = new Map(enrolledAgg.map((e) => [String(e._id), e.count]));
  const subByAssignment = new Map(subAgg.map((s) => [String(s._id), s]));

  return items.map((a) => {
    const json = toAssignmentJSON(a);
    const subs = subByAssignment.get(String(a._id));
    const enrolled = enrolledByCourse.get(String(a.course?._id || a.course)) || 0;
    return {
      ...json,
      stats: {
        totalStudents: enrolled,
        submitted: subs?.total || 0,
        pending: Math.max(0, enrolled - (subs?.total || 0)),
        underReview: subs?.underReview || 0,
        revisionRequired: subs?.revisionRequired || 0,
        avgScore: subs?.scored ? Math.round((subs.scoreSum / subs.scored) * 10) / 10 : null,
      },
    };
  });
};

export const adminGet = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid assignment ID");
  const a = await Assignment.findById(id).populate("course", "title modules").lean();
  if (!a) throw new ApiError(404, "Assignment not found");
  return toAssignmentJSON(a);
};

export const adminCreate = async (data, userId) => {
  const a = await Assignment.create({ ...data, createdBy: userId });
  // If created directly as published, notify enrolled students
  if (a.status === "published" && a.course) {
    notifyAssignmentPublished(a._id, a.title, a.course).catch(() => {});
  }
  return toAssignmentJSON(await Assignment.findById(a._id).populate("course", "title modules").lean());
};

export const adminUpdate = async (id, data) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid assignment ID");
  const a = await Assignment.findById(id);
  if (!a) throw new ApiError(404, "Assignment not found");
  const wasPublished = a.status === "published";
  const patch = { ...data };
  for (const k of Object.keys(patch)) {
    if (patch[k] === undefined) delete patch[k];
  }
  if (patch.course === null || patch.course === undefined) delete patch.course;
  Object.assign(a, patch);
  await a.save();
  // Notify enrolled students when an assignment is newly published
  if (!wasPublished && a.status === "published" && a.course) {
    notifyAssignmentPublished(a._id, a.title, a.course).catch(() => {});
  }
  return toAssignmentJSON(await Assignment.findById(id).populate("course", "title modules").lean());
};

export const adminDelete = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid assignment ID");
  const a = await Assignment.findById(id);
  if (!a) throw new ApiError(404, "Assignment not found");
  await Submission.deleteMany({ assignment: a._id });
  await a.deleteOne();
};

export const listSubmissions = async ({ assignmentId, courseId, courseIds, reviewStatus, search } = {}) => {
  const query = {};
  if (mongoose.isValidObjectId(assignmentId)) query.assignment = assignmentId;
  const sids = courseIds || (courseId ? [courseId] : null);
  if (sids && sids.length) {
    const valid = sids.filter((i) => mongoose.isValidObjectId(i)).map((i) => new mongoose.Types.ObjectId(i));
    if (valid.length) query.course = { $in: valid };
  }
  if (reviewStatus) query.reviewStatus = reviewStatus;
  if (search) {
    query.$or = [
      { fileName: { $regex: search, $options: "i" } },
      { submissionText: { $regex: search, $options: "i" } },
    ];
  }
  const items = await Submission.find(query)
    .populate("assignment", "title")
    .populate("student", "name email")
    .populate("course", "title modules")
    .sort({ submittedAt: -1 })
    .limit(500)
    .lean();
  return items.map(toSubmissionJSON);
};

export const getSubmission = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid submission ID");
  const s = await Submission.findById(id)
    .populate("assignment")
    .populate("student", "name email")
    .populate("course", "title modules")
    .lean();
  if (!s) throw new ApiError(404, "Submission not found");
  return toSubmissionJSON(s);
};

export const reviewSubmission = async (id, { score, grade, feedback, revisionReason, reviewStatus }, reviewerId) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid submission ID");
  const s = await Submission.findById(id);
  if (!s) throw new ApiError(404, "Submission not found");

  if (score !== undefined) s.score = score;
  if (grade !== undefined) s.grade = grade;
  if (feedback !== undefined) s.instructorFeedback = feedback;
  if (revisionReason !== undefined) s.revisionReason = revisionReason;
  if (["under-review", "approved", "revision-required", "completed"].includes(reviewStatus)) {
    s.reviewStatus = reviewStatus;
  }
  s.reviewedBy = reviewerId;
  s.reviewedAt = new Date();
  await s.save();

  // Notify the student that their submission was reviewed
  try {
    const [student, assignment, course] = await Promise.all([
      User.findById(s.student).select("name email").lean(),
      Assignment.findById(s.assignment).select("title").lean(),
      Course.findById(s.course).select("title courseName").lean(),
    ]);
    if (student?.email) {
      emailService
        .sendAssignmentFeedbackEmail({
          to: student.email,
          name: student.name,
          assignmentTitle: assignment?.title || "your assignment",
          courseTitle: course?.title || course?.courseName || "your course",
          score: s.score ?? null,
          feedback: s.instructorFeedback || s.revisionReason || "",
        })
        .catch(() => {});
    }
    // Create in-app notification
    await notifyAssignmentFeedback(
      s.student,
      assignment?.title || "your assignment",
      course?.title || course?.courseName || "your course",
      s.score ?? null,
      s.instructorFeedback || s.revisionReason || ""
    );
  } catch {
    // ignore email errors
  }

  return toSubmissionJSON(await Submission.findById(id).populate("student", "name email").populate("course", "title modules").lean());
};

export const assignmentAnalytics = async (assignmentId) => {
  if (!mongoose.isValidObjectId(assignmentId)) throw new ApiError(400, "Invalid assignment ID");
  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) throw new ApiError(404, "Assignment not found");

  const enrolledCount = await Enrollment.countDocuments({
    course: assignment.course,
    status: { $in: ["active", "completed"] },
  });

  const subs = await Submission.find({ assignment: assignmentId }).lean();
  const count = (st) => subs.filter((s) => s.reviewStatus === st).length;
  const scored = subs.filter((s) => typeof s.score === "number");
  const avg = scored.length ? scored.reduce((a, s) => a + s.score, 0) / scored.length : 0;
  const passCount = scored.filter((s) => s.score >= assignment.passingScore).length;

  return {
    assignmentId: String(assignmentId),
    totalAssigned: enrolledCount,
    totalSubmitted: subs.length,
    pending: enrolledCount - subs.length,
    underReview: count("under-review") + count("submitted"),
    approved: count("approved") + count("completed"),
    revisionRequired: count("revision-required"),
    resubmitted: count("resubmitted"),
    averageScore: Math.round(avg * 10) / 10,
    passRate: scored.length ? Math.round((passCount / scored.length) * 100) : 0,
  };
};

/* ---------------- student ---------------- */

export const myAssignments = async (userId, courseIdOrSlug) => {
  let courseFilter = {};
  if (courseIdOrSlug) {
    const course = await Course.findOne(
      mongoose.isValidObjectId(courseIdOrSlug)
        ? { $or: [{ _id: courseIdOrSlug }, { slug: courseIdOrSlug }] }
        : { slug: courseIdOrSlug }
    ).select("_id");
    if (!course) throw new ApiError(404, "Course not found");
    courseFilter = { course: course._id };
  } else {
    const enrollments = await Enrollment.find({
      user: userId,
      status: { $in: ["active", "completed"] },
    }).select("course");
    courseFilter = { course: { $in: enrollments.map((e) => e.course) } };
  }

  const assignments = await Assignment.find({
    ...courseFilter,
    status: { $ne: "draft" },
  })
    .populate("course", "title modules")
    .sort({ dueDate: 1 })
    .lean();

  const subs = await Submission.find({ student: userId, assignment: { $in: assignments.map((a) => a._id) } }).lean();
  const subMap = new Map(subs.map((s) => [String(s.assignment), s]));

  return assignments.map((a) => {
    const sub = subMap.get(String(a._id));
    return {
      ...toStudentAssignmentJSON(a, !!sub),
      mySubmission: sub
        ? {
            id: String(sub._id),
            attemptNumber: sub.attemptNumber,
            submittedAt: sub.submittedAt,
            score: sub.score ?? null,
            reviewStatus: sub.reviewStatus,
            instructorFeedback: sub.instructorFeedback || "",
            revisionReason: sub.revisionReason || "",
          }
        : null,
    };
  });
};

export const getMyAssignment = async (userId, assignmentId) => {
  if (!mongoose.isValidObjectId(assignmentId)) throw new ApiError(400, "Invalid assignment ID");
  const assignment = await Assignment.findOne({
    _id: assignmentId,
    status: { $ne: "draft" },
  }).lean();
  if (!assignment) throw new ApiError(404, "Assignment not found");

  const enrolled = await Enrollment.exists({
    user: userId,
    course: assignment.course,
    status: { $in: ["active", "completed"] },
  });
  if (!enrolled) throw new ApiError(403, "Enroll in this course to view this assignment");

  const sub = await Submission.findOne({ assignment: assignmentId, student: userId })
    .sort({ attemptNumber: -1 })
    .lean();

  const result = toStudentAssignmentJSON(assignment, !!sub);
  result.mySubmission = sub
    ? {
        id: String(sub._id),
        attemptNumber: sub.attemptNumber,
        submittedAt: sub.submittedAt,
        score: sub.score ?? sub.mcqScore ?? null,
        mcqScore: sub.mcqScore ?? null,
        answers: sub.answers || [],
        reviewStatus: sub.reviewStatus,
        instructorFeedback: sub.instructorFeedback || "",
        revisionReason: sub.revisionReason || "",
      }
    : null;
  return result;
};

export const submitAssignment = async (userId, assignmentId, { submissionText, fileName, fileUrl, answers }) => {
  if (!mongoose.isValidObjectId(assignmentId)) throw new ApiError(400, "Invalid assignment ID");
  const assignment = await Assignment.findById(assignmentId);
  if (!assignment || assignment.status !== "published") {
    throw new ApiError(404, "Assignment not found or not open");
  }

  const enrolled = await Enrollment.exists({
    user: userId,
    course: assignment.course,
    status: { $in: ["active", "completed"] },
  });
  if (!enrolled) throw new ApiError(403, "Enroll in this course to submit assignments");

  const existing = await Submission.find({ assignment: assignmentId, student: userId }).sort({ attemptNumber: -1 });
  const latest = existing[0];

  if (latest && !assignment.allowResubmission) {
    throw new ApiError(400, "Resubmission is not allowed for this assignment");
  }
  if (latest && existing.length >= assignment.maxAttempts) {
    throw new ApiError(400, `Maximum attempts (${assignment.maxAttempts}) reached`);
  }
  // Quiz-style assignment (has questions): answers[] auto-graded for MCQ
  if (assignment.questions?.length) {
    const questions = assignment.questions;
    const answerMap = new Map((answers || []).map((a) => [a.questionId, a]));

    let mcqScore = 0;
    let hasTextQuestions = false;
    const gradedAnswers = questions.map((q) => {
      const ans = answerMap.get(q.id) || {};
      if (q.type === "text") hasTextQuestions = true;
      if (q.type === "mcq" && ans.mcqAnswer === q.correctAnswer) mcqScore += q.points || 0;
      return {
        questionId: q.id,
        mcqAnswer: ans.mcqAnswer,
        textAnswer: ans.textAnswer || "",
      };
    });

    const submission = await Submission.create({
      assignment: assignmentId,
      student: userId,
      course: assignment.course,
      attemptNumber: (latest?.attemptNumber || 0) + 1,
      answers: gradedAnswers,
      mcqScore,
      score: mcqScore,
      reviewStatus: hasTextQuestions ? "under-review" : "completed",
      reviewedAt: hasTextQuestions ? undefined : new Date(),
    });
    notifyAssignmentSubmitted(assignmentId, userId).catch(() => {});
    return toSubmissionJSON(
      await Submission.findById(submission._id).populate("student", "name email").lean()
    );
  }

  if (assignment.submissionType === "text" && !submissionText?.trim()) {
    throw new ApiError(400, "A text submission is required", { submissionText: "Required" });
  }
  if ((assignment.submissionType === "file" || assignment.submissionType === "file+text") && !fileUrl) {
    throw new ApiError(400, "A file submission is required", { fileUrl: "Required" });
  }

  const submission = await Submission.create({
    assignment: assignmentId,
    student: userId,
    course: assignment.course,
    attemptNumber: (latest?.attemptNumber || 0) + 1,
    submissionText: submissionText || "",
    fileName: fileName || "",
    fileUrl: fileUrl || "",
    reviewStatus: latest ? "resubmitted" : "submitted",
  });
  notifyAssignmentSubmitted(assignmentId, userId).catch(() => {});
  return toSubmissionJSON(await Submission.findById(submission._id).populate("student", "name email").lean());
};

// Notify admins + course instructor when a student submits an assignment
const notifyAssignmentSubmitted = async (assignmentId, userId) => {
  try {
    const [assignment, student] = await Promise.all([
      Assignment.findById(assignmentId).populate("course", "title courseName instructor").lean(),
      User.findById(userId).select("name email").lean(),
    ]);
    if (!assignment || !student) return;
    const courseTitle = assignment.course?.title || assignment.course?.courseName || "";
    const title = `New assignment submission: ${assignment.title}`;
    const message = `${student.name} submitted "${assignment.title}"${courseTitle ? ` for ${courseTitle}` : ""}.`;
    await Promise.all([
      notifyAdmins({
        type: "assignment",
        title,
        message,
        link: "/admin/assignments",
      }).catch(() => {}),
      // Notify the course instructor
      assignment.course?.instructor
        ? createNotification({
            userId: assignment.course.instructor,
            type: "assignment",
            title,
            message,
            link: "/instructor/assignments",
          }).catch(() => {})
        : Promise.resolve(),
    ]);
  } catch (err) {
    console.error("Assignment submission notification failed:", err.message);
  }
};

// Notify enrolled students when a new assignment is published
const notifyAssignmentPublished = async (assignmentId, title, courseId) => {
  try {
    const course = await Course.findById(courseId).select("title courseName").lean();
    if (!course) return;
    const courseTitle = course.title || course.courseName || "";
    const enrollments = await Enrollment.find({
      course: courseId,
      status: { $in: ["active", "completed"] },
    }).select("user").lean();
    if (!enrollments.length) return;
    const studentIds = enrollments.map((e) => e.user);
    await createBulkNotifications({
      userIds: studentIds,
      type: "assignment",
      title: `New assignment: ${title}`,
      message: `A new assignment "${title}" was published for "${courseTitle}". Check it out!`,
      link: "/studentdashboard/assignments",
    }).catch(() => {});
  } catch (err) {
    console.error("Assignment published notification failed:", err.message);
  }
};
