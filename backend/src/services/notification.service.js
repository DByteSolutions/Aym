import Notification from "../models/Notification.model.js";
import User from "../models/User.model.js";
import Meeting from "../models/Meeting.model.js";
import Enrollment from "../models/Enrollment.model.js";
import Course from "../models/Course.model.js";
import * as emailService from "./email.service.js";

/**
 * Create a notification for a user
 */
export const createNotification = async ({
  userId,
  type,
  title,
  message,
  link,
  expiresAt,
  metadata,
}) => {
  try {
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      message,
      link,
      expiresAt,
      metadata,
    });
    return notification;
  } catch (error) {
    console.error("Failed to create notification:", error);
    throw error;
  }
};

/**
 * Create notifications for multiple users (bulk)
 */
export const createBulkNotifications = async ({
  userIds,
  type,
  title,
  message,
  link,
  expiresAt,
  metadata,
}) => {
  try {
    const notifications = userIds.map((userId) => ({
      user: userId,
      type,
      title,
      message,
      link,
      expiresAt,
      metadata,
    }));
    const result = await Notification.insertMany(notifications);
    return result;
  } catch (error) {
    console.error("Failed to create bulk notifications:", error);
    throw error;
  }
};

/**
 * Get notifications for a user with pagination
 */
export const getUserNotifications = async ({
  userId,
  page = 1,
  limit = 20,
  unreadOnly = false,
}) => {
  try {
    const skip = (page - 1) * limit;
    const query = { user: userId };
    if (unreadOnly) {
      query.read = false;
    }

    const [notifications, total] = await Promise.all([
      Notification.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Notification.countDocuments(query),
    ]);

    return {
      notifications,
      total,
      page,
      limit,
      unreadCount: await Notification.countDocuments({ user: userId, read: false }),
    };
  } catch (error) {
    console.error("Failed to get user notifications:", error);
    throw error;
  }
};

/**
 * Mark a notification as read
 */
export const markAsRead = async (notificationId, userId) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, user: userId },
      { read: true },
      { new: true }
    );
    if (!notification) {
      throw new Error("Notification not found");
    }
    return notification;
  } catch (error) {
    console.error("Failed to mark notification as read:", error);
    throw error;
  }
};

/**
 * Mark all notifications as read for a user
 */
export const markAllAsRead = async (userId) => {
  try {
    const result = await Notification.updateMany(
      { user: userId, read: false },
      { read: true }
    );
    return { modifiedCount: result.modifiedCount };
  } catch (error) {
    console.error("Failed to mark all notifications as read:", error);
    throw error;
  }
};

/**
 * Delete a notification
 */
export const deleteNotification = async (notificationId, userId) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: notificationId,
      user: userId,
    });
    if (!notification) {
      throw new Error("Notification not found");
    }
    return notification;
  } catch (error) {
    console.error("Failed to delete notification:", error);
    throw error;
  }
};

/**
 * Clear all read notifications for a user
 */
export const clearReadNotifications = async (userId) => {
  try {
    const result = await Notification.deleteMany({
      user: userId,
      read: true,
    });
    return { deletedCount: result.deletedCount };
  } catch (error) {
    console.error("Failed to clear read notifications:", error);
    throw error;
  }
};

/**
 * Helper: Create notification from enrollment
 */
export const notifyEnrollment = async (userId, courseTitle, courseId) => {
  return createNotification({
    userId,
    type: "course",
    title: "Course Enrolled",
    message: `You are now enrolled in "${courseTitle}". Start learning today!`,
    link: `/studentdashboard/courses/${courseId}`,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
  });
};

/**
 * Helper: Create notification from payment
 */
export const notifyPayment = async (userId, courseTitle, amount, currency) => {
  return createNotification({
    userId,
    type: "payment",
    title: "Payment Received",
    message: `Payment of ${currency} ${amount} received for "${courseTitle}". Your enrollment is now active.`,
    link: `/studentdashboard/courses`,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });
};

/**
 * Helper: Create notification from assignment feedback
 */
export const notifyAssignmentFeedback = async (userId, assignmentTitle, courseTitle, score, feedback) => {
  const message = score != null
    ? `Your assignment "${assignmentTitle}" in "${courseTitle}" was graded. Score: ${score}.`
    : `Your assignment "${assignmentTitle}" in "${courseTitle}" has been reviewed.`;
  return createNotification({
    userId,
    type: "assignment",
    title: "Assignment Graded",
    message: feedback ? `${message} Feedback: ${feedback}` : message,
    link: `/studentdashboard/assignments`,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });
};

