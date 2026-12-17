import mongoose from "mongoose";

// Immutable snapshot of a CMS document at a point in time.
// action: "draft" | "publish" | "restore" | "archive"
const cmsRevisionSchema = new mongoose.Schema(
  {
    docKey: { type: String, required: true, index: true },
    version: { type: Number, required: true },
    action: {
      type: String,
      enum: ["draft", "publish", "restore", "archive"],
      required: true,
    },
    snapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    summary: { type: String, default: "" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

cmsRevisionSchema.index({ docKey: 1, version: -1 });

export default mongoose.model("CmsRevision", cmsRevisionSchema);
