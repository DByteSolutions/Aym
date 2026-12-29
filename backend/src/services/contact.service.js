import Contact from "../models/Contact.model.js";
import User from "../models/User.model.js";
import * as emailService from "./email.service.js";
import { notifyAdmins } from "./notification.service.js";

// Email all admins about the new message + auto-reply to the sender.
// Fire-and-forget — a mail failure must not block the form submission.
const notifyContact = async (data) => {
  const admins = await User.find({ role: "admin" }).select("name email").lean();
  const payload = {
    name: data.name,
    email: data.email,
    subject: data.subject || "",
    message: data.message,
  };
  await Promise.all([
    ...admins
      .filter((a) => a.email)
      .map((a) =>
        emailService
          .sendContactAdminEmail({ to: a.email, ...payload })
          .catch((err) => console.error("Admin contact email failed:", err.message))
      ),
    emailService
      .sendContactAutoReplyEmail({ to: data.email, name: data.name })
      .catch((err) => console.error("Contact auto-reply failed:", err.message)),
    // In-app notification for admins
    notifyAdmins({
      type: "account",
      title: `New contact message from ${data.name}`,
      message: `${data.name} (${data.email}) sent a message: ${data.subject || "No subject"}`,
      link: "/admin/settings",
    }).catch(() => {}),
  ]);
};

export const submit = async (data) => {
  const contact = await Contact.create(data);
  notifyContact(contact.toObject()).catch((err) =>
    console.error("Contact notification failed:", err.message)
  );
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
