import mongoose from "mongoose";

const mediaAssetSchema = new mongoose.Schema(
  {
    // Storage reference returned by uploadToS3/local storage (key or /uploads/ path)
    key: { type: String, required: true },
    url: { type: String, default: "" },
    filename: { type: String, default: "" },
    mimeType: { type: String, default: "" },
    size: { type: Number, default: 0 },
    kind: {
      type: String,
      enum: ["image", "video", "document"],
      default: "image",
      index: true,
    },
    alt: { type: String, default: "" },
    folder: { type: String, default: "general", index: true },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    status: {
      type: String,
      enum: ["active", "archived"],
      default: "active",
      index: true,
    },
    publishedIn: { type: [String], default: [], index: true },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true },
);

mediaAssetSchema.index({ filename: "text", alt: "text" });

export default mongoose.model("MediaAsset", mediaAssetSchema);
