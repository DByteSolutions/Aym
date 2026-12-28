import mongoose from "mongoose";
import Meeting from "../models/Meeting.model.js";
import Enrollment from "../models/Enrollment.model.js";
import Course from "../models/Course.model.js";
import User from "../models/User.model.js";
import ApiError from "../utils/ApiError.js";
import * as notificationService from "./notification.service.js";
import * as emailService from "./email.service.js";

const toJSON = (doc) => {
  const o = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: String(o._id),
    title: o.title,
    description: o.description || "",
    courseId: o.course ? String(o.course._id || o.course) : "",
    courseTitle: o.course?.title || o.courseName || "",
    courseName: o.courseName || "",
    level: o.level || "beginner",
    platform: o.platform,
    joinUrl: o.joinUrl,
    meetingId: o.meetingId || "",
    passcode: o.passcode || "",
    scheduledAt: o.scheduledAt,
    scheduledDate: o.scheduledAt ? new Date(o.scheduledAt).toISOString().slice(0, 10) : "",
    scheduledTime: o.scheduledAt
      ? new Date(o.scheduledAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
      : "",
    startDateTime: o.scheduledAt,
    durationMinutes: o.durationMinutes,
    instructor: o.instructor ? String(o.instructor._id || o.instructor) : "",
    instructorName: o.instructor?.name || "",
    instructorResponse: o.instructorResponse || "accepted",
    adminApproval: o.adminApproval || "approved",
    status: o.status,
    createdAt: o.createdAt,
  };
};

/* ---------------- admin ---------------- */

export const adminList = async ({ courseId, status, search } = {}) => {
  const query = {};
  if (mongoose.isValidObjectId(courseId)) query.course = courseId;
  if (["upcoming", "live", "ended"].includes(status)) query.status = status;
  if (search) query.title = { $regex: search, $options: "i" };
  const meetings = await Meeting.find(query)
    .populate("course", "title")
    .populate("instructor", "name")
    .sort({ scheduledAt: 1 })
    .limit(500)
    .lean();
  return meetings.map(toJSON);
};

const cleanData = (data) => {
  const out = { ...data };
  if (out.courseId !== undefined) {
    out.course = mongoose.isValidObjectId(out.courseId) ? out.courseId : null;
    delete out.courseId;
  }
  if (out.scheduledAt) out.scheduledAt = new Date(out.scheduledAt);
  if (out.instructor !== undefined) {
    out.instructor = mongoose.isValidObjectId(out.instructor) ? out.instructor : null;
  }
  return out;
};

const notifyInstructorAssignment = async (meeting) => {
  const instructor = meeting.instructor;
  if (!instructor || typeof instructor !== "object") return;
  const when = meeting.scheduledAt
    ? new Date(meeting.scheduledAt).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "";
  const courseTitle = meeting.course?.title || meeting.courseName || "";
  const title = `New class assigned: ${meeting.title}`;
  const message = `You have been assigned to teach "${meeting.title}"${courseTitle ? ` for ${courseTitle}` : ""} on ${when}. Please accept or decline it from your dashboard.`;
  await notificationService
    .createNotification({
      userId: instructor._id,
      type: "class",
      title,
      message,
      link: "/instructor/calendar",
    })
    .catch((err) => console.error("Instructor notification failed:", err.message));
  if (instructor.email) {
    await emailService
      .sendMail({
        to: instructor.email,
        subject: title,
        text: message,
        html: `<p>${message}</p>`,
      })
      .catch((err) => console.error("Instructor assignment email failed:", err.message));
  }
};

const notifyAdminsPendingApproval = async (meeting) => {
  const admins = await User.find({ role: "admin" }).select("name email").lean();
  if (!admins.length) return;
  const when = meeting.scheduledAt
    ? new Date(meeting.scheduledAt).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "";
  const instructorName =
    typeof meeting.instructor === "object" ? meeting.instructor?.name || "An instructor" : "An instructor";
  const courseTitle = meeting.course?.title || meeting.courseName || "";
  const title = `Class pending approval: ${meeting.title}`;
  const message = `${instructorName} scheduled "${meeting.title}"${courseTitle ? ` for ${courseTitle}` : ""} on ${when}. Please approve or reject it.`;
  await notificationService
    .createBulkNotifications({
      userIds: admins.map((a) => a._id),
      type: "class",
      title,
      message,
      link: "/admin/calendar",
    })
    .catch((err) => console.error("Admin approval notification failed:", err.message));
  await Promise.all(
    admins
      .filter((a) => a.email)
      .map((a) =>
        emailService
          .sendMail({ to: a.email, subject: title, text: message, html: `<p>${message}</p>` })
          .catch((err) => console.error("Admin approval email failed:", err.message))
      )
  );
};

