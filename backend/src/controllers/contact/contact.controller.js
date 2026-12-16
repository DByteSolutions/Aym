import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import * as contactService from "../../services/contact.service.js";

export const submitContact = asyncHandler(async (req, res) => {
  await contactService.submit(req.body);
  ApiResponse.success(res, {
    statusCode: 201,
    message: "Message received. We'll get back to you soon.",
  });
});

// Admin
export const adminListContacts = asyncHandler(async (req, res) => {
  const result = await contactService.adminList({
    status: req.query.status,
    search: req.query.search,
    page: req.query.page,
    limit: req.query.limit,
  });
  ApiResponse.success(res, { data: result, message: "Messages fetched" });
});

export const adminUpdateContactStatus = asyncHandler(async (req, res) => {
  const msg = await contactService.adminUpdateStatus(req.params.id, req.body.status);
  if (!msg) return ApiResponse.success(res, { statusCode: 404, message: "Message not found" });
  ApiResponse.success(res, { data: msg, message: "Status updated" });
});
