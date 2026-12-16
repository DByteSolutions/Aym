import Contact from "../models/Contact.model.js";

export const submit = async (data) => {
  await Contact.create(data);
};

export const adminList = async ({ status, search, page = 1, limit = 20 } = {}) => {
  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  const query = {};
  if (["new", "replied", "closed"].includes(status)) query.status = status;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { subject: { $regex: search, $options: "i" } },
    ];
  }
  const [total, messages] = await Promise.all([
    Contact.countDocuments(query),
    Contact.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
  ]);
  return {
    messages: messages.map((m) => ({ ...m, id: String(m._id) })),
    total,
    page,
    limit,
  };
};

export const adminUpdateStatus = async (id, status) => {
  const msg = await Contact.findById(id);
  if (!msg) return null;
  msg.status = status;
  await msg.save();
  return msg;
};
