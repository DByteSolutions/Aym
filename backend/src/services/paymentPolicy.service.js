import mongoose from "mongoose";
import PaymentPolicy from "../models/PaymentPolicy.model.js";
import Course from "../models/Course.model.js";
import CmsAuditLog from "../models/CmsAuditLog.model.js";
import ApiError from "../utils/ApiError.js";

const ALLOWED_FIELDS = [
  "name",
  "code",
  "description",
  "applicableCategories",
  "allowFullPayment",
  "allowAdvanceDeposit",
  "depositAmountUSD",
  "depositAmountINR",
  "paypalFeeUSD",
  "balanceDuePolicy",
  "gstPercent",
  "applyGstAutomatically",
  "cardFeePercent",
  "applyCardFeeAutomatically",
  "additionalStayPerDayUSD",
  "ayurvedaStayPerWeekUSD",
  "acceptedMethodsDomestic",
  "acceptedMethodsInternational",
  "refundPolicy",
  "cancellationPolicy",
  "verificationStatus",
  "isActive",
];

const pickFields = (body = {}) => {
  const out = {};
  for (const k of ALLOWED_FIELDS) {
    if (body[k] !== undefined) out[k] = body[k];
  }
  return out;
};

export const listPolicies = async ({ activeOnly = false } = {}) => {
  const query = activeOnly ? { isActive: true } : {};
  return PaymentPolicy.find(query).sort({ name: 1 }).lean();
};

export const getPolicy = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid policy ID");
  const policy = await PaymentPolicy.findById(id).lean();
  if (!policy) throw new ApiError(404, "Payment policy not found");
  return policy;
};

export const createPolicy = async (body, actorId) => {
  const data = pickFields(body);
  if (!data.name?.trim() || !data.code?.trim()) {
    throw new ApiError(400, "Policy name and code are required");
  }
  data.name = data.name.trim();
  data.code = data.code.trim().toLowerCase().replace(/[^a-z0-9-_]/g, "-");
  data.updatedBy = actorId || null;

  const exists = await PaymentPolicy.findOne({ code: data.code }).lean();
  if (exists) throw new ApiError(409, "A payment policy with this code already exists");

  const policy = await PaymentPolicy.create(data);
  if (actorId) {
    await CmsAuditLog.create({
      actor: actorId,
      action: "create",
      entityType: "payment_policy",
      entityId: String(policy._id),
      summary: `Created payment policy ${policy.name} (${policy.code})`,
      snapshot: { updated: pickFields(policy.toObject()) },
    });
  }
  return policy.toObject();
};

export const updatePolicy = async (id, body, actorId) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid policy ID");
  const policy = await PaymentPolicy.findById(id);
  if (!policy) throw new ApiError(404, "Payment policy not found");

  const previous = pickFields(policy.toObject());
  const patch = pickFields(body);
  if (patch.code) {
    patch.code = String(patch.code).trim().toLowerCase().replace(/[^a-z0-9-_]/g, "-");
    const clash = await PaymentPolicy.findOne({ code: patch.code, _id: { $ne: policy._id } }).lean();
    if (clash) throw new ApiError(409, "Another policy already uses this code");
  }

  Object.assign(policy, patch);
  if (actorId) policy.updatedBy = actorId;
  await policy.save();

  const updated = pickFields(policy.toObject());
  if (actorId) {
    await CmsAuditLog.create({
      actor: actorId,
      action: "edit",
      entityType: "payment_policy",
      entityId: String(policy._id),
      summary: `Updated payment policy ${policy.name}`,
      snapshot: { previous, updated },
    });
  }
  return policy.toObject();
};

export const deletePolicy = async (id, actorId) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid policy ID");
  const policy = await PaymentPolicy.findById(id);
  if (!policy) throw new ApiError(404, "Payment policy not found");

  const inUse = await Course.exists({ paymentPolicy: policy._id, status: { $ne: "archived" } });
  if (inUse) {
    throw new ApiError(409, "Payment policy is assigned to active courses and cannot be deleted");
  }

  await policy.deleteOne();
  if (actorId) {
    await CmsAuditLog.create({
      actor: actorId,
      action: "archive",
      entityType: "payment_policy",
      entityId: String(policy._id),
      summary: `Deleted payment policy ${policy.name}`,
    });
  }
};
