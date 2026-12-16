import mongoose from "mongoose";

const recordedModuleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    videoUrl: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    duration: { type: String, default: "" },
    classDate: { type: String, default: "" },
    uploadedAt: { type: Date, default: Date.now },
    instructor: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { _id: true }
);

const recordedClassSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    slug: { type: String, unique: true, lowercase: true, trim: true, index: true },
    subtitle: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    totalHours: { type: String, default: "" },
    description: { type: String, default: "" },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true,
    },
    modules: { type: [recordedModuleSchema], default: [] },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

recordedClassSchema.pre("save", function () {
  if (!this.slug && this.title) {
    this.slug = this.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
});

export default mongoose.model("RecordedClass", recordedClassSchema);
