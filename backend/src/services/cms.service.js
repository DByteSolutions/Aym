import CmsDocument from "../models/CmsDocument.model.js";
import CmsRevision from "../models/CmsRevision.model.js";
import CmsAuditLog from "../models/CmsAuditLog.model.js";
import MediaAsset from "../models/MediaAsset.model.js";
import WebsiteBanner from "../models/WebsiteBanner.model.js";
import Testimonial from "../models/Testimonial.model.js";
import Faq from "../models/Faq.model.js";
import ApiError from "../utils/ApiError.js";

const MAX_REVISIONS_PER_DOC = 50;

export const audit = async (action, entityType, entityId, summary, user, meta = null) => {
  try {
    await CmsAuditLog.create({
      actor: user?._id || null,
      actorEmail: user?.email || "",
      action,
      entityType,
      entityId: String(entityId || ""),
      summary: summary || "",
      meta,
    });
  } catch (err) {
    console.error("Audit log write failed:", err.message);
  }
};

const snapshotDoc = (doc) =>
  doc ? { draft: doc.draft ?? null, published: doc.published ?? null } : null;

const recordRevision = async (docKey, version, action, snapshot, summary, user) => {
  await CmsRevision.create({
    docKey,
    version,
    action,
    snapshot,
    summary: summary || "",
    createdBy: user?._id || null,
  });
  // Retain only the most recent revisions per document
  const stale = await CmsRevision.find({ docKey })
    .sort({ version: -1 })
    .skip(MAX_REVISIONS_PER_DOC)
    .select("_id");
  if (stale.length) {
    await CmsRevision.deleteMany({ _id: { $in: stale.map((r) => r._id) } });
  }
};

/* ---------------- CmsDocument workflow ---------------- */

export const listDocuments = async () => {
  const docs = await CmsDocument.find().sort({ key: 1 }).lean();
  return docs.map((d) => ({
    key: d.key,
    title: d.title,
    hasDraft: d.draft != null,
    hasPublished: d.published != null,
    draftVersion: d.draftVersion,
    publishedVersion: d.publishedVersion,
    publishedAt: d.publishedAt,
    archived: d.archived,
    updatedAt: d.updatedAt,
  }));
};

export const getDocument = async (key) => {
  const doc = await CmsDocument.findOne({ key }).lean();
  if (!doc) throw new ApiError(404, "Content not found");
  return doc;
};

