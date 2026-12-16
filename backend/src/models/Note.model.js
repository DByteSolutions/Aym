import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    user: {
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
    lessonId: { type: String, default: "" },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    content: { type: String, default: "" },
    fileName: { type: String, default: "" },
    fileUrl: { type: String, default: "" },
    sizeMb: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Note", noteSchema);
