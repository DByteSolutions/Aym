import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import * as paymentPolicyService from "../../services/paymentPolicy.service.js";

export const listPolicies = asyncHandler(async (req, res) => {
  const policies = await paymentPolicyService.listPolicies({
    activeOnly: req.query.activeOnly === "true",
  });
  ApiResponse.success(res, { data: { policies } });
});

export const getPolicy = asyncHandler(async (req, res) => {
  const policy = await paymentPolicyService.getPolicy(req.params.id);
  ApiResponse.success(res, { data: { policy } });
});

export const createPolicy = asyncHandler(async (req, res) => {
  const policy = await paymentPolicyService.createPolicy(req.body, req.user?.id);
  ApiResponse.success(res, { statusCode: 201, message: "Payment policy created", data: { policy } });
});

export const updatePolicy = asyncHandler(async (req, res) => {
  const policy = await paymentPolicyService.updatePolicy(req.params.id, req.body, req.user?.id);
  ApiResponse.success(res, { message: "Payment policy updated", data: { policy } });
});

export const deletePolicy = asyncHandler(async (req, res) => {
  await paymentPolicyService.deletePolicy(req.params.id, req.user?.id);
  ApiResponse.success(res, { message: "Payment policy deleted" });
});
