import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "" },
    instructions: { type: String, default: "" },
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    moduleId: { type: String, default: "" },
    lessonId: { type: String, default: "" },
    dueDate: { type: Date },
    maxScore: { type: Number, default: 100, min: 0 },
    passingScore: { type: Number, default: 0, min: 0 },
    submissionType: {
      type: String,
      enum: ["file", "text", "file+text"],
      default: "file+text",
    },
    attachmentName: { type: String, default: "" },
    attachmentUrl: { type: String, default: "" },
    allowResubmission: { type: Boolean, default: true },
    maxAttempts: { type: Number, default: 3, min: 1 },
    status: {
      type: String,
      enum: ["draft", "published", "closed"],
      default: "draft",
      index: true,
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    // Optional quiz-style questions (MCQ auto-graded + written answers)
    questions: {
      type: [
        {
          _id: false,
          id: { type: String, required: true },
          type: { type: String, enum: ["mcq", "text"], required: true },
          question: { type: String, required: true },
          points: { type: Number, default: 0, min: 0 },
          options: { type: [String], default: undefined },
          correctAnswer: { type: Number },
          explanation: { type: String, default: "" },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.model("Assignment", assignmentSchema);
