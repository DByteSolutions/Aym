import mongoose from "mongoose";

const meetingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "" },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", index: true },
    courseName: { type: String, default: "", trim: true, maxlength: 200 },
    level: { type: String, enum: ["beginner", "intermediate", "advanced"], default: "beginner" },
    platform: {
      type: String,
      enum: ["zoom", "google-meet", "other"],
      default: "zoom",
    },
    joinUrl: { type: String, required: true },
    meetingId: { type: String, default: "" },
    passcode: { type: String, default: "" },
    scheduledAt: { type: Date, required: true, index: true },
    durationMinutes: { type: Number, default: 60, min: 1 },
    instructor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    instructorResponse: {
      type: String,
      enum: ["pending", "accepted", "declined"],
      default: "accepted",
    },
    adminApproval: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "approved",
    },
    status: {
      type: String,
      enum: ["upcoming", "live", "ended"],
      default: "upcoming",
    },
    reminder24hSent: { type: Boolean, default: false },
    reminder1hSent: { type: Boolean, default: false },
    reminder5mSent: { type: Boolean, default: false },
    startedNotified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Meeting", meetingSchema);
