import crypto from "crypto";
import mongoose from "mongoose";
import Stripe from "stripe";
import Payment from "../models/Payment.model.js";
import Course from "../models/Course.model.js";
import ApiError from "../utils/ApiError.js";
import env from "../config/env.js";
import { createPaidEnrollment } from "./enrollment.service.js";

const RAZORPAY_API = "https://api.razorpay.com/v1";

const requireRazorpay = () => {
  if (!env.payments.razorpayKeyId || !env.payments.razorpayKeySecret) {
    throw new ApiError(503, "Razorpay is not configured on the server");
  }
};

const getStripe = () => {
  if (!env.payments.stripeSecretKey) {
    throw new ApiError(503, "Stripe is not configured on the server");
  }
  return new Stripe(env.payments.stripeSecretKey);
};

const findPurchasableCourse = async (courseIdOrSlug) => {
  const course = await Course.findOne(
    mongoose.isValidObjectId(courseIdOrSlug)
      ? { $or: [{ _id: courseIdOrSlug }, { slug: courseIdOrSlug }] }
      : { slug: courseIdOrSlug }
  ).populate("paymentPolicy");
  if (!course || course.status !== "active") throw new ApiError(404, "Course not found");
  if (course.courseType !== "paid") {
    throw new ApiError(400, "This is a free course — enroll directly, no payment needed");
  }
  if (course.pricing?.pricingStatus === "enquire") {
    throw new ApiError(400, "Pricing requires administrator confirmation — please enquire before booking");
  }
  if (course.bookingAvailable === false) {
    throw new ApiError(400, "Booking is currently closed for this programme");
  }
  return course;
};

const computeServerCharge = (course, { currency, paymentMode = "full", accommodationType = "", batchId = "" }) => {
  const policy = course.paymentPolicy && typeof course.paymentPolicy === "object" ? course.paymentPolicy : null;
  const isUsd = currency === "USD";

  // 1. Resolve total course fee for the selected accommodation/batch/base
  let baseTotal = 0;
  let accommodationLabel = "";
  if (accommodationType && Array.isArray(course.pricing?.accommodations)) {
    const acc = course.pricing.accommodations.find(
      (a) => a.type === accommodationType && a.available !== false
    );
    if (!acc) throw new ApiError(400, `Accommodation option "${accommodationType}" is not available`);
    const accPrice = isUsd ? (acc.priceUSD ?? acc.usd) : (acc.priceINR ?? acc.inr);
    if (!accPrice || accPrice <= 0) {
      throw new ApiError(400, `No ${currency} fee published for ${accommodationType} accommodation`);
    }
    baseTotal = accPrice;
    accommodationLabel = acc.label || accommodationType;
  }

  let batchLabel = "";
  if (batchId && Array.isArray(course.batches)) {
    const batch = course.batches.find((b) => String(b.id) === String(batchId));
    if (!batch) throw new ApiError(400, "Selected batch not found");
    if (batch.status === "full" || batch.status === "closed") {
      throw new ApiError(400, "Selected batch is no longer open for booking");
    }
    batchLabel = batch.label || `${batch.startDate || ""} - ${batch.endDate || ""}`.trim();
    const batchPrice = isUsd ? batch.priceUSD : batch.priceINR;
    if (!baseTotal && batchPrice && batchPrice > 0) baseTotal = batchPrice;
  }

  if (!baseTotal) {
    baseTotal = isUsd
      ? course.pricing?.usd?.amount || course.pricing?.usd?.minAmount || course.pricing?.usd?.min || course.priceUSD || 0
      : course.pricing?.inr?.amount || course.pricing?.inr?.minAmount || course.pricing?.inr?.min || course.price?.newPrice || course.price?.oldPrice || 0;
  }
  if (!baseTotal || baseTotal <= 0) {
    throw new ApiError(400, `Course has no verified ${currency} price set`);
  }

  // 2. Apply full vs advance deposit policy
  let subtotal = baseTotal;
  let remainingBalance = 0;
  const resolvedMode = paymentMode === "deposit" ? "deposit" : "full";
  if (resolvedMode === "deposit") {
    if (!policy || !policy.allowAdvanceDeposit) {
      throw new ApiError(400, "Advance deposit is not enabled for this programme");
    }
    const depositAmt = isUsd ? policy.depositAmountUSD : policy.depositAmountINR;
    if (!depositAmt || depositAmt <= 0) {
      throw new ApiError(400, `No ${currency} deposit amount configured in payment policy`);
    }
    subtotal = Math.min(depositAmt, baseTotal);
    remainingBalance = Math.max(0, baseTotal - subtotal);
  } else if (policy && policy.allowFullPayment === false) {
    throw new ApiError(400, "Full online payment is disabled for this programme; please pay the advance deposit");
  }

  // 3. Optional GST / card fee (only if explicitly enabled in policy)
  const gstAmount =
    policy?.applyGstAutomatically && policy.gstPercent > 0
      ? Math.round((subtotal * policy.gstPercent) / 100)
      : 0;
  const cardFeeAmount =
    policy?.applyCardFeeAutomatically && policy.cardFeePercent > 0
      ? Math.round((subtotal * policy.cardFeePercent) / 100)
      : 0;
  const totalCharge = subtotal + gstAmount + cardFeeAmount;

  return {
    amount: totalCharge,
    paymentMode: resolvedMode,
    accommodationType: accommodationType || "",
    batchId: batchId || "",
    pricingSnapshot: {
      currency,
      totalCourseFee: baseTotal,
      amountCharged: totalCharge,
      remainingBalance,
      gstAmount,
      gatewayFeeAmount: cardFeeAmount,
      accommodationLabel,
      batchLabel,
      policyName: policy?.name || "",
      balanceDuePolicy: policy?.balanceDuePolicy || "",
      refundPolicy: policy?.refundPolicy || "",
      capturedAt: new Date(),
    },
  };
};

