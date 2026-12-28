import { Router } from "express";
import mongoose from "mongoose";
import auth from "../middlewares/auth.middleware.js";
import role from "../middlewares/role.middleware.js";
import env from "../config/env.js";
import ApiError from "../utils/ApiError.js";
import Course from "../models/Course.model.js";
import { templates, banner, block, mutate } from "../services/publishing.js";
import Doc from "../models/CmsDocument.model.js";
import Log from "../models/CmsAuditLog.model.js";
import Media from "../models/MediaAsset.model.js";
import { listRevisions, listDocuments } from "../services/cms.service.js";
const r = Router();
function check(req, permission) {
  const p = req.user.cmsPermissions;
  if (p && !p.includes("CMS_" + permission))
    throw new ApiError(403, "Missing CMS_" + permission);
}
r.use(auth, role("admin"), (req, res, next) => {
  check(req, "VIEW");
  if (
    req.method !== "GET" &&
    req.get("origin") !== new URL(env.clientUrl).origin
  )
    throw new ApiError(403, "Invalid origin");
  res.set("Cache-Control", "private, no-store");
  next();
});
r.get("/overview", async (req, res) => {
  const documents = await listDocuments();
  const pages = documents.filter(
    (x) => x.key.startsWith("page:") || x.key === "homepage",
  );
  const banners = await Doc.findOne({ key: "banners" }).lean();
  const activity =
    !req.user.cmsPermissions ||
    req.user.cmsPermissions.includes("CMS_HISTORY_VIEW")
      ? await Log.find({ action: "publish" })
          .sort({ createdAt: -1 })
          .limit(6)
          .lean()
      : [];
  res.json({
    data: {
      activity,
      documents,
      stats: {
        pages: pages.length,
        published: pages.filter((x) => x.hasPublished).length,
        drafts: pages.filter(
          (x) => x.draftVersion !== x.publishedVersion && !x.archived,
        ).length,
        banners: banners?.published?.items.length ?? 0,
        media: await Media.countDocuments({ status: "active" }),
      },
      keys: Object.keys(templates),
    },
  });
});
r.get("/audit-logs", async (req, res) => {
  check(req, "HISTORY_VIEW");
  res.json({
    data: await Log.find().sort({ createdAt: -1 }).limit(100).lean(),
  });
});
r.get("/documents/:key/revisions", async (req, res) => {
  check(req, "HISTORY_VIEW");
  res.json({ data: await listRevisions(req.params.key) });
});
r.get("/documents/:key", async (req, res) => {
  const key = req.params.key;
  if (!Object.hasOwn(templates, key)) throw new ApiError(404, "Unknown key");
  const doc = await Doc.findOne({ key }).lean();
  if (doc?.draft) doc.draft = validate(key, doc.draft);
  res.json({
    data: { draftVersion: 0, draft: templates[key], ...doc },
    template: templates[key],
    banner,
    block,
    courses: await Course.find({ status: "active" }, "title slug")
      .sort({ title: 1 })
      .lean(),
  });
});
for (const action of ["draft", "publish", "archive", "restore"]) {
  r[action === "draft" ? "put" : "post"](
    "/documents/:key" + (action === "draft" ? "" : "/" + action),
    async (req, res) => {
      const key = req.params.key;
      check(
        req,
        action === "draft"
          ? req.body.expected === 0
            ? "CREATE"
            : "EDIT"
          : action === "archive"
            ? "DELETE"
            : action.toUpperCase(),
      );
      if (["navigation", "footer", "contact", "seo", "settings"].includes(key))
        check(req, "SETTINGS_MANAGE");
      if (action === "restore") check(req, "HISTORY_VIEW");
      if (action === "restore" && !Number.isInteger(req.body.version))
        throw new ApiError(400, "Invalid version");
      const data = await mongoose.connection.transaction((s) =>
        mutate(key, action, req.body, req.user, s),
      );
      res.json({ data });
    },
  );
}
export default r;
import sharp from "sharp";
import {
  uploadImage,
  uploadDocument,
  cleanupTempFile,
} from "../middlewares/upload.middleware.js";
import { uploadToS3 } from "../services/upload.service.js";
import { awsConfigured } from "../config/aws.js";
import { writeFile } from "node:fs/promises";
r.get("/media", async (req, res) => {
  const docs = await Doc.find(
    { published: { $ne: null } },
    "key published",
  ).lean();
  const courses = await Course.find(
    { status: { $ne: "archived" } },
    "title slug thumbnail heroImage galleryImages",
  ).lean();
  const filter = { status: "active" };
  if (typeof req.query.folder === "string" && req.query.folder.trim() && req.query.folder !== "all") {
    filter.folder = req.query.folder.trim();
  }
  const assets = await Media.find(filter)
    .sort({ createdAt: -1 })
    .limit(500)
    .lean();
  res.json({
    data: assets.map((a) => ({
      ...a,
      usage: [
        ...docs
          .filter((d) => JSON.stringify(d.published).includes(a.url))
          .map((d) => d.key),
        ...courses
          .filter(
            (c) =>
              c.thumbnail === a.url ||
              c.heroImage === a.url ||
              (Array.isArray(c.galleryImages) && c.galleryImages.includes(a.url)),
          )
          .map((c) => `course:${c.slug || c._id}`),
      ],
    })),
  });
});
r.use("/media", (req, res, next) => {
  check(req, "MEDIA_MANAGE");
  next();
});
r.post("/media/upload-image", uploadImage, async (req, res) => {
  const f = req.file;
  try {
    if (!f) throw new ApiError(400, "Select an image");
    if (env.isProd && (!awsConfigured() || !process.env.CMS_API_ORIGIN))
      throw new ApiError(503, "Configure S3 and CMS_API_ORIGIN");
    const img = sharp(f.path, { limitInputPixels: 40000000 });
    const info = await img.metadata().catch(() => null);
    const format = f.originalname
      .split(".")
      .pop()
      .toLowerCase()
      .replace(/^jpg$/, "jpeg");
    if (
      !["jpeg", "png", "webp", "avif"].includes(format) ||
      f.mimetype !== "image/" + format ||
      info?.format !== (format === "avif" ? "heif" : format)
    )
      throw new ApiError(400, "Image format mismatch");
    const { data, info: meta } = await img
      .rotate()
      .resize({ width: 2600, withoutEnlargement: true })
      .webp({ quality: 90 })
      .toBuffer({ resolveWithObject: true });
    await writeFile(f.path, data);
    const stored = await uploadToS3({
      file: { ...f, originalname: "image.webp", mimetype: "image/webp" },
      kind: "image",
      folder: "cms",
    });
    const asset = new Media({
      key: stored.key,
      filename: f.originalname,
      mimeType: "image/webp",
      size: data.length,
      width: meta.width,
      height: meta.height,
      alt: typeof req.body?.alt === "string" ? req.body.alt.slice(0, 300) : "",
      folder:
        typeof req.body?.folder === "string" && req.body.folder.trim()
          ? req.body.folder.trim().slice(0, 100)
          : "cms",
      uploadedBy: req.user.id,
    });
    asset.url =
      (process.env.CMS_API_ORIGIN || "http://localhost:" + env.port) +
      "/api/v1/content/media/" +
      asset.id;
    await mongoose.connection.transaction(async (session) => {
      await asset.save({ session });
      await new Log({
        actor: req.user.id,
        action: "upload",
        entityType: "media",
        entityId: asset.id,
        summary: asset.filename,
      }).save({ session });
    });
    res.json({ data: asset });
  } finally {
    cleanupTempFile(f);
  }
});
r.post("/media/upload-document", uploadDocument, async (req, res) => {
  const f = req.file;
  try {
    if (!f) throw new ApiError(400, "Select a document");
    if (env.isProd && (!awsConfigured() || !process.env.CMS_API_ORIGIN))
      throw new ApiError(503, "Configure S3 and CMS_API_ORIGIN");
    const stored = await uploadToS3({
      file: f,
      kind: "document",
      folder: "cms-docs",
    });
    const asset = new Media({
      key: stored.key,
      filename: f.originalname,
      mimeType: f.mimetype || "application/octet-stream",
      size: f.size || 0,
      alt: typeof req.body?.alt === "string" ? req.body.alt.slice(0, 300) : "",
      folder:
        typeof req.body?.folder === "string" && req.body.folder.trim()
          ? req.body.folder.trim().slice(0, 100)
          : "documents",
      uploadedBy: req.user.id,
    });
    asset.url =
      (process.env.CMS_API_ORIGIN || "http://localhost:" + env.port) +
      "/api/v1/content/media/" +
      asset.id;
    await mongoose.connection.transaction(async (session) => {
      await asset.save({ session });
      await new Log({
        actor: req.user.id,
        action: "upload",
        entityType: "media",
        entityId: asset.id,
        summary: asset.filename,
      }).save({ session });
    });
    res.json({ data: asset });
  } finally {
    cleanupTempFile(f);
  }
});
r.route("/media/:id").patch(editAsset).delete(editAsset);
async function editAsset(req, res) {
  const data = await mongoose.connection.transaction(async (session) => {
    const a = await Media.findById(req.params.id).session(session);
    if (!a) throw new ApiError(404, "Asset missing");
    if (req.method === "DELETE") {
      const docs = await Doc.find({ published: { $ne: null } }, "published")
        .session(session)
        .lean();
      if (docs.some((d) => JSON.stringify(d.published).includes(a.url)))
        throw new ApiError(409, "Image is in use");
      const usedInCourses = await Course.exists({
        status: { $ne: "archived" },
        $or: [
          { thumbnail: a.url },
          { heroImage: a.url },
          { galleryImages: a.url },
        ],
      }).session(session);
      if (usedInCourses) throw new ApiError(409, "Image is in use by a course");
      a.status = "archived";
    } else
      for (const k of ["filename", "alt", "folder"])
        if (typeof req.body[k] === "string") a[k] = req.body[k].slice(0, 300);
    await a.save({ session });
    await new Log({
      actor: req.user.id,
      action: req.method === "DELETE" ? "archive" : "edit",
      entityType: "media",
      entityId: a.id,
      summary: a.filename,
    }).save({ session });
    return a;
  });
  res.json({ data });
}
import { validate } from "../services/publishing.js";
r.post("/documents/:key/preview", (req, res) => {
  const data = validate(req.params.key, req.body.data);
  for (const k of ["items", "galleryItems", "testimonials"])
    if (data[k]) data[k] = data[k].filter((x) => x.visible !== false);
  res.json({ data });
});
