import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    userEmail: { type: String, default: "" },
    userRole: { type: String, default: "" },
    method: { type: String, required: true },
    path: { type: String, required: true },
    statusCode: { type: Number, default: 0 },
    ip: { type: String, default: "" },
    userAgent: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

activityLogSchema.index({ createdAt: -1 });
activityLogSchema.index({ userEmail: 1, createdAt: -1 });
activityLogSchema.index({ path: 1, createdAt: -1 });

export default mongoose.model("ActivityLog", activityLogSchema);
