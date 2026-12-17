import mongoose from "mongoose";

// Versioned CMS document. Each editable piece of site content lives under a
// stable key (e.g. "page:about", "nav:header", "settings:contact",
// "section:home.testimonials"). `draft` holds unpublished edits while
// `published` is the only snapshot public endpoints ever return.
const cmsDocumentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    title: { type: String, default: "" },
    draft: { type: mongoose.Schema.Types.Mixed, default: null },
    published: { type: mongoose.Schema.Types.Mixed, default: null },
    draftVersion: { type: Number, default: 0 },
    publishedVersion: { type: Number, default: 0 },
    publishedAt: { type: Date, default: null },
    publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    archived: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

cmsDocumentSchema.index({ updatedAt: -1 });

export default mongoose.model("CmsDocument", cmsDocumentSchema);
