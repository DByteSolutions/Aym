import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },
    gateway: {
      type: String,
      enum: ["razorpay", "stripe"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "INR",
    },
    status: {
      type: String,
      enum: ["created", "paid", "failed", "refunded"],
      default: "created",
      index: true,
    },
    // Gateway references
    orderId: { type: String }, // razorpay order id / stripe payment intent id
    paymentId: { type: String }, // razorpay payment id / stripe payment id
    signature: { type: String },
    paymentMode: { type: String, enum: ["full", "deposit"], default: "full" },
    accommodationType: { type: String, default: "" },
    batchId: { type: String, default: "" },
    pricingSnapshot: { type: mongoose.Schema.Types.Mixed, default: null },
    raw: { type: mongoose.Schema.Types.Mixed, default: {} },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

paymentSchema.index({ orderId: 1 }, { sparse: true });
paymentSchema.index({ paymentId: 1 }, { sparse: true });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