export const saveDraft = async (key, { title, data, summary }, user) => {
  const doc = await CmsDocument.findOneAndUpdate(
    { key },
    {
      $set: { title: title ?? "", draft: data },
      $inc: { draftVersion: 1 },
      $setOnInsert: { key },
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  doc.updatedBy = user?._id || null;
  await doc.save();

  await recordRevision(key, doc.draftVersion, "draft", snapshotDoc(doc), summary, user);
  await audit("cms.draft.saved", "cms_document", key, `Draft saved (${doc.draftVersion})`, user);
  return doc;
};

export const publishDocument = async (key, user) => {
  const doc = await CmsDocument.findOne({ key });
  if (!doc) throw new ApiError(404, "Content not found");
  if (doc.draft == null) throw new ApiError(400, "Nothing to publish — save a draft first");

  const previousPublished = doc.published;
  doc.published = doc.draft;
  doc.publishedVersion = doc.draftVersion;
  doc.publishedAt = new Date();
  doc.publishedBy = user?._id || null;
  doc.archived = false;
  await doc.save();

  await recordRevision(
    key,
    doc.publishedVersion,
    "publish",
    { draft: doc.draft, published: previousPublished },
    "Published",
    user
  );
  await audit("cms.published", "cms_document", key, `Published v${doc.publishedVersion}`, user);
  return doc;
};

export const archiveDocument = async (key, user) => {
  const doc = await CmsDocument.findOne({ key });
  if (!doc) throw new ApiError(404, "Content not found");
  doc.archived = true;
  doc.published = null;
  await doc.save();
  await recordRevision(key, doc.publishedVersion, "archive", snapshotDoc(doc), "Archived", user);
  await audit("cms.archived", "cms_document", key, "Archived", user);
  return doc;
};

export const restoreRevision = async (key, version, user) => {
  const doc = await CmsDocument.findOne({ key });
  if (!doc) throw new ApiError(404, "Content not found");
  const rev = await CmsRevision.findOne({ docKey: key, version });
  if (!rev) throw new ApiError(404, "Revision not found");

  // Restore the snapshot's draft content (or published if that's what exists)
  const snapshot = rev.snapshot?.draft ?? rev.snapshot?.published ?? rev.snapshot;
  doc.draft = snapshot;
  doc.draftVersion += 1;
  doc.updatedBy = user?._id || null;
  await doc.save();

  await recordRevision(key, doc.draftVersion, "restore", snapshotDoc(doc), `Restored from v${version}`, user);
  await audit("cms.restored", "cms_document", key, `Restored revision v${version} as draft`, user);
  return doc;
};

export const listRevisions = async (key, limit = 50) => {
  return CmsRevision.find({ docKey: key })
    .sort({ version: -1 })
    .limit(limit)
    .populate("createdBy", "name email")
    .lean();
};

/* ---------------- Media library ---------------- */

export const listMedia = async ({ kind, folder, q, status = "active" } = {}) => {
  const filter = {};
  if (kind) filter.kind = kind;
  if (folder) filter.folder = folder;
  if (status) filter.status = status;
  if (q) {
    filter.$or = [
      { filename: { $regex: q, $options: "i" } },
      { alt: { $regex: q, $options: "i" } },
    ];
  }
  return MediaAsset.find(filter).sort({ createdAt: -1 }).limit(500).lean();
};

export const registerMedia = async (data, user) => {
  const asset = await MediaAsset.create({ ...data, uploadedBy: user?._id || null });
  await audit("media.uploaded", "media_asset", asset._id, `Uploaded ${data.filename || data.key}`, user);
  return asset;
};

export const updateMedia = async (id, data, user) => {
  const asset = await MediaAsset.findByIdAndUpdate(id, { $set: data }, { new: true });
  if (!asset) throw new ApiError(404, "Media asset not found");
  await audit("media.updated", "media_asset", id, `Updated ${asset.filename || id}`, user);
  return asset;
};

export const deleteMedia = async (id, user) => {
  const asset = await MediaAsset.findById(id);
  if (!asset) throw new ApiError(404, "Media asset not found");
  // Prevent deletion of assets referenced by published CMS content
  const refs = await CmsDocument.countDocuments({
    archived: false,
    published: { $ne: null },
    $where: `JSON.stringify(this.published).includes(${JSON.stringify(asset.key)})`,
  });
  if (refs > 0) {
    throw new ApiError(409, "Media is referenced by published content and cannot be deleted");
  }
  asset.status = "archived";
  await asset.save();
  await audit("media.deleted", "media_asset", id, `Archived ${asset.filename || id}`, user);
  return asset;
};

/* ---------------- Banners ---------------- */

export const listBanners = async ({ placement, status } = {}) => {
  const filter = {};
  if (placement) filter.placement = placement;
  if (status) filter.status = status;
  return WebsiteBanner.find(filter).sort({ order: 1, createdAt: -1 }).lean();
};

export const createBanner = async (data, user) => {
  const banner = await WebsiteBanner.create({ ...data, createdBy: user?._id || null });
  await audit("banner.created", "banner", banner._id, `Created banner "${banner.name}"`, user);
  return banner;
};

export const updateBanner = async (id, data, user) => {
  const banner = await WebsiteBanner.findByIdAndUpdate(id, { $set: { ...data, updatedBy: user?._id || null } }, { new: true });
  if (!banner) throw new ApiError(404, "Banner not found");
  await audit("banner.updated", "banner", id, `Updated banner "${banner.name}"`, user);
  return banner;
};

export const deleteBanner = async (id, user) => {
  const banner = await WebsiteBanner.findByIdAndDelete(id);
  if (!banner) throw new ApiError(404, "Banner not found");
  await audit("banner.deleted", "banner", id, `Deleted banner "${banner.name}"`, user);
  return banner;
};

/* ---------------- Testimonials ---------------- */

export const listTestimonials = async ({ status } = {}) => {
  const filter = {};
  if (status) filter.status = status;
  return Testimonial.find(filter).sort({ order: 1, createdAt: -1 }).lean();
};

export const createTestimonial = async (data, user) => {
  const t = await Testimonial.create({ ...data, createdBy: user?._id || null });
  await audit("testimonial.created", "testimonial", t._id, `Created testimonial for ${t.name}`, user);
  return t;
};

export const updateTestimonial = async (id, data, user) => {
  const t = await Testimonial.findByIdAndUpdate(id, { $set: { ...data, updatedBy: user?._id || null } }, { new: true });
  if (!t) throw new ApiError(404, "Testimonial not found");
  await audit("testimonial.updated", "testimonial", id, `Updated testimonial for ${t.name}`, user);
  return t;
};

export const deleteTestimonial = async (id, user) => {
  const t = await Testimonial.findByIdAndDelete(id);
  if (!t) throw new ApiError(404, "Testimonial not found");
  await audit("testimonial.deleted", "testimonial", id, `Deleted testimonial for ${t.name}`, user);
  return t;
};

/* ---------------- FAQs ---------------- */

export const listFaqs = async ({ page, status } = {}) => {
  const filter = {};
  if (page) filter.page = page;
  if (status) filter.status = status;
  return Faq.find(filter).sort({ order: 1, createdAt: -1 }).lean();
};

export const createFaq = async (data, user) => {
  const f = await Faq.create({ ...data, createdBy: user?._id || null });
  await audit("faq.created", "faq", f._id, `Created FAQ "${f.question}"`, user);
  return f;
};

export const updateFaq = async (id, data, user) => {
  const f = await Faq.findByIdAndUpdate(id, { $set: { ...data, updatedBy: user?._id || null } }, { new: true });
  if (!f) throw new ApiError(404, "FAQ not found");
  await audit("faq.updated", "faq", id, `Updated FAQ "${f.question}"`, user);
  return f;
};

export const deleteFaq = async (id, user) => {
  const f = await Faq.findByIdAndDelete(id);
  if (!f) throw new ApiError(404, "FAQ not found");
  await audit("faq.deleted", "faq", id, `Deleted FAQ "${f.question}"`, user);
  return f;
};

/* ---------------- Overview stats ---------------- */

export const cmsOverview = async () => {
  const [docs, banners, testimonials, faqs, media, recentRevisions, recentAudit] =
    await Promise.all([
      CmsDocument.find().select("key title draft published draftVersion publishedVersion publishedAt archived updatedAt").lean(),
      WebsiteBanner.find().select("name placement status isActive order").lean(),
      Testimonial.find().select("name status order").lean(),
      Faq.find().select("question page status order").lean(),
      MediaAsset.countDocuments({ status: "active" }),
      CmsRevision.find().sort({ createdAt: -1 }).limit(10).populate("createdBy", "name email").lean(),
      CmsAuditLog.find().sort({ createdAt: -1 }).limit(15).lean(),
    ]);

  const publishedDocs = docs.filter((d) => d.published != null && !d.archived);
  const draftDocs = docs.filter((d) => d.draft != null);

  return {
    pages: {
      total: docs.length,
      published: publishedDocs.length,
      drafts: draftDocs.length,
    },
    banners: {
      total: banners.length,
      published: banners.filter((b) => b.status === "published" && b.isActive).length,
    },
    testimonials: {
      total: testimonials.length,
      published: testimonials.filter((t) => t.status === "published").length,
    },
    faqs: {
      total: faqs.length,
      published: faqs.filter((f) => f.status === "published").length,
    },
    mediaAssets: media,
    recentRevisions,
    recentActivity: recentAudit,
  };
};
