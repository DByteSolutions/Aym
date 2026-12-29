import mongoose from "mongoose";
import Course from "../models/Course.model.js";
import Enrollment from "../models/Enrollment.model.js";
import Meeting from "../models/Meeting.model.js";
import Assignment from "../models/Assignment.model.js";
import Submission from "../models/Submission.model.js";
import User from "../models/User.model.js";
import ApiError from "../utils/ApiError.js";
import { toCourseJSON } from "./course.service.js";
import * as meetingService from "./meeting.service.js";
import * as assignmentService from "./assignment.service.js";
import * as notificationService from "./notification.service.js";
import * as emailService from "./email.service.js";

const myCourseIds = async (userId) => {
  const courses = await Course.find({ instructor: userId }).select("_id").lean();
  return courses.map((c) => c._id);
};

export const getDashboard = async (userId) => {
  const courseIds = await myCourseIds(userId);
  const courseIdStrs = courseIds.map((id) => String(id));

  const [courses, studentCount, upcomingMeetings, assignments, submissionStats, recentSubs] =
    await Promise.all([
      Course.find({ instructor: userId }).sort({ createdAt: -1 }).limit(10).lean(),
      Enrollment.countDocuments({
        course: { $in: courseIds },
        status: { $in: ["active", "completed"] },
      }),
      Meeting.find({
        $or: [{ instructor: userId }, { course: { $in: courseIds } }],
        scheduledAt: { $gte: new Date() },
      })
        .populate("course", "title")
        .sort({ scheduledAt: 1 })
        .limit(10)
        .lean(),
      Assignment.find({ course: { $in: courseIds } }).lean(),
      Submission.aggregate([
        { $match: { course: { $in: courseIds } } },
        {
          $group: {
            _id: "$reviewStatus",
            count: { $sum: 1 },
          },
        },
      ]),
      Submission.find({ course: { $in: courseIds } })
        .populate("student", "name")
        .populate("assignment", "title")
        .populate("course", "title")
        .sort({ submittedAt: -1 })
        .limit(10)
        .lean(),
    ]);

  const statMap = Object.fromEntries(submissionStats.map((s) => [s._id, s.count]));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = today.toISOString().slice(0, 10);

  const meetingsToday = upcomingMeetings.filter((m) =>
    m.scheduledAt && m.scheduledAt.toISOString().slice(0, 10) === todayStr
  ).length;

  return {
    courses: courses.map(toCourseJSON),
    totalCourses: courses.length,
    totalStudents: studentCount,
    upcomingClasses: upcomingMeetings.length,
    classesToday: meetingsToday,
    assignmentsCreated: assignments.length,
    underReview:
      (statMap["submitted"] || 0) + (statMap["under-review"] || 0) + (statMap["resubmitted"] || 0),
    revisionRequired: statMap["revision-required"] || 0,
    submittedToday: recentSubs.filter(
      (s) => s.submittedAt && s.submittedAt.toISOString().slice(0, 10) === todayStr
    ).length,
    completedToday: recentSubs.filter(
      (s) =>
        s.reviewStatus === "completed" &&
        s.reviewedAt &&
        s.reviewedAt.toISOString().slice(0, 10) === todayStr
    ).length,
    pendingReviews: recentSubs
      .filter((s) => ["submitted", "under-review", "resubmitted"].includes(s.reviewStatus))
      .slice(0, 5)
      .map((s) => ({
        id: String(s._id),
        student: s.student?.name || "",
        studentId: String(s.student?._id || s.student || ""),
        title: s.assignment?.title || "",
        assignmentId: String(s.assignment?._id || s.assignment || ""),
        course: s.course?.title || "",
        submittedOn: s.submittedAt,
      })),
    upcomingMeetings: upcomingMeetings.map((m) => ({
      id: String(m._id),
      title: m.title,
      courseName: m.course?.title || m.courseName || "",
      scheduledAt: m.scheduledAt,
      platform: m.platform,
      joinUrl: m.joinUrl,
      durationMinutes: m.durationMinutes,
    })),
  };
};

export const listCourses = async (userId) => {
  const courses = await Course.find({ instructor: userId })
    .sort({ createdAt: -1 })
    .lean();
  return courses.map(toCourseJSON);
};