/* ---------------- Razorpay (India — INR) ---------------- */

export const createRazorpayOrder = async (userId, input) => {
  requireRazorpay();
  const opts = typeof input === "string" ? { courseId: input } : input || {};
  const course = await findPurchasableCourse(opts.courseId);
  const charge = computeServerCharge(course, {
    currency: "INR",
    paymentMode: opts.paymentMode,
    accommodationType: opts.accommodationType,
    batchId: opts.batchId,
  });

  const amountInr = charge.amount;
  const amountPaise = Math.round(amountInr * 100);

  const res = await fetch(`${RAZORPAY_API}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(
        `${env.payments.razorpayKeyId}:${env.payments.razorpayKeySecret}`
      ).toString("base64")}`,
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: `course_${course._id}_${Date.now()}`,
      notes: {
        courseId: String(course._id),
        userId: String(userId),
        paymentMode: charge.paymentMode,
        accommodationType: charge.accommodationType,
        batchId: charge.batchId,
      },
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new ApiError(502, err.error?.description || "Payment gateway error");
  }
  const order = await res.json();

  await Payment.create({
    user: userId,
    course: course._id,
    gateway: "razorpay",
    amount: amountInr,
    currency: "INR",
    status: "created",
    orderId: order.id,
    paymentMode: charge.paymentMode,
    accommodationType: charge.accommodationType,
    batchId: charge.batchId,
    pricingSnapshot: charge.pricingSnapshot,
    raw: order,
  });

  return {
    orderId: order.id,
    amount: amountPaise,
    currency: "INR",
    keyId: env.payments.razorpayKeyId,
    pricingSnapshot: charge.pricingSnapshot,
    course: { id: String(course._id), title: course.title },
  };
};

export const verifyRazorpayPayment = async (
  userId,
  { courseId, razorpay_order_id, razorpay_payment_id, razorpay_signature }
) => {
  requireRazorpay();

  const expected = crypto
    .createHmac("sha256", env.payments.razorpayKeySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expected !== razorpay_signature) {
    throw new ApiError(400, "Payment verification failed — invalid signature");
  }

  const payment = await Payment.findOne({ orderId: razorpay_order_id, user: userId });
  if (!payment) throw new ApiError(404, "Payment record not found");
  if (payment.status === "paid") {
    return { alreadyProcessed: true, courseId: String(payment.course) };
  }

  payment.status = "paid";
  payment.paymentId = razorpay_payment_id;
  payment.signature = razorpay_signature;
  payment.paidAt = new Date();
  await payment.save();

  const { enrollment, alreadyEnrolled } = await createPaidEnrollment(
    userId,
    payment.course,
    payment._id,
    {
      pricingSnapshot: payment.pricingSnapshot,
      batchId: payment.batchId,
      accommodationType: payment.accommodationType,
    }
  );

  return {
    alreadyProcessed: false,
    alreadyEnrolled,
    enrollmentId: enrollment._id.toString(),
    courseId: String(payment.course),
  };
};

/* ---------------- Stripe (International — USD) ---------------- */

