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
      enum: ["draft", "active", "inactive", "archived"],
      default: "draft",
    },
    category: { type: String, trim: true, default: "" },
    level: { type: String, default: "" },
    duration: { type: String, default: "" },
    totalHours: { type: String, default: "" },
    deliveryMode: {
      type: String,
      enum: ["residential", "live-online", "recorded", "hybrid"],
      default: "residential",
    },
    location: { type: String, default: "Rishikesh, India" },
    certification: { type: String, default: "" },
    eligibility: { type: String, default: "" },
    yogaStyle: { type: String, default: "" },
    language: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    heroImage: { type: String, default: "" },
    heroImageAlt: { type: String, default: "" },
    galleryImages: { type: [String], default: [] },
    shortDescription: { type: String, default: "" },
    fullDescription: { type: String, default: "" },

    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    // Pricing — INR primary, USD for international students (stored independently)
    price: {
      oldPrice: { type: Number, default: 0, min: 0 },
      newPrice: { type: Number, default: 0, min: 0 },
      currency: { type: String, default: "₹" },
      startingFromLabel: { type: String, default: "" },
    },
    priceUSD: { type: Number, default: 0, min: 0 },
    pricing: {
      pricingStatus: {
        type: String,
        enum: ["verified", "needs-confirmation", "enquire"],
        default: "verified",
      },
      inr: {
        amount: { type: Number, default: 0, min: 0 },
        originalAmount: { type: Number, default: 0, min: 0 },
        minAmount: { type: Number, default: 0, min: 0 },
        maxAmount: { type: Number, default: 0, min: 0 },
        isRange: { type: Boolean, default: false },
        unit: { type: String, default: "total" },
        label: { type: String, default: "" },
      },
      usd: {
        amount: { type: Number, default: 0, min: 0 },
        originalAmount: { type: Number, default: 0, min: 0 },
        minAmount: { type: Number, default: 0, min: 0 },
        maxAmount: { type: Number, default: 0, min: 0 },
        isRange: { type: Boolean, default: false },
        unit: { type: String, default: "total" },
        label: { type: String, default: "" },
      },
      accommodations: {
        type: [
          new mongoose.Schema(
            {
              id: { type: String, required: true },
              type: {
                type: String,
                enum: ["dormitory", "shared", "private", "luxury", "course-only"],
                default: "shared",
              },
              label: { type: String, required: true },
              priceINR: { type: Number, default: null },
              priceUSD: { type: Number, default: null },
              description: { type: String, default: "" },
              available: { type: Boolean, default: true },
            },
            { _id: false }
          ),
        ],
        default: [],
      },
      conflictingNotes: { type: String, default: "" },
    },
    batches: {
      type: [
        new mongoose.Schema(
          {
            id: { type: String, required: true },
            label: { type: String, required: true },
            startDate: { type: String, default: "" },
            endDate: { type: String, default: "" },
            language: { type: String, default: "English" },
            totalSeats: { type: Number, default: 20, min: 0 },
            seatsLeft: { type: Number, default: 20, min: 0 },
            status: {
              type: String,
              enum: ["available", "limited", "full"],
              default: "available",
            },
            priceINR: { type: Number, default: null },
            priceUSD: { type: Number, default: null },
            note: { type: String, default: "" },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    enrollmentCapacity: { type: Number, default: 20, min: 0 },
    bookingAvailable: { type: Boolean, default: true },
    paymentPolicy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PaymentPolicy",
      default: null,
    },
    sourceUrl: { type: String, default: "" },
    lastVerifiedAt: { type: Date, default: null },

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
