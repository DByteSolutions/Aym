import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import ApiError from "../../utils/ApiError.js";
import RevokedAccess from "../../models/RevokedAccess.model.js";
import { signToken, verifyToken, hashToken } from "../../utils/generateToken.js";
import env from "../../config/env.js";
import * as authService from "../../services/auth.service.js";

const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days access token
const REFRESH_MAX_AGE = 30 * 24 * 60 * 60 * 1000; // 30 days refresh token
const REFRESH_COOKIE = "aym_refresh";

const cookieOpts = (maxAge) => ({
  httpOnly: true,
  sameSite: "lax",
  secure: env.isProd,
  maxAge,
  path: "/",
});

export const setAuthCookie = async (res, user) => {
  const token = signToken({ id: user._id.toString(), role: user.role });
  const refreshToken = await authService.issueRefreshToken(user);
  res.cookie(env.cookie.name, token, cookieOpts(COOKIE_MAX_AGE));
  res.cookie(REFRESH_COOKIE, refreshToken, cookieOpts(REFRESH_MAX_AGE));
};

export const sendOtp = asyncHandler(async (req, res) => {
  await authService.sendSignupOtp(req.body.email);
  ApiResponse.success(res, {
    message: "Verification code sent to your email",
    data: { email: req.body.email },
  });
});

export const verifyOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  await authService.verifySignupOtp(email, otp);
  ApiResponse.success(res, { message: "Email verified successfully" });
});

export const signup = asyncHandler(async (req, res) => {
  const { confirmPassword, ...data } = req.body;
  const user = await authService.registerUser(data);
  ApiResponse.success(res, {
    statusCode: 201,
    message: "Account created successfully",
    data: { user: user.toPublicJSON() },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await authService.loginUser(email, password);
  await setAuthCookie(res, user);
  ApiResponse.success(res, {
    message: "Logged in successfully",
    data: { user: user.toPublicJSON() },
  });
});

export const me = asyncHandler(async (req, res) => {
  ApiResponse.success(res, {
    data: { user: req.user.toPublicJSON() },
  });
});

export const logout = asyncHandler(async (req, res) => {
  const access = req.cookies?.[env.cookie.name];
  let expiration;
  try {
    expiration = verifyToken(access).exp;
  } catch {
    // An expired access cookie must not prevent refresh revocation.
  }
  if (expiration) {
    await RevokedAccess.updateOne({ _id: hashToken(access) },
      { expiresAt: new Date(expiration * 1000) }, { upsert: true });
  }
  const refreshToken = req.cookies?.[REFRESH_COOKIE];
  if (refreshToken) await authService.revokeRefreshToken(refreshToken);
  res.clearCookie("aym_social", { path: "/api/v1/auth/social" });
  res.clearCookie(env.cookie.name, { path: "/" });
  res.clearCookie(REFRESH_COOKIE, { path: "/" });
  ApiResponse.success(res, { message: "Logged out successfully" });
});

// Public: rotate the refresh cookie into a fresh access + refresh pair
export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) throw new ApiError(401, "No refresh token");

  const user = await authService.rotateRefreshToken(token);
  await setAuthCookie(res, user);
  ApiResponse.success(res, {
    message: "Session refreshed",
    data: { user: user.toPublicJSON() },
  });
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile(req.user._id, req.body);
  ApiResponse.success(res, { data: { user }, message: "Profile updated" });
});

export const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user._id, req.body.currentPassword, req.body.newPassword);
  ApiResponse.success(res, { message: "Password changed successfully" });
});