export const createStripeIntent = async (userId, input) => {
  const stripe = getStripe();
  const opts = typeof input === "string" ? { courseId: input } : input || {};
  const course = await findPurchasableCourse(opts.courseId);
  const charge = computeServerCharge(course, {
    currency: "USD",
    paymentMode: opts.paymentMode,
    accommodationType: opts.accommodationType,
    batchId: opts.batchId,
  });

  const amountUsd = charge.amount;
  const amountCents = Math.round(amountUsd * 100);

  const intent = await stripe.paymentIntents.create({
    amount: amountCents,
    currency: "usd",
    automatic_payment_methods: { enabled: true },
    metadata: {
      userId: String(userId),
      courseId: String(course._id),
      paymentMode: charge.paymentMode,
      accommodationType: charge.accommodationType,
      batchId: charge.batchId,
    },
    description: course.title,
  });

  await Payment.create({
    user: userId,
    course: course._id,
    gateway: "stripe",
    amount: amountUsd,
    currency: "USD",
    status: "created",
    orderId: intent.id,
    paymentMode: charge.paymentMode,
    accommodationType: charge.accommodationType,
    batchId: charge.batchId,
    pricingSnapshot: charge.pricingSnapshot,
    raw: { clientSecret: intent.client_secret },
  });

  return {
    clientSecret: intent.client_secret,
    paymentIntentId: intent.id,
    publishableKey: env.payments.stripePublicKey || null,
    pricingSnapshot: charge.pricingSnapshot,
    course: { id: String(course._id), title: course.title },
  };
};

// Called by the Stripe webhook (raw body + signature verified by caller)
export const handleStripeEvent = async (event) => {
  if (event.type !== "payment_intent.succeeded") return { handled: false };

  const intent = event.data.object;
  const payment = await Payment.findOne({ orderId: intent.id, gateway: "stripe" });
  if (!payment) return { handled: false, reason: "unknown payment intent" };
  if (payment.status === "paid") return { handled: true, alreadyProcessed: true };

  payment.status = "paid";
  payment.paymentId = intent.id;
  payment.paidAt = new Date();
  await payment.save();

  await createPaidEnrollment(payment.user, payment.course, payment._id, {
    pricingSnapshot: payment.pricingSnapshot,
    batchId: payment.batchId,
    accommodationType: payment.accommodationType,
  });
  return { handled: true };
};

// Lets the checkout confirm a succeeded PaymentIntent even if the webhook is
// delayed or the user returned from a 3DS redirect. The intent is re-fetched
// from Stripe, so the client cannot mark an unpaid intent as paid.
export const confirmStripePayment = async (userId, paymentIntentId) => {
  const payment = await Payment.findOne({
    orderId: paymentIntentId,
    gateway: "stripe",
    user: userId,
  });
  if (!payment) throw new ApiError(404, "Payment record not found");
  if (payment.status === "paid") {
    return { alreadyProcessed: true, courseId: String(payment.course) };
  }

  const stripe = getStripe();
  const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
  if (intent.status !== "succeeded") {
    throw new ApiError(400, "Payment has not succeeded yet");
  }

  payment.status = "paid";
  payment.paymentId = intent.id;
  payment.paidAt = new Date();
  await payment.save();

  const { enrollment, alreadyEnrolled } = await createPaidEnrollment(
    userId,
    payment.course,
    payment._id,
    {
      pricingSnapshot: payment.pricingSnapshot,
      batchId: payment.batchId,
      accommodationType: payment.accommodationType,
    }
  );

  return {
    alreadyProcessed: false,
    alreadyEnrolled,
    enrollmentId: enrollment._id.toString(),
    courseId: String(payment.course),
  };
};

/* ---------------- listing ---------------- */

const toPaymentJSON = (doc) => {
  const o = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: String(o._id),
    userId: String(o.user?._id || o.user),
    userName: o.user?.name || "",
    userEmail: o.user?.email || "",
    courseId: String(o.course?._id || o.course),
    courseTitle: o.course?.title || "",
    gateway: o.gateway,
    amount: o.amount,
    currency: o.currency,
    status: o.status,
    orderId: o.orderId || "",
    paymentId: o.paymentId || "",
    paymentMode: o.paymentMode || "full",
    accommodationType: o.accommodationType || "",
    batchId: o.batchId || "",
    pricingSnapshot: o.pricingSnapshot || null,
    paidAt: o.paidAt || null,
    createdAt: o.createdAt,
  };
};

export const adminListPayments = async ({ status, gateway, courseId, search, page = 1, limit = 20 } = {}) => {
  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const query = {};
  if (["created", "paid", "failed", "refunded"].includes(status)) query.status = status;
  if (["razorpay", "stripe"].includes(gateway)) query.gateway = gateway;
  if (mongoose.isValidObjectId(courseId)) query.course = courseId;
  if (search) {
    query.$or = [
      { orderId: { $regex: search, $options: "i" } },
      { paymentId: { $regex: search, $options: "i" } },
    ];
  }
  const [total, payments] = await Promise.all([
    Payment.countDocuments(query),
    Payment.find(query)
      .populate("user", "name email")
      .populate("course", "title")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
  ]);
  return { payments: payments.map(toPaymentJSON), total, page, limit };
};

export const myPayments = async (userId) => {
  const payments = await Payment.find({ user: userId })
    .populate("course", "title")
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();
  return payments.map(toPaymentJSON);
};