// Emails + in-app notifications to students once a class becomes visible to
// them (admin approved AND instructor accepted). Re-run when the schedule
// changes so students get the updated time.
export const notifyClassScheduled = async (meetingId) => {
  if (!mongoose.isValidObjectId(meetingId)) return;
  const meeting = await Meeting.findById(meetingId)
    .populate("course", "title courseName courseType")
    .populate("instructor", "name")
    .lean();
  if (!meeting) return;
  if (meeting.adminApproval !== "approved") return;
  if (["pending", "declined"].includes(meeting.instructorResponse)) return;

  const students = await notificationService.getMeetingStudentRecipients(meeting);
  if (!students.length) return;

  const when = meeting.scheduledAt
    ? new Date(meeting.scheduledAt).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "";
  const courseTitle = meeting.course?.title || meeting.course?.courseName || meeting.courseName || "";
  const title = `New live class: ${meeting.title}`;
  const message = `"${meeting.title}"${courseTitle ? ` for ${courseTitle}` : ""} is scheduled on ${when}.`;

  await notificationService
    .createBulkNotifications({
      userIds: students.map((s) => s._id),
      type: "class",
      title,
      message,
      link: meeting.joinUrl,
    })
    .catch((err) => console.error("Student class notification failed:", err.message));

  await Promise.all(
    students
      .filter((s) => s.email)
      .map((s) =>
        emailService
          .sendClassScheduledEmail({
            to: s.email,
            name: s.name,
            title: meeting.title,
            courseTitle,
            scheduledAt: meeting.scheduledAt,
            joinUrl: meeting.joinUrl,
            instructorName: meeting.instructor?.name || "",
          })
          .catch((err) => console.error("Student class email failed:", err.message))
      )
  );
};

export const adminCreate = async (data, userId, { requiresAcceptance = false, pendingAdminApproval = false } = {}) => {
  const assignedId = mongoose.isValidObjectId(data.instructor) ? data.instructor : null;
  if (assignedId) {
    const assignee = await User.findById(assignedId).select("role").lean();
    if (!assignee || assignee.role !== "instructor") {
      throw new ApiError(400, "Selected user is not an instructor");
    }
  }
  const instructor = assignedId || userId;
  const instructorResponse = assignedId && requiresAcceptance ? "pending" : "accepted";
  const adminApproval = pendingAdminApproval ? "pending" : "approved";
  const meeting = await Meeting.create({
    ...cleanData(data),
    instructor,
    instructorResponse,
    adminApproval,
  });
  const populated = await Meeting.findById(meeting._id)
    .populate("course", "title")
    .populate("instructor", "name email")
    .lean();
  if (instructorResponse === "pending") {
    notifyInstructorAssignment(populated).catch(() => {});
  }
  if (adminApproval === "pending") {
    notifyAdminsPendingApproval(populated).catch(() => {});
  }
  if (adminApproval === "approved" && instructorResponse === "accepted") {
    notifyClassScheduled(meeting._id).catch(() => {});
  }
  return toJSON(populated);
};

// Admin approves or rejects a class scheduled by an instructor
export const adminReview = async (id, decision) => {
  if (!["approved", "rejected"].includes(decision)) {
    throw new ApiError(400, "Invalid decision");
  }
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid meeting ID");
  const meeting = await Meeting.findById(id);
  if (!meeting) throw new ApiError(404, "Meeting not found");
  if (meeting.adminApproval !== "pending") {
    throw new ApiError(400, "This class has already been reviewed");
  }
  meeting.adminApproval = decision;
  await meeting.save();

  if (decision === "approved") {
    notifyClassScheduled(id).catch(() => {});
  }

  if (meeting.instructor && ["approved", "rejected"].includes(decision)) {
    const instructor = await User.findById(meeting.instructor).select("name email").lean();
    if (instructor) {
      const when = meeting.scheduledAt
        ? new Date(meeting.scheduledAt).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          })
        : "";
      const courseTitle = meeting.course?.title || meeting.courseName || "";
      const title =
        decision === "approved"
          ? `Class approved: ${meeting.title}`
          : `Class not approved: ${meeting.title}`;
      const message =
        decision === "approved"
          ? `Your scheduled class "${meeting.title}" on ${when} was approved by the admin.`
          : `Your scheduled class "${meeting.title}" on ${when} was not approved by the admin.`;
      await notificationService
        .createNotification({
          userId: instructor._id,
          type: "class",
          title,
          message,
          link: "/instructor/calendar",
        })
        .catch((err) => console.error("Instructor review notification failed:", err.message));
      const emailPayload = {
        to: instructor.email,
        name: instructor.name,
        title: meeting.title,
        courseTitle,
        scheduledAt: meeting.scheduledAt,
        joinUrl: meeting.joinUrl,
      };
      await (decision === "approved"
        ? emailService.sendClassApprovedEmail(emailPayload)
        : emailService.sendClassRejectedEmail(emailPayload)
      ).catch((err) => console.error("Instructor review email failed:", err.message));
    }
  }

  return toJSON(
    await Meeting.findById(id)
      .populate("course", "title")
      .populate("instructor", "name email")
      .lean()
  );
};

