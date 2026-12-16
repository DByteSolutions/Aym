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
  );
  if (!course || course.status !== "active") throw new ApiError(404, "Course not found");
  if (course.courseType !== "paid") {
    throw new ApiError(400, "This is a free course — enroll directly, no payment needed");
  }
  return course;
};

/* ---------------- Razorpay (India — INR) ---------------- */

export const createRazorpayOrder = async (userId, courseIdOrSlug) => {
  requireRazorpay();
  const course = await findPurchasableCourse(courseIdOrSlug);

  const amountInr = course.price?.newPrice || course.price?.oldPrice || 0;
  if (amountInr <= 0) throw new ApiError(400, "Course has no price set");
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
      notes: { courseId: String(course._id), userId: String(userId) },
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
    raw: order,
  });

  return {
    orderId: order.id,
    amount: amountPaise,
    currency: "INR",
    keyId: env.payments.razorpayKeyId,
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
    payment._id
  );

  return {
    alreadyProcessed: false,
    alreadyEnrolled,
    enrollmentId: enrollment._id.toString(),
    courseId: String(payment.course),
  };
};

/* ---------------- Stripe (International — USD) ---------------- */

export const createStripeIntent = async (userId, courseIdOrSlug) => {
  const stripe = getStripe();
  const course = await findPurchasableCourse(courseIdOrSlug);

  const amountUsd = course.priceUSD || 0;
  if (amountUsd <= 0) throw new ApiError(400, "Course has no USD price set");
  const amountCents = Math.round(amountUsd * 100);

  const intent = await stripe.paymentIntents.create({
    amount: amountCents,
    currency: "usd",
    metadata: { userId: String(userId), courseId: String(course._id) },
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
    raw: { clientSecret: intent.client_secret },
  });

  return {
    clientSecret: intent.client_secret,
    paymentIntentId: intent.id,
    publishableKey: env.payments.stripePublicKey || null,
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

  await createPaidEnrollment(payment.user, payment.course, payment._id);
  return { handled: true };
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
