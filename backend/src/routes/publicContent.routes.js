import { Router } from "express";
import { published } from "../services/publishing.js";
import { getHomepageContent } from "../services/websiteContent.service.js";
import Testimonial from "../models/Testimonial.model.js";
const router = Router();
router.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});
router.get("/site", async (req, res) => res.json({ data: await published() }));
router.get("/homepage", async (req, res) => {
  const site = await published();
  const legacy = await getHomepageContent();
  res.json({
    data: {
      hero: site.hero ?? legacy.hero,
      sections: legacy.sections,
      order: site.homepage?.sections,
    },
  });
});
// Published testimonials for the public homepage "Student Stories" carousel
router.get("/testimonials", async (req, res) => {
  const items = await Testimonial.find({ status: "published" })
    .sort({ order: 1, createdAt: 1 })
    .limit(50)
    .lean();
  res.json({
    data: items.map((t) => ({
      id: String(t._id),
      name: t.name,
      photo: t.photo || "",
      quote: t.quote,
      rating: t.rating,
      location: t.location || "",
      course: t.course || "",
      videoUrl: t.videoUrl || "",
    })),
  });
});
router.get("/doc/:key", async (req, res) => {
  const site = await published();
  res.json({
    data: Object.hasOwn(site, req.params.key) ? site[req.params.key] : null,
  });
});
import auth from "../middlewares/auth.middleware.js";
import { fileURLToPath } from "node:url";
import { awsConfigured } from "../config/aws.js";
import env from "../config/env.js";
import Media from "../models/MediaAsset.model.js";
import { resolveMediaUrl } from "../services/upload.service.js";
router.get("/media/:id", async (req, res) => {
  const a = await Media.findById(req.params.id);
  if (!a || !/^cms\/[\w-]+\.webp$/.test(a.key)) return res.sendStatus(404);
  if (a.status !== "active") return res.sendStatus(404);
  if (!a.publishedIn.length) {
    await new Promise((resolve, reject) =>
      auth(req, res, (error) => (error ? reject(error) : resolve())),
    );
    if (
      req.user.role !== "admin" ||
      (req.user.cmsPermissions && !req.user.cmsPermissions.includes("CMS_VIEW"))
    )
      return res.sendStatus(403);
  }
  res.set("Cross-Origin-Resource-Policy", "cross-origin");
  if (!awsConfigured() && !env.isProd)
    return res.sendFile(
      fileURLToPath(new URL("../../uploads/" + a.key, import.meta.url)),
    );
  if (!awsConfigured()) return res.sendStatus(503);
  res.redirect((await resolveMediaUrl(a.key, { kind: "image" })).url);
});

export default router;
