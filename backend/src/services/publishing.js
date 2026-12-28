import mongoose from "mongoose";
import { z } from "zod";
import defaults from "./content.json" with { type: "json" };
import { DEFAULT_CONTENT } from "./websiteContent.service.js";
import Media from "../models/MediaAsset.model.js";
import Course from "../models/Course.model.js";
import Legacy from "../models/WebsiteContent.model.js";
import Doc from "../models/CmsDocument.model.js";
import History from "../models/CmsRevision.model.js";
import Log from "../models/CmsAuditLog.model.js";
import ApiError from "../utils/ApiError.js";
const animation = {
  autoplay: true,
  interval: 3000,
  duration: 1800,
  mouse: true,
  parallax: true,
  swipe: true,
  keyboard: true,
  initial: 0,
  easing: "spatial",
};
const sections = Object.keys(DEFAULT_CONTENT.sections);
function home(source) {
  return {
    hero: {
      ...source.hero,
      animation,
      highlight: "",
      backgroundImage: "",
      primaryButtonVisible: true,
      secondaryButtonVisible: true,
      galleryItems: source.hero.galleryItems.map((item, i) => ({
        ...item,
        courseId: "",
        description: "",
        alt: item.title,
        visible: true,
        scene: i % 4,
        focalX: 50,
        focalY: 50,
      })),
    },
    homepage: {
      sections: sections.map((name) => ({
        name,
        visible: source.sections[name],
      })),
    },
  };
}
export const block = {
  id: "",
  heading: "",
  paragraph: "",
  image: "",
  alt: "",
  list: "",
  question: "",
  answer: "",
  label: "",
  href: "",
  embed: "",
};
const meta = {
  title: "",
  description: "",
  ogTitle: "",
  ogDescription: "",
  ogImage: "",
  canonical: "",
  noindex: false,
};
const routes = [
  "home",
  "about-us",
  "contact-us",
  "all-courses",
  "free-courses",
  "faq",
  "blog",
  "privacy-policy",
  "terms-of-service",
  "course",
];
const seo = {
  ...meta,
  pages: Object.fromEntries(routes.map((k) => [k, { ...meta }])),
};
for (const [key, value] of Object.entries(defaults))
  if (key.startsWith("page:")) value.blocks = [];
