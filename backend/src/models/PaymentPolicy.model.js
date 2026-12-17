import mongoose from "mongoose";

const paymentPolicySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, trim: true, index: true },
    description: { type: String, default: "" },
    applicableCategories: { type: [String], default: [] },
    allowFullPayment: { type: Boolean, default: true },
    allowAdvanceDeposit: { type: Boolean, default: true },
    depositAmountUSD: { type: Number, default: 0, min: 0 },
    depositAmountINR: { type: Number, default: 0, min: 0 },
    paypalFeeUSD: { type: Number, default: 0, min: 0 },
    balanceDuePolicy: { type: String, default: "Remaining course balance is payable on arrival." },
    gstPercent: { type: Number, default: 0, min: 0, max: 100 },
    applyGstAutomatically: { type: Boolean, default: false },
    cardFeePercent: { type: Number, default: 0, min: 0, max: 100 },
    applyCardFeeAutomatically: { type: Boolean, default: false },
    additionalStayPerDayUSD: { type: Number, default: 0, min: 0 },
    ayurvedaStayPerWeekUSD: { type: Number, default: 0, min: 0 },
    acceptedMethodsDomestic: {
      type: [String],
      default: ["UPI", "Debit / Credit Card", "Net Banking", "Wallet"],
    },
    acceptedMethodsInternational: {
      type: [String],
      default: ["Debit / Credit Card (USD/EUR)", "PayPal", "Direct Bank Transfer", "Western Union"],
    },
    refundPolicy: {
      type: String,
      default: "Advance deposit is non-refundable; transferable to another schedule within one year upon prior notice.",
    },
    cancellationPolicy: {
      type: String,
      default: "Students must inform the school beforehand via email so the seat can be offered to another applicant.",
    },
    verificationStatus: {
      type: String,
      enum: ["verified", "needs-confirmation"],
      default: "needs-confirmation",
    },
    isActive: { type: Boolean, default: true, index: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

export default mongoose.model("PaymentPolicy", paymentPolicySchema);
