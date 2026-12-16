import mongoose from "mongoose";
import crypto from "crypto";

const OTP_TTL_MINUTES = 10;
const MAX_ATTEMPTS = 5;

const otpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    purpose: {
      type: String,
      enum: ["signup", "password_reset"],
      required: true,
    },
    otpHash: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    verifiedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

otpSchema.statics.hashOtp = (otp) =>
  crypto.createHash("sha256").update(String(otp)).digest("hex");

otpSchema.statics.createOtp = async function (email, purpose) {
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  await this.deleteMany({ email, purpose, verified: false });
  await this.create({
    email,
    purpose,
    otpHash: this.hashOtp(otp),
    expiresAt: new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000),
  });
  return otp;
};

otpSchema.statics.verifyOtp = async function (email, purpose, otp) {
  const record = await this.findOne({
    email,
    purpose,
    verified: false,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  if (!record) return { ok: false, reason: "expired" };
  if (record.attempts >= MAX_ATTEMPTS) {
    await record.deleteOne();
    return { ok: false, reason: "too_many_attempts" };
  }

  record.attempts += 1;
  const matches = record.otpHash === this.hashOtp(otp);
  if (!matches) {
    await record.save();
    return { ok: false, reason: "invalid" };
  }

  record.verified = true;
  record.verifiedAt = new Date();
  await record.save();
  return { ok: true, record };
};

const Otp = mongoose.model("Otp", otpSchema);

export default Otp;
