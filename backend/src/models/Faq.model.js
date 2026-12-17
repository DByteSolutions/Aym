import mongoose from "mongoose";

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    category: { type: String, default: "general", index: true },
    page: { type: String, default: "faq", index: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course", default: null },
    order: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

faqSchema.index({ page: 1, status: 1, order: 1 });

export default mongoose.model("Faq", faqSchema);
