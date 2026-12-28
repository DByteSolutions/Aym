import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import * as newsletterService from "../../services/newsletter.service.js";

export const subscribe = asyncHandler(async (req, res) => {
  const result = await newsletterService.subscribe(req.body);
  ApiResponse.success(res, {
    statusCode: result.alreadySubscribed ? 200 : 201,
    message: result.alreadySubscribed
      ? "You're already subscribed to our newsletter."
      : "Thanks for subscribing! You'll hear from us soon.",
    data: result,
  });
});

export const adminListSubscribers = asyncHandler(async (req, res) => {
  const result = await newsletterService.adminList({
    search: req.query.search,
    page: req.query.page,
    limit: req.query.limit,
  });
  ApiResponse.success(res, { data: result, message: "Subscribers fetched" });
});
