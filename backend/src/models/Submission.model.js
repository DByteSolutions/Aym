import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assignment",
      required: true,
      index: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },
    attemptNumber: { type: Number, default: 1, min: 1 },
    answers: {
      type: [
        {
          _id: false,
          questionId: { type: String, required: true },
          mcqAnswer: { type: Number },
          textAnswer: { type: String, default: "" },
        },
      ],
      default: [],
    },
    mcqScore: { type: Number },
    submissionText: { type: String, default: "" },
    fileName: { type: String, default: "" },
    fileUrl: { type: String, default: "" },
    submittedAt: { type: Date, default: Date.now },
    score: { type: Number },
    grade: { type: String, default: "" },
    instructorFeedback: { type: String, default: "" },
    revisionReason: { type: String, default: "" },
    reviewStatus: {
      type: String,
      enum: [
        "submitted",
        "under-review",
        "approved",
        "revision-required",
        "resubmitted",
        "completed",
      ],
      default: "submitted",
      index: true,
    },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

submissionSchema.index({ assignment: 1, student: 1 });

export default mongoose.model("Submission", submissionSchema);
