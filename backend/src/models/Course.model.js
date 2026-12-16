import mongoose from "mongoose";

const lessonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    videoUrl: { type: String, default: "" },
    resources: { type: [String], default: [] },
    type: { type: String, enum: ["video", "quiz"], default: "video" },
    quiz: { type: mongoose.Schema.Types.Mixed, default: null },
    order: { type: Number, default: 0 },
    status: { type: String, enum: ["draft", "published"], default: "published" },
    isPreview: { type: Boolean, default: false },
    duration: { type: String, default: "" },
  },
  { _id: true }
);

const moduleSchema = new mongoose.Schema(
  {
    moduleNumber: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    duration: { type: String, default: "" },
    lessons: { type: [lessonSchema], default: [] },
  },
  { _id: true }
);

const courseSchema = new mongoose.Schema(
  {
    // Core identity — `title` is stored; API maps it to `courseName` for the frontend
    title: {
      type: String,
      required: [true, "Course title is required"],
      trim: true,
      maxlength: 150,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    courseType: {
      type: String,
      enum: ["paid", "free"],
      default: "paid",
    },
    status: {
      type: String,
      enum: ["draft", "active", "inactive"],
      default: "draft",
    },
    category: { type: String, trim: true, default: "" },
    level: { type: String, default: "" },
    duration: { type: String, default: "" },
    certification: { type: String, default: "" },
    yogaStyle: { type: String, default: "" },
    language: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    heroImage: { type: String, default: "" },
    heroImageAlt: { type: String, default: "" },
    shortDescription: { type: String, default: "" },
    fullDescription: { type: String, default: "" },

    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // Pricing — INR primary, USD for international students
    price: {
      oldPrice: { type: Number, default: 0, min: 0 },
      newPrice: { type: Number, default: 0, min: 0 },
      currency: { type: String, default: "₹" },
      startingFromLabel: { type: String, default: "" },
    },
    priceUSD: { type: Number, default: 0, min: 0 },

    // Content sections (match frontend CourseBuilder types)
    hero: { type: mongoose.Schema.Types.Mixed, default: {} },
    intro: { type: mongoose.Schema.Types.Mixed, default: {} },
    aims: { type: mongoose.Schema.Types.Mixed, default: {} },
    dates: { type: mongoose.Schema.Types.Mixed, default: {} },
    ashtangaHatha: { type: mongoose.Schema.Types.Mixed, default: {} },
    programs: { type: mongoose.Schema.Types.Mixed, default: {} },
    faq: { type: [mongoose.Schema.Types.Mixed], default: [] },
    seo: { type: mongoose.Schema.Types.Mixed, default: {} },

    modules: { type: [moduleSchema], default: [] },

    // Stats (kept in sync by enrollment/progress services later)
    studentsEnrolled: { type: Number, default: 0 },
    completionRate: { type: Number, default: 0 },
  },
  { timestamps: true }
);

courseSchema.pre("save", function () {
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
});

const Course = mongoose.model("Course", courseSchema);

export default Course;
