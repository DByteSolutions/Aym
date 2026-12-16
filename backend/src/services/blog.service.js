import mongoose from "mongoose";
import Blog from "../models/Blog.model.js";
import ApiError from "../utils/ApiError.js";
import User from "../models/User.model.js";
import * as emailService from "./email.service.js";

// Notify all users when a new post is published (fire-and-forget)
const notifyPublished = async (blog) => {
  try {
    const users = await User.find({ role: { $in: ["user", "instructor"] } })
      .select("email name")
      .limit(500)
      .lean();
    await Promise.all(
      users.filter((u) => u.email).map((u) =>
        emailService
          .sendMail({
            to: u.email,
            subject: `New on the AYM blog: ${blog.title}`,
            text: `${blog.title} — ${blog.excerpt || ""}`,
            html: `<p>Hi ${u.name || "there"},</p><p>A new article is live on the AYM Yoga School blog:</p><p><strong>${blog.title}</strong></p><p>${blog.excerpt || ""}</p>`,
          })
          .catch(() => {})
      )
    );
  } catch {
    // ignore
  }
};

const toJSON = (doc) => {
  const o = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: String(o._id),
    title: o.title,
    slug: o.slug,
    excerpt: o.excerpt || "",
    content: o.content || "",
    thumbnail: o.thumbnail || "",
    category: o.category || "Yoga",
    authorName: o.authorName || "",
    authorBio: o.authorBio || "",
    authorImage: o.authorImage || "",
    tags: o.tags || [],
    status: o.status,
    author: o.author ? String(o.author) : "",
    publishedAt: o.publishedAt || null,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
  };
};

export const listPublished = async ({ search, category, page = 1, limit = 12 } = {}) => {
  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
  const query = { status: "published" };
  if (search) query.title = { $regex: search, $options: "i" };
  if (category) query.category = category;
  const [total, blogs] = await Promise.all([
    Blog.countDocuments(query),
    Blog.find(query).sort({ publishedAt: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
  ]);
  return { blogs: blogs.map(toJSON), total, page, limit };
};

export const getBySlug = async (slug) => {
  const blog = await Blog.findOne({ slug, status: "published" }).lean();
  if (!blog) throw new ApiError(404, "Blog post not found");
  return toJSON(blog);
};

export const adminList = async ({ status, search } = {}) => {
  const query = {};
  if (status === "draft" || status === "published") query.status = status;
  if (search) query.title = { $regex: search, $options: "i" };
  const blogs = await Blog.find(query).sort({ createdAt: -1 }).limit(200).lean();
  return blogs.map(toJSON);
};

export const adminGet = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid blog ID");
  const blog = await Blog.findById(id).lean();
  if (!blog) throw new ApiError(404, "Blog post not found");
  return toJSON(blog);
};

export const adminCreate = async (data, authorId) => {
  const blog = await Blog.create({ ...data, author: authorId });
  if (blog.status === "published") notifyPublished(blog);
  return toJSON(blog);
};

export const adminUpdate = async (id, data) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid blog ID");
  const blog = await Blog.findById(id);
  if (!blog) throw new ApiError(404, "Blog post not found");
  const wasPublished = blog.status === "published";
  Object.assign(blog, data);
  await blog.save();
  if (!wasPublished && blog.status === "published") notifyPublished(blog);
  return toJSON(blog);
};

export const adminDelete = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid blog ID");
  const blog = await Blog.findById(id);
  if (!blog) throw new ApiError(404, "Blog post not found");
  await blog.deleteOne();
};
