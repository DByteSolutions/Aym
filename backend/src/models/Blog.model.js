import mongoose from "mongoose";

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, unique: true, lowercase: true, trim: true, index: true },
    excerpt: { type: String, default: "", maxlength: 500 },
    content: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    category: { type: String, default: "Yoga", trim: true, maxlength: 60 },
    authorName: { type: String, default: "", trim: true, maxlength: 120 },
    authorBio: { type: String, default: "", maxlength: 300 },
    authorImage: { type: String, default: "" },
    tags: { type: [String], default: [] },
    status: { type: String, enum: ["draft", "published"], default: "draft", index: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

blogSchema.pre("save", function () {
  if (!this.slug && this.title) {
    this.slug = this.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
  if (this.status === "published" && !this.publishedAt) this.publishedAt = new Date();
});

export default mongoose.model("Blog", blogSchema);