defaults.testimonials.testimonials = defaults.testimonials.testimonials.map(
  (x) => ({ ...x, visible: true, featured: false, courseId: "", video: "" }),
);
defaults.navigation.items = defaults.navigation.items.map((x) => ({
  ...x,
  children: [],
}));
export const templates = {
  ...defaults,
  ...home(DEFAULT_CONTENT),
  openingAnimation: {
    enabled: true,
    duration: 3300,
    refreshDuration: 1000,
    logo: "/aym-yoga-school-logo.png",
    backgroundColor: "#faf4e9",
    accentColor: "#bc8d5c",
    heading: "Authentic yoga. Ancient wisdom.",
    subheading: "RISHIKESH · INDIA",
    playbackMode: "once-per-session",
  },
  seo,
  banners: { items: [] },
  settings: { showNewsletter: true, showSocialLinks: true, showContact: true },
};
export const banner = {
  name: "",
  placement: "home",
  image: "",
  mobileImage: "",
  alt: "",
  heading: "",
  subheading: "",
  description: "",
  label: "",
  href: "",
  visible: false,
  start: "",
  end: "",
};
const safe = (s) => !/[<>]|^\s*(javascript|data|vbscript):/i.test(s);
const url = (s) =>
  !s ||
  (process.env.NODE_ENV !== "production" &&
    /^http:\/\/localhost:\d+\/api\/v1\/content\/media\/[a-f0-9]{24}$/.test(
      s,
    )) ||
  (!/[\s\\]/.test(s) &&
    (/^\/(?!\/)/.test(s) ||
      (/^https:\/\//.test(s) && URL.canParse(s) && !new URL(s).username)));
function shape(v, k = "") {
  if (Array.isArray(v))
    return z
      .array(
        shape(
          v[0] ??
            (k === "blocks"
              ? block
              : k === "children"
                ? { label: "", href: "", visible: true }
                : banner),
        ),
      )
      .max(200);
  if (typeof v === "object")
    return z.strictObject(
      Object.fromEntries(
        Object.entries(v).map(([key, val]) => [key, shape(val, key)]),
      ),
    );
  if (typeof v === "boolean") return z.boolean();
  if (typeof v === "number")
    return z
      .int()
      .min(k === "rating" ? 1 : 0)
      .max({ rating: 5, scene: 3, focalX: 100, focalY: 100 }[k] ?? 1000000);
  let t = z.string().max(12000).refine(safe);
  if (
    /^(href|src|poster)\d*$|link$|image$|^(backgroundImage|logo|favicon|facebook|twitter|youtube|linkedin|instagram)$/i.test(
      k,
    )
  )
    t = t.refine(url);
  if (k === "embed")
    t = t.refine(
      (s) =>
        !s ||
        /^https:\/\/(www\.youtube-nocookie\.com\/embed\/[a-zA-Z0-9_-]{11}|player\.vimeo\.com\/video\/\d+)$/.test(
          s,
        ),
    );
  if (k === "placement" || k === "page")
    t = t.refine((s) => [...routes, "wishlist"].includes(s));
  if (k === "video") t = t.refine(url);
  if (k === "courseId") t = t.refine((s) => !s || /^[a-f0-9]{24}$/.test(s));
  if (k === "canonical")
    t = t.refine(
      (s) => !s || (url(s) && s.startsWith("https://") && !s.includes("#")),
    );
  if (k === "mapEmbedUrl")
    t = t.startsWith("https://www.google.com/maps/embed?");
  if (
    [
      "name",
      "headline",
      "question",
      "answer",
      "image",
      "id",
      "quote",
      "title",
      "label",
    ].includes(k) &&
    v
  )
    t = t.trim().min(1);
  return t;
}
const schemas = new Map(
  Object.entries(templates).map(([key, v]) => [key, shape(v)]),
);
export function validate(key, input) {
  const normalized = structuredClone(input);
  if (key.startsWith("page:") && normalized && typeof normalized === "object")
    normalized.blocks ??= [];
  if (key === "hero" && normalized && typeof normalized === "object") {
    normalized.backgroundImage ??= "";
    normalized.primaryButtonVisible ??= true;
    normalized.secondaryButtonVisible ??= true;
    if (Array.isArray(normalized.galleryItems))
      normalized.galleryItems = normalized.galleryItems.map((x) => ({
        description: "",
        courseId: "",
        ...x,
      }));
  }
  if (key === "testimonials" && Array.isArray(normalized?.testimonials))
    normalized.testimonials = normalized.testimonials.map((x) => ({
      visible: true,
      featured: false,
      courseId: "",
      video: "",
      ...x,
    }));
  if (key === "certifications" && Array.isArray(normalized?.certifications))
    normalized.certifications = normalized.certifications.map((x) => ({
      courseSlug: "",
      ...x,
    }));
  if (key === "navigation" && Array.isArray(normalized?.items))
    normalized.items = normalized.items.map((x) => ({ children: [], ...x }));
  if (key === "openingAnimation" && normalized && typeof normalized === "object")
    normalized.refreshDuration ??= 1000;
  const result = schemas.get(key)?.safeParse(normalized);
  if (!result?.success)
    throw new ApiError(
      400,
      "Invalid field " + (result?.error.issues[0].path.join(".") ?? key),
    );
  const d = result.data;
  if (
    key === "homepage" &&
    JSON.stringify(d.sections.map((x) => x.name).sort()) !==
      JSON.stringify([...sections].sort())
  )
    throw new ApiError(400, "Keep each section once");
  if (key === "hero") {
    const a = d.animation;
    if (
      a.duration < 100 ||
      a.duration > 5000 ||
      a.interval < 1000 ||
      a.interval > 60000 ||
      a.duration >= a.interval ||
      !["spatial", "linear", "ease-in-out"].includes(a.easing) ||
      a.initial >= Math.max(1, d.galleryItems.filter((x) => x.visible).length)
    )
      throw new ApiError(
        400,
        "Invalid gallery timing, easing or initial position",
      );
  }
  if (key === "openingAnimation") {
    if (d.duration < 500 || d.duration > 10000)
      throw new ApiError(400, "Animation duration must be between 500ms and 10000ms");
    if (d.refreshDuration < 500 || d.refreshDuration > 10000)
      throw new ApiError(400, "Refresh duration must be between 500ms and 10000ms");
    if (!["once-per-session", "every-visit"].includes(d.playbackMode))
      throw new ApiError(400, "Invalid playback mode");
  }
  if (key === "banners")
    for (const b of d.items)
      if (
        !b.name.trim() ||
        !b.image ||
        [b.start, b.end].some((v) => v && !Number.isFinite(Date.parse(v))) ||
        (b.start && b.end && Date.parse(b.start) >= Date.parse(b.end))
      )
        throw new ApiError(400, "Check banner name, image and dates");
  for (const [k, v] of Object.entries(d))
    if (Array.isArray(v)) {
      if (["instructors", "testimonials"].includes(k) && !v.length)
        throw new ApiError(400, "Hide this section from Homepage instead");
      if (v.some((x) => x.id) && new Set(v.map((x) => x.id)).size !== v.length)
        throw new ApiError(400, "Duplicate IDs");
    }
  return d;
}
export async function mutate(key, action, body, user, session) {
  if (!schemas.has(key)) throw new ApiError(404, "Unknown document");
  let doc = await Doc.findOne({ key }).session(session);
  if (action === "seed" && doc) return;
  if (!doc && !["draft", "seed"].includes(action))
    throw new ApiError(404, "Save a draft first");
  doc ??= new Doc({ key, title: key });
  if (doc.draftVersion !== body.expected)
    throw new ApiError(409, "Content changed. Reload before saving.");
  let value = body.data;
  if (action === "restore")
    value = (
      await History.findOne({ docKey: key, version: body.version }).session(
        session,
      )
    )?.snapshot?.draft;
  if (action === "publish" || action === "archive") value = doc.draft;
  doc.draft = validate(key, value);
  const rows =
    doc.draft.galleryItems ?? doc.draft.testimonials ?? doc.draft.items ?? [];
  for (const item of rows)
    if (item.courseId) {
      const course = await Course.findOne(
        { _id: item.courseId, status: "active" },
        "slug title",
      ).session(session);
      if (!course) throw new ApiError(400, "Choose an active course");
      if (key === "hero") item.href = "/course/" + course.slug;
      if (key === "testimonials") item.course = course.title;
    }
  doc.draftVersion++;
  doc.updatedBy = user?._id;
  if (["publish", "seed"].includes(action)) {
    doc.published = doc.draft;
    doc.publishedVersion = doc.draftVersion;
    doc.archived = false;
    doc.publishedAt = new Date();
    doc.publishedBy = user?._id;
  }
  if (action === "archive") {
    doc.published = null;
    doc.archived = true;
  }
  if (["archive", "publish", "seed"].includes(action)) {
    // Both publication and archival touch the asset to serialize concurrent changes.
    await Media.updateMany(
      { publishedIn: key },
      { $pull: { publishedIn: key } },
      { session },
    );
    const ids = new Set(
      Array.from(
        JSON.stringify(doc.published).matchAll(
          /\/api\/v1\/content\/media\/([a-f0-9]{24})/g,
        ),
        (m) => m[1],
      ),
    );
    for (const id of ids) {
      const asset = await Media.findOneAndUpdate(
        { _id: id, status: "active" },
        { $addToSet: { publishedIn: key } },
        { session },
      );
      if (!asset)
        throw new ApiError(
          409,
          "Replace the missing or archived media before publishing",
        );
    }
  }
  await doc.save({ session });
  const summary = String(body.summary || action).slice(0, 300);
  await new History({
    docKey: key,
    version: doc.draftVersion,
    action: action === "seed" ? "publish" : action,
    snapshot: { draft: doc.draft, published: doc.published },
    summary,
    createdBy: user?._id,
  }).save({ session });
  await new Log({
    actor: user?._id,
    action,
    entityType: "document",
    entityId: key,
    summary,
  }).save({ session });
  return doc;
}
export async function seed() {
  const old = await Legacy.findOne({ key: "homepage" }).lean();
  const initial = { ...templates, ...home(old ?? DEFAULT_CONTENT) };
  return mongoose.connection.transaction(async (session) => {
    for (const [key, data] of Object.entries(initial)) {
      await mutate(key, "seed", { expected: 0, data }, null, session);
    }
  });
}
export async function published() {
  const docs = await Doc.find(
    { archived: false, published: { $ne: null } },
    "key published",
  ).lean();
  const site = {};
  for (const { key, published } of docs) {
    if (!schemas.has(key)) continue;
    let d;
    try {
      d = validate(key, published);
    } catch {
      console.error("Invalid published CMS record", key);
      continue;
    }
    for (const k of ["items", "galleryItems", "testimonials"])
      if (d[k])
        d[k] = d[k].filter(
          (x) =>
            x.visible !== false &&
            (!x.start || Date.parse(x.start) <= Date.now()) &&
            (!x.end || Date.parse(x.end) > Date.now()),
        );
    if (key === "navigation")
      for (const item of d.items)
        item.children = item.children.filter((c) => c.visible);
    if (key === "testimonials")
      d.testimonials.sort((a, b) => Number(b.featured) - Number(a.featured));
    site[key] = d;
  }
  return site;
}
