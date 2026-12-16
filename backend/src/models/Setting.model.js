import mongoose from "mongoose";

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "site" },
    schoolName: { type: String, default: "AYM Yoga School" },
    supportEmail: { type: String, default: "support@aymyoga.school" },
    currency: { type: String, enum: ["USD", "INR", "EUR"], default: "USD" },
    timezone: { type: String, default: "Asia/Kolkata" },
    enrollmentAlerts: { type: Boolean, default: true },
    assignmentAlerts: { type: Boolean, default: true },
    paymentProvider: { type: String, enum: ["stripe", "razorpay"], default: "stripe" },
  },
  { timestamps: true }
);

export default mongoose.model("Setting", settingSchema);
