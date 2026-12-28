import Newsletter from "../models/Newsletter.model.js";
import * as emailService from "./email.service.js";

// Idempotent subscribe — returns whether the email was already subscribed
export const subscribe = async ({ email, source = "footer" }) => {
  const existing = await Newsletter.findOne({ email }).select("_id").lean();
  if (existing) return { alreadySubscribed: true };
  await Newsletter.create({ email, source });
  // Fire-and-forget welcome email — never block the subscribe response
  emailService.sendNewsletterWelcomeEmail(email).catch(() => {});
  return { alreadySubscribed: false };
};

export const adminList = async ({ search, page = 1, limit = 20 } = {}) => {
  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const query = {};
  if (search) query.email = { $regex: search, $options: "i" };
  const [total, subscribers] = await Promise.all([
    Newsletter.countDocuments(query),
    Newsletter.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
  ]);
  return {
    subscribers: subscribers.map((s) => ({ ...s, id: String(s._id) })),
    total,
    page,
    limit,
  };
};
