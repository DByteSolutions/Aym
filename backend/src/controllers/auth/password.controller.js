import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import * as authService from "../../services/auth.service.js";

export const forgotPassword = asyncHandler(async (req, res) => {
  await authService.sendPasswordResetOtp(req.body.email);
  // Always return success to avoid revealing whether the email exists
  ApiResponse.success(res, {
    message: "If an account exists for this email, a reset code has been sent",
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { email, otp, password } = req.body;
  await authService.resetPassword(email, otp, password);
  ApiResponse.success(res, { message: "Password updated successfully" });
});
