import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import * as recordedClassService from "../../services/recordedClass.service.js";

// Public
export const listRecordedClasses = asyncHandler(async (req, res) => {
  const { search, page, limit } = req.query;
  const result = await recordedClassService.listPublished({ search, page, limit });
  ApiResponse.success(res, { data: result, message: "Recorded classes fetched" });
});

export const getRecordedClass = asyncHandler(async (req, res) => {
  const item = await recordedClassService.getBySlugOrId(req.params.idOrSlug);
  ApiResponse.success(res, { data: item, message: "Recorded class fetched" });
});

// Admin
export const adminListRecordedClasses = asyncHandler(async (req, res) => {
  const items = await recordedClassService.adminList({ status: req.query.status, search: req.query.search });
  ApiResponse.success(res, { data: { recordedClasses: items }, message: "Recorded classes fetched" });
});

export const adminGetRecordedClass = asyncHandler(async (req, res) => {
  const item = await recordedClassService.adminGet(req.params.id);
  ApiResponse.success(res, { data: item, message: "Recorded class fetched" });
});

export const adminCreateRecordedClass = asyncHandler(async (req, res) => {
  const item = await recordedClassService.adminCreate(req.body, req.user._id);
  ApiResponse.success(res, { statusCode: 201, data: item, message: "Recorded class created" });
});

export const adminUpdateRecordedClass = asyncHandler(async (req, res) => {
  const item = await recordedClassService.adminUpdate(req.params.id, req.body);
  ApiResponse.success(res, { data: item, message: "Recorded class updated" });
});

export const adminDeleteRecordedClass = asyncHandler(async (req, res) => {
  await recordedClassService.adminDelete(req.params.id);
  ApiResponse.success(res, { message: "Recorded class deleted" });
});
