import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import * as paymentService from "../../services/payment.service.js";

export const createRazorpayOrder = asyncHandler(async (req, res) => {
  const data = await paymentService.createRazorpayOrder(req.user._id, req.body);
  ApiResponse.success(res, { message: "Order created", data });
});

export const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const data = await paymentService.verifyRazorpayPayment(req.user._id, req.body);
  ApiResponse.success(res, { message: "Payment verified", data });
});

export const createStripeIntent = asyncHandler(async (req, res) => {
  const data = await paymentService.createStripeIntent(req.user._id, req.body);
  ApiResponse.success(res, { message: "Payment intent created", data });
});

export const confirmStripePayment = asyncHandler(async (req, res) => {
  const data = await paymentService.confirmStripePayment(req.user._id, req.body.paymentIntentId);
  ApiResponse.success(res, { message: "Payment confirmed", data });
});

export const myPayments = asyncHandler(async (req, res) => {
  const payments = await paymentService.myPayments(req.user._id);
  ApiResponse.success(res, { data: { payments }, message: "Payments fetched" });
});