export const listStudents = async (userId) => {
  const courseIds = await myCourseIds(userId);
  const enrollments = await Enrollment.find({
    course: { $in: courseIds },
    status: { $in: ["active", "completed"] },
  })
    .populate("student", "name email phone avatar role")
    .populate("course", "title slug category")
    .sort({ enrolledAt: -1 })
    .lean();

  // Deduplicate students by student ID, keeping their most recent enrollment
  const studentMap = new Map();
  for (const e of enrollments) {
    const sid = String(e.student?._id || e.student);
    if (!studentMap.has(sid)) {
      studentMap.set(sid, {
        id: sid,
        name: e.student?.name || "",
        email: e.student?.email || "",
        phone: e.student?.phone || "",
        avatar: e.student?.avatar || "",
        role: e.student?.role || "user",
        courses: [
          {
            id: String(e.course?._id || e.course),
            title: e.course?.title || "",
            slug: e.course?.slug || "",
            category: e.course?.category || "",
            status: e.status,
            enrolledAt: e.enrolledAt,
            completedAt: e.completedAt,
          },
        ],
      });
    } else {
      const existing = studentMap.get(sid);
      existing.courses.push({
        id: String(e.course?._id || e.course),
        title: e.course?.title || "",
        slug: e.course?.slug || "",
        category: e.course?.category || "",
        status: e.status,
        enrolledAt: e.enrolledAt,
        completedAt: e.completedAt,
      });
    }
  }
  return Array.from(studentMap.values());
};

export const listMeetings = async (userId) => {
  const courseIds = (await myCourseIds(userId)).map((id) => String(id));
  return meetingService.instructorList(userId, courseIds);
};

export const listAssignments = async (userId, { courseId, status, search } = {}) => {
  const courseIds = await myCourseIds(userId);
  // courseIds as ObjectIds; if a single courseId filter is given, keep only own match
  let ids = courseIds.map((id) => String(id));
  if (courseId && mongoose.isValidObjectId(courseId)) {
    ids = ids.filter((id) => id === String(courseId));
    if (!ids.length) return [];
  }
  return assignmentService.adminList({ courseIds: ids, status, search });
};

const assertOwnsCourse = async (userId, courseId) => {
  if (!mongoose.isValidObjectId(courseId)) throw new ApiError(400, "Invalid course ID");
  const course = await Course.findById(courseId).select("instructor").lean();
  if (!course) throw new ApiError(404, "Course not found");
  if (String(course.instructor) !== String(userId)) {
    throw new ApiError(403, "This course does not belong to you");
  }
  return course;
};

const mapAssignmentInput = (body, courseId) => ({
  title: body.title,
  description: body.description,
  instructions: body.instructions,
  course: courseId || body.courseId || body.course || null,
  moduleId: body.moduleId,
  lessonId: body.lessonId,
  dueDate: body.dueDate || null,
  maxScore: body.maxScore,
  passingScore: body.passingScore,
  submissionType: body.submissionType,
  attachmentName: body.attachmentName,
  attachmentUrl: body.attachmentUrl,
  allowResubmission: body.allowResubmission,
  maxAttempts: body.maxAttempts,
  status: body.status,
  questions: body.questions,
});

export const getAssignment = async (userId, assignmentId) => {
  await assertOwnsAssignment(userId, assignmentId);
  return assignmentService.adminGet(assignmentId);
};

export const createAssignment = async (userId, courseId, data) => {
  await assertOwnsCourse(userId, courseId);
  return assignmentService.adminCreate(mapAssignmentInput(data, courseId), userId);
};

export const updateAssignment = async (userId, assignmentId, data) => {
  await assertOwnsAssignment(userId, assignmentId);
  const mapped = mapAssignmentInput(data);
  if (!data.courseId && !data.course) delete mapped.course;
  return assignmentService.adminUpdate(assignmentId, mapped);
};

export const deleteAssignment = async (userId, assignmentId) => {
  await assertOwnsAssignment(userId, assignmentId);
  return assignmentService.adminDelete(assignmentId);
};

/* ---------------- meetings ---------------- */

const assertOwnsMeeting = async (userId, meetingId) => {
  const meeting = await Meeting.findById(meetingId).select("instructor course").lean();
  if (!meeting) throw new ApiError(404, "Meeting not found");
  const courseIds = (await myCourseIds(userId)).map((id) => String(id));
  const owns =
    String(meeting.instructor) === String(userId) ||
    (meeting.course && courseIds.includes(String(meeting.course)));
  if (!owns) throw new ApiError(403, "This meeting does not belong to you");
  return meeting;
};

