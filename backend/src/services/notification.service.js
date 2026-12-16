import mongoose from "mongoose";
import Meeting from "../models/Meeting.model.js";
import Enrollment from "../models/Enrollment.model.js";
import User from "../models/User.model.js";
import Course from "../models/Course.model.js";
import * as emailService from "./email.service.js";

// Sends 24h and 1h reminders for upcoming meetings to enrolled students.
// Runs on an interval from server.js; safe to run repeatedly.
export const sendDueReminders = async () => {
  const now = Date.now();
  const windows = [
    { flag: "reminder24hSent", minMs: 23 * 60 * 60 * 1000, maxMs: 25 * 60 * 60 * 1000 },
    { flag: "reminder1hSent", minMs: 55 * 60 * 1000, maxMs: 65 * 60 * 1000 },
  ];

  for (const { flag, minMs, maxMs } of windows) {
    const meetings = await Meeting.find({
      scheduledAt: { $gte: new Date(now + minMs), $lte: new Date(now + maxMs) },
      status: "upcoming",
      [flag]: false,
    })
      .populate("course", "title courseName")
      .limit(100)
      .lean();

    for (const meeting of meetings) {
      try {
        // Recipients: students enrolled in the meeting's course
        // (meetings without a course go to nobody for now)
        if (!meeting.course) continue;
        const enrollments = await Enrollment.find({
          course: meeting.course._id || meeting.course,
          status: { $in: ["active", "completed"] },
        }).select("user").lean();
        const users = await User.find({
          _id: { $in: enrollments.map((e) => e.user) },
        }).select("name email").lean();

        await Promise.all(
          users.filter((u) => u.email).map((u) =>
            emailService
              .sendMeetingReminderEmail({
                to: u.email,
                name: u.name,
                title: meeting.title,
                courseTitle: meeting.course?.title || meeting.course?.courseName || "",
                scheduledAt: meeting.scheduledAt,
                joinUrl: meeting.joinUrl,
              })
              .catch(() => {})
          )
        );

        await Meeting.updateOne({ _id: meeting._id }, { $set: { [flag]: true } });
      } catch (err) {
        console.error(`Reminder failed for meeting ${meeting._id}:`, err.message);
      }
    }
  }
};