export const adminUpdate = async (id, data) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid meeting ID");
  const meeting = await Meeting.findById(id);
  if (!meeting) throw new ApiError(404, "Meeting not found");
  const clean = cleanData(data);
  delete clean.courseId;
  if (clean.instructor === undefined) delete clean.instructor;
  const previousInstructor = String(meeting.instructor || "");
  const previousScheduledAt = meeting.scheduledAt ? new Date(meeting.scheduledAt).getTime() : null;
  const instructorChanging =
    clean.instructor !== undefined && String(clean.instructor || "") !== previousInstructor;
  if (instructorChanging) {
    // Reassignment requires the new instructor to accept again
    meeting.instructorResponse = mongoose.isValidObjectId(clean.instructor)
      ? "pending"
      : "accepted";
  }
  Object.assign(meeting, clean);
  await meeting.save();
  const populated = await Meeting.findById(id)
    .populate("course", "title")
    .populate("instructor", "name email")
    .lean();
  if (instructorChanging && populated.instructorResponse === "pending") {
    notifyInstructorAssignment(populated).catch(() => {});
  }
  const newScheduledAt = populated.scheduledAt ? new Date(populated.scheduledAt).getTime() : null;
  if (newScheduledAt !== previousScheduledAt) {
    notifyClassScheduled(id).catch(() => {});
  }
  return toJSON(populated);
};

export const adminDelete = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid meeting ID");
  const meeting = await Meeting.findById(id);
  if (!meeting) throw new ApiError(404, "Meeting not found");
  await meeting.deleteOne();
};

/* ---------------- student ---------------- */

// Meetings for courses the student is enrolled in (plus unassigned/global ones)
export const myMeetings = async (userId, { scope = "upcoming" } = {}) => {
  const enrollments = await Enrollment.find({
    user: userId,
    status: { $in: ["active", "completed"] },
  }).select("course");
  const courseIds = enrollments.map((e) => e.course);

  // Free-course sessions are open to every student, enrolled or not
  const freeCourseIds = (
    await Course.find({ courseType: "free" }).select("_id").lean()
  ).map((c) => c._id);
  const visibleCourseIds = [...courseIds, ...freeCourseIds];

  const query = {
    $or: [
      { course: { $in: visibleCourseIds } },
      { course: null },
      { course: { $exists: false } },
    ],
    // Hide classes the assigned instructor hasn't accepted (or declined),
    // and classes the admin hasn't approved yet (or rejected)
    instructorResponse: { $nin: ["pending", "declined"] },
    adminApproval: { $nin: ["pending", "rejected"] },
  };
  if (scope === "upcoming") query.scheduledAt = { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) };
  if (scope === "past") query.scheduledAt = { $lt: new Date() };

  const meetings = await Meeting.find(query)
    .populate("course", "title")
    .populate("instructor", "name")
    .sort({ scheduledAt: 1 })
    .limit(200)
    .lean();
  return meetings.map(toJSON);
};

export const courseMeetings = async (userId, courseIdOrSlug) => {
  const course = await Course.findOne(
    mongoose.isValidObjectId(courseIdOrSlug)
      ? { $or: [{ _id: courseIdOrSlug }, { slug: courseIdOrSlug }] }
      : { slug: courseIdOrSlug }
  ).select("_id courseType");
  if (!course) throw new ApiError(404, "Course not found");

  // Free courses are open — no enrollment required
  if (course.courseType !== "free") {
    const enrolled = await Enrollment.exists({
      user: userId,
      course: course._id,
      status: { $in: ["active", "completed"] },
    });
    if (!enrolled) throw new ApiError(403, "Enroll in this course to see its meetings");
  }

  const meetings = await Meeting.find({
    course: course._id,
    instructorResponse: { $nin: ["pending", "declined"] },
    adminApproval: { $nin: ["pending", "rejected"] },
  })
    .populate("instructor", "name")
    .sort({ scheduledAt: 1 })
    .lean();
  return meetings.map(toJSON);
};

/* ---------------- instructor ---------------- */

export const instructorList = async (userId, courseIds = []) => {
  const or = [{ instructor: userId }];
  const valid = courseIds.filter((i) => mongoose.isValidObjectId(i));
  if (valid.length) or.push({ course: { $in: valid.map((i) => new mongoose.Types.ObjectId(i)) } });
  const meetings = await Meeting.find({ $or: or })
    .populate("course", "title")
    .populate("instructor", "name")
    .sort({ scheduledAt: 1 })
    .limit(300)
    .lean();
  return meetings.map(toJSON);
};
