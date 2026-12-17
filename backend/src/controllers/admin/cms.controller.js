import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import * as cms from "../../services/cms.service.js";

/* ---------- CMS documents (pages, sections, settings, nav) ---------- */

export const listDocuments = asyncHandler(async (req, res) => {
  ApiResponse.success(res, { data: await cms.listDocuments() });
});

export const getDocument = asyncHandler(async (req, res) => {
  ApiResponse.success(res, { data: await cms.getDocument(req.params.key) });
});

export const saveDraft = asyncHandler(async (req, res) => {
  const { title, data, summary } = req.body || {};
  const doc = await cms.saveDraft(req.params.key, { title, data, summary }, req.user);
  ApiResponse.success(res, { message: "Draft saved", data: doc });
});

export const publishDocument = asyncHandler(async (req, res) => {
  const doc = await cms.publishDocument(req.params.key, req.user);
  ApiResponse.success(res, { message: "Content published", data: doc });
});

export const archiveDocument = asyncHandler(async (req, res) => {
  const doc = await cms.archiveDocument(req.params.key, req.user);
  ApiResponse.success(res, { message: "Content archived", data: doc });
});

export const restoreRevision = asyncHandler(async (req, res) => {
  const doc = await cms.restoreRevision(req.params.key, Number(req.body?.version), req.user);
  ApiResponse.success(res, { message: "Revision restored as draft", data: doc });
});

export const listRevisions = asyncHandler(async (req, res) => {
  ApiResponse.success(res, { data: await cms.listRevisions(req.params.key) });
});

export const overview = asyncHandler(async (req, res) => {
  ApiResponse.success(res, { data: await cms.cmsOverview() });
});

/* ---------- Media library ---------- */

export const listMedia = asyncHandler(async (req, res) => {
  ApiResponse.success(res, {
    data: await cms.listMedia({
      kind: req.query.kind,
      folder: req.query.folder,
      q: req.query.q,
      status: req.query.status,
    }),
  });
});

export const registerMedia = asyncHandler(async (req, res) => {
  ApiResponse.success(res, {
    statusCode: 201,
    message: "Media registered",
    data: await cms.registerMedia(req.body, req.user),
  });
});

export const updateMedia = asyncHandler(async (req, res) => {
  ApiResponse.success(res, { data: await cms.updateMedia(req.params.id, req.body, req.user) });
});

export const deleteMedia = asyncHandler(async (req, res) => {
  ApiResponse.success(res, { message: "Media archived", data: await cms.deleteMedia(req.params.id, req.user) });
});

/* ---------- Banners ---------- */

export const listBanners = asyncHandler(async (req, res) => {
  ApiResponse.success(res, {
    data: await cms.listBanners({ placement: req.query.placement, status: req.query.status }),
  });
});

export const createBanner = asyncHandler(async (req, res) => {
  ApiResponse.success(res, {
    statusCode: 201,
    message: "Banner created",
    data: await cms.createBanner(req.body, req.user),
  });
});

export const updateBanner = asyncHandler(async (req, res) => {
  ApiResponse.success(res, { data: await cms.updateBanner(req.params.id, req.body, req.user) });
});

export const deleteBanner = asyncHandler(async (req, res) => {
  ApiResponse.success(res, { message: "Banner deleted", data: await cms.deleteBanner(req.params.id, req.user) });
});

/* ---------- Testimonials ---------- */

export const listTestimonials = asyncHandler(async (req, res) => {
  ApiResponse.success(res, { data: await cms.listTestimonials({ status: req.query.status }) });
});

export const createTestimonial = asyncHandler(async (req, res) => {
  ApiResponse.success(res, {
    statusCode: 201,
    message: "Testimonial created",
    data: await cms.createTestimonial(req.body, req.user),
  });
});

export const updateTestimonial = asyncHandler(async (req, res) => {
  ApiResponse.success(res, { data: await cms.updateTestimonial(req.params.id, req.body, req.user) });
});

export const deleteTestimonial = asyncHandler(async (req, res) => {
  ApiResponse.success(res, { message: "Testimonial deleted", data: await cms.deleteTestimonial(req.params.id, req.user) });
});

/* ---------- FAQs ---------- */

export const listFaqs = asyncHandler(async (req, res) => {
  ApiResponse.success(res, { data: await cms.listFaqs({ page: req.query.page, status: req.query.status }) });
});

export const createFaq = asyncHandler(async (req, res) => {
  ApiResponse.success(res, {
    statusCode: 201,
    message: "FAQ created",
    data: await cms.createFaq(req.body, req.user),
  });
});

export const updateFaq = asyncHandler(async (req, res) => {
  ApiResponse.success(res, { data: await cms.updateFaq(req.params.id, req.body, req.user) });
});

export const deleteFaq = asyncHandler(async (req, res) => {
  ApiResponse.success(res, { message: "FAQ deleted", data: await cms.deleteFaq(req.params.id, req.user) });
});
