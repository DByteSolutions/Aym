import mongoose from "mongoose";
import RecordedClass from "../models/RecordedClass.model.js";
import ApiError from "../utils/ApiError.js";

const toJSON = (doc) => {
  const o = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: String(o._id),
    title: o.title,
    slug: o.slug,
    subtitle: o.subtitle || "",
    thumbnail: o.thumbnail || "",
    totalHours: o.totalHours || "",
    description: o.description || "",
    status: o.status,
    modules: (o.modules || []).map((m) => ({
      id: String(m._id),
      title: m.title,
      description: m.description || "",
      videoUrl: m.videoUrl || "",
      thumbnail: m.thumbnail || "",
      duration: m.duration || "",
      classDate: m.classDate || "",
      uploadedAt: m.uploadedAt,
      instructor: m.instructor || "",
      order: m.order ?? 0,
    })),
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  };
};

export const listPublished = async ({ search, page = 1, limit = 12 } = {}) => {
  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
  const query = { status: "published" };
  if (search) query.title = { $regex: search, $options: "i" };
  const [total, items] = await Promise.all([
    RecordedClass.countDocuments(query),
    RecordedClass.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
  ]);
  return { recordedClasses: items.map(toJSON), total, page, limit };
};

export const getBySlugOrId = async (idOrSlug, { publishedOnly = true } = {}) => {
  const filter = mongoose.isValidObjectId(idOrSlug)
    ? { $or: [{ _id: idOrSlug }, { slug: idOrSlug }] }
    : { slug: idOrSlug };
  if (publishedOnly) filter.status = "published";
  const item = await RecordedClass.findOne(filter).lean();
  if (!item) throw new ApiError(404, "Recorded class not found");
  return toJSON(item);
};

export const adminList = async ({ status, search } = {}) => {
  const query = {};
  if (status === "draft" || status === "published") query.status = status;
  if (search) query.title = { $regex: search, $options: "i" };
  const items = await RecordedClass.find(query).sort({ createdAt: -1 }).limit(200).lean();
  return items.map(toJSON);
};

export const adminGet = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid ID");
  const item = await RecordedClass.findById(id).lean();
  if (!item) throw new ApiError(404, "Recorded class not found");
  return toJSON(item);
};

export const adminCreate = async (data, userId) => {
  const item = await RecordedClass.create({ ...data, createdBy: userId });
  return toJSON(await RecordedClass.findById(item._id).lean());
};

export const adminUpdate = async (id, data) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid ID");
  const item = await RecordedClass.findById(id);
  if (!item) throw new ApiError(404, "Recorded class not found");
  Object.assign(item, data);
  await item.save();
  return toJSON(await RecordedClass.findById(id).lean());
};

export const adminDelete = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid ID");
  const item = await RecordedClass.findById(id);
  if (!item) throw new ApiError(404, "Recorded class not found");
  await item.deleteOne();
};