export const createMeeting = async (userId, data) => {
  if (data.courseId) await assertOwnsCourse(userId, data.courseId);
  // Classes scheduled by an instructor need admin approval before students see them
  return meetingService.adminCreate(data, userId, { pendingAdminApproval: true });
};

export const updateMeeting = async (userId, meetingId, data) => {
  await assertOwnsMeeting(userId, meetingId);
  if (data.courseId) await assertOwnsCourse(userId, data.courseId);
  return meetingService.adminUpdate(meetingId, data);
};

export const deleteMeeting = async (userId, meetingId) => {
  await assertOwnsMeeting(userId, meetingId);
  return meetingService.adminDelete(meetingId);
};

// Instructor accepts or declines a class assigned by the admin
export const respondToMeeting = async (userId, meetingId, response) => {
  if (!["accepted", "declined"].includes(response)) {
    throw new ApiError(400, "Invalid response");
  }
  if (!mongoose.isValidObjectId(meetingId)) throw new ApiError(400, "Invalid meeting ID");
  const meeting = await Meeting.findById(meetingId);
  if (!meeting) throw new ApiError(404, "Meeting not found");
  if (String(meeting.instructor) !== String(userId)) {
    throw new ApiError(403, "This class is not assigned to you");
  }
  if (meeting.instructorResponse !== "pending") {
    throw new ApiError(400, "You have already responded to this class");
  }
  meeting.instructorResponse = response;
  await meeting.save();

  // Class is now visible to students if the admin already approved it
  if (response === "accepted") {
    meetingService.notifyClassScheduled(meetingId).catch(() => {});

    const admins = await User.find({ role: "admin" }).select("name email").lean();
    if (admins.length) {
      const when = meeting.scheduledAt
        ? new Date(meeting.scheduledAt).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          })
        : "";
      const course = meeting.course
        ? await Course.findById(meeting.course).select("title").lean()
        : null;
      const courseTitle = course?.title || meeting.courseName || "";
      const title = `Class accepted: ${meeting.title}`;
      const message = `The instructor has accepted "${meeting.title}"${courseTitle ? ` for ${courseTitle}` : ""} scheduled on ${when}.`;
      await notificationService
        .createBulkNotifications({
          userIds: admins.map((a) => a._id),
          type: "class",
          title,
          message,
          link: "/admin/calendar",
        })
        .catch((err) => console.error("Admin acceptance notification failed:", err.message));
      await Promise.all(
        admins
          .filter((a) => a.email)
          .map((a) =>
            emailService
              .sendClassAcceptedEmail({
                to: a.email,
                name: a.name,
                title: meeting.title,
                courseTitle,
                scheduledAt: meeting.scheduledAt,
              })
              .catch((err) => console.error("Admin acceptance email failed:", err.message))
          )
      );
    }
  }

  if (response === "declined") {
    const admins = await User.find({ role: "admin" }).select("_id").lean();
    const when = meeting.scheduledAt
      ? new Date(meeting.scheduledAt).toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        })
      : "";
    await notificationService
      .createBulkNotifications({
        userIds: admins.map((a) => a._id),
        type: "class",
        title: `Class declined: ${meeting.title}`,
        message: `The assigned instructor declined "${meeting.title}" scheduled for ${when}. Please reassign it.`,
        link: "/admin/calendar",
      })
      .catch((err) => console.error("Admin decline notification failed:", err.message));
  }

  return { id: String(meeting._id), instructorResponse: response };
};

export const listSubmissions = async (userId, { reviewStatus, search } = {}) => {
  const courseIds = (await myCourseIds(userId)).map((id) => String(id));
  return assignmentService.listSubmissions({ courseIds, reviewStatus, search });
};

// Verify the assignment belongs to a course taught by this instructor
const assertOwnsAssignment = async (userId, assignmentId) => {
  const assignment = await Assignment.findById(assignmentId).select("course").lean();
  if (!assignment) throw new ApiError(404, "Assignment not found");
  const course = await Course.findById(assignment.course).select("instructor").lean();
  if (!course || String(course.instructor) !== String(userId)) {
    throw new ApiError(403, "This assignment does not belong to your courses");
  }
  return assignment;
};

export const reviewOwnSubmission = async (userId, submissionId, payload) => {
  const submission = await Submission.findById(submissionId).select("assignment").lean();
  if (!submission) throw new ApiError(404, "Submission not found");
  await assertOwnsAssignment(userId, submission.assignment);
  return assignmentService.reviewSubmission(submissionId, payload, userId);
};
