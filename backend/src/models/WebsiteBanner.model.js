import mongoose from "mongoose";

const websiteBannerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    placement: {
      type: String,
      required: true,
      index: true,
      default: "home-top",
    },
    desktopImage: { type: String, default: "" },
    mobileImage: { type: String, default: "" },
    alt: { type: String, default: "" },
    heading: { type: String, default: "" },
    subheading: { type: String, default: "" },
    description: { type: String, default: "" },
    ctaLabel: { type: String, default: "" },
    ctaLink: { type: String, default: "" },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

websiteBannerSchema.index({ placement: 1, status: 1, order: 1 });

export default mongoose.model("WebsiteBanner", websiteBannerSchema);