/**
 * Helper: Create notification from certificate
 */
export const notifyCertificate = async (userId, courseTitle, certificateNumber) => {
  return createNotification({
    userId,
    type: "certificate",
    title: "Certificate Issued",
    message: `Your certificate for "${courseTitle}" is ready to download. Certificate number: ${certificateNumber}`,
    link: `/studentdashboard/certificates`,
    expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
  });
};

/**
 * Helper: Create notification from meeting reminder
 */
export const notifyMeetingReminder = async (userId, meetingTitle, courseTitle, scheduledAt, joinUrl) => {
  const when = new Date(scheduledAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  return createNotification({
    userId,
    type: "class",
    title: "Class Reminder",
    message: `"${meetingTitle}" for "${courseTitle}" starts at ${when}.`,
    link: joinUrl,
    expiresAt: new Date(scheduledAt.getTime() + 2 * 60 * 60 * 1000), // 2 hours after class
  });
};

/**
 * Helper: Create announcement notification for all students
 */
export const notifyAnnouncement = async (userIds, title, message, link) => {
  return createBulkNotifications({
    userIds,
    type: "announcement",
    title,
    message,
    link,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
  });
};

/**
 * Helper: Notify all admins about an event
 */
export const notifyAdmins = async ({ type, title, message, link, expiresAt }) => {
  try {
    const admins = await User.find({ role: "admin" }).select("_id").lean();
    if (!admins.length) return;
    return createBulkNotifications({
      userIds: admins.map((a) => a._id),
      type,
      title,
      message,
      link,
      expiresAt,
    });
  } catch (error) {
    console.error("Failed to notify admins:", error);
    throw error;
  }
};

/**
 * Helper: Notify all instructors about an event
 */
export const notifyAllInstructors = async ({ type, title, message, link, expiresAt }) => {
  try {
    const instructors = await User.find({ role: "instructor" }).select("_id").lean();
    if (!instructors.length) return;
    return createBulkNotifications({
      userIds: instructors.map((i) => i._id),
      type,
      title,
      message,
      link,
      expiresAt,
    });
  } catch (error) {
    console.error("Failed to notify instructors:", error);
    throw error;
  }
};

/**
 * Helper: Notify all students about an event
 */
export const notifyAllStudents = async ({ type, title, message, link, expiresAt }) => {
  try {
    const students = await User.find({ role: "user" }).select("_id").lean();
    if (!students.length) return;
    return createBulkNotifications({
      userIds: students.map((s) => s._id),
      type,
      title,
      message,
      link,
      expiresAt,
    });
  } catch (error) {
    console.error("Failed to notify students:", error);
    throw error;
  }
};

// Students who can see a meeting: enrolled students for paid courses,
// every student for free courses and course-less (global) meetings —
// matching the visibility rules in meeting.service.myMeetings.
export const getMeetingStudentRecipients = async (meeting) => {
  const course = meeting.course;
  const courseId = course?._id || course || null;
  if (!courseId || course?.courseType === "free") {
    return User.find({ role: "user" }).select("name email").lean();
  }
  const enrollments = await Enrollment.find({
    course: courseId,
    status: { $in: ["active", "completed"] },
  }).select("user").lean();
  if (!enrollments.length) return [];
  return User.find({
    _id: { $in: enrollments.map((e) => e.user) },
  }).select("name email").lean();
};

const courseTitleOf = (meeting) =>
  meeting.course?.title || meeting.course?.courseName || meeting.courseName || "";

const formatWhen = (date) =>
  new Date(date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

// Sends 24h / 1h / 5m reminders for upcoming meetings, "class started"
// alerts once scheduledAt passes, and marks meetings ended after their
// duration. Runs on an interval from server.js; safe to run repeatedly.
export const sendDueReminders = async () => {
  const now = Date.now();
  const windows = [
    { flag: "reminder24hSent", minMs: 23 * 60 * 60 * 1000, maxMs: 25 * 60 * 60 * 1000 },
    { flag: "reminder1hSent", minMs: 55 * 60 * 1000, maxMs: 65 * 60 * 1000 },
    { flag: "reminder5mSent", minMs: 3 * 60 * 1000, maxMs: 9 * 60 * 1000, soon: true },
  ];

  for (const { flag, minMs, maxMs, soon } of windows) {
    const meetings = await Meeting.find({
      scheduledAt: { $gte: new Date(now + minMs), $lte: new Date(now + maxMs) },
      status: "upcoming",
      instructorResponse: { $nin: ["pending", "declined"] },
      adminApproval: { $nin: ["pending", "rejected"] },
      [flag]: false,
    })
      .populate("course", "title courseName courseType")
      .limit(100)
      .lean();

    for (const meeting of meetings) {
      try {
        const users = await getMeetingStudentRecipients(meeting);
        const courseTitle = courseTitleOf(meeting);

        await Promise.all(
          users.filter((u) => u.email).map((u) =>
            Promise.all([
              (soon
                ? emailService.sendClassStartingEmail
                : emailService.sendMeetingReminderEmail)({
                  to: u.email,
                  name: u.name,
                  title: meeting.title,
                  courseTitle,
                  scheduledAt: meeting.scheduledAt,
                  joinUrl: meeting.joinUrl,
                })
                .catch(() => {}),
              notifyMeetingReminder(
                u._id,
                meeting.title,
                courseTitle,
                meeting.scheduledAt,
                meeting.joinUrl
              ).catch(() => {}),
            ])
          )
        );

        await Meeting.updateOne({ _id: meeting._id }, { $set: { [flag]: true } });
      } catch (err) {
        console.error(`Reminder failed for meeting ${meeting._id}:`, err.message);
      }
    }
  }

  await sendStartedNotifications(now);
  await markEndedMeetings(now);
};

// "Class started" alerts — fires once per meeting when scheduledAt passes.
// The 2h look-back covers brief downtime without re-notifying old classes.
const sendStartedNotifications = async (now) => {
  const meetings = await Meeting.find({
    scheduledAt: { $lte: new Date(now), $gte: new Date(now - 2 * 60 * 60 * 1000) },
    startedNotified: false,
    instructorResponse: { $nin: ["pending", "declined"] },
    adminApproval: { $nin: ["pending", "rejected"] },
  })
    .populate("course", "title courseName courseType")
    .populate("instructor", "name email")
    .limit(100)
    .lean();

  for (const meeting of meetings) {
    try {
      const courseTitle = courseTitleOf(meeting);
      const title = `Class started: ${meeting.title}`;
      const message = `"${meeting.title}"${courseTitle ? ` for ${courseTitle}` : ""} has started — join now.`;

      const students = await getMeetingStudentRecipients(meeting);
      const admins = await User.find({ role: "admin" }).select("name email").lean();
      const instructor = meeting.instructor || null;

      const notifications = [
        students.length
          ? createBulkNotifications({
              userIds: students.map((s) => s._id),
              type: "class",
              title,
              message,
              link: meeting.joinUrl,
            }).catch(() => {})
          : null,
        instructor
          ? createNotification({
              userId: instructor._id,
              type: "class",
              title,
              message,
              link: "/instructor/calendar",
            }).catch(() => {})
          : null,
        admins.length
          ? createBulkNotifications({
              userIds: admins.map((a) => a._id),
              type: "class",
              title,
              message,
              link: "/admin/calendar",
            }).catch(() => {})
          : null,
      ];
      await Promise.all(notifications);

      const recipients = [
        ...students,
        ...(instructor?.email ? [instructor] : []),
        ...admins,
      ];
      await Promise.all(
        recipients
          .filter((u) => u.email)
          .map((u) =>
            emailService
              .sendClassStartedEmail({
                to: u.email,
                name: u.name,
                title: meeting.title,
                courseTitle,
                joinUrl: meeting.joinUrl,
              })
              .catch(() => {})
          )
      );

      await Meeting.updateOne(
        { _id: meeting._id },
        { $set: { startedNotified: true, status: "live" } }
      );
    } catch (err) {
      console.error(`Class-started notification failed for meeting ${meeting._id}:`, err.message);
    }
  }
};

// Flip meetings to "ended" once scheduledAt + durationMinutes has passed.
const markEndedMeetings = async (now) => {
  const stale = await Meeting.find({
    status: { $in: ["upcoming", "live"] },
    scheduledAt: { $lt: new Date(now - 30 * 60 * 1000) },
  })
    .select("scheduledAt durationMinutes")
    .lean();

  const endIds = stale
    .filter(
      (m) => now > new Date(m.scheduledAt).getTime() + (m.durationMinutes || 60) * 60000
    )
    .map((m) => m._id);

  if (endIds.length) {
    await Meeting.updateMany({ _id: { $in: endIds } }, { $set: { status: "ended" } });
  }
};
