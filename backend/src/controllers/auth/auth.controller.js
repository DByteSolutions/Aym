import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import ApiError from "../../utils/ApiError.js";
import RevokedAccess from "../../models/RevokedAccess.model.js";
import { signToken, verifyToken, hashToken } from "../../utils/generateToken.js";
import env from "../../config/env.js";
import * as authService from "../../services/auth.service.js";
import { sendMail, sendOtpEmail, sendWelcomeEmail } from "../../services/email.service.js";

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

// Dev-only helper to test email/OTP delivery without going through signup.
// Disabled in production.
export const devTestEmail = asyncHandler(async (req, res) => {
  if (env.isProd) throw new ApiError(404, "Route not found");
  const { email, type = "test" } = req.body || {};
  if (!email || typeof email !== "string" || !email.includes("@")) {
    throw new ApiError(400, "A valid email is required");
  }
  if (type === "otp") {
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    await sendOtpEmail(email, otp, "signup");
    ApiResponse.success(res, { message: "Test OTP email triggered", data: { email, otp } });
    return;
  }
  await sendMail({
    to: email,
    subject: "AYM Yoga School — Test Email",
    text: "This is a test email from the AYM Yoga School backend.",
    html: `<div style="font-family:Arial,sans-serif"><h2>AYM Yoga School</h2><p>This is a <strong>test email</strong> from the backend.</p></div>`,
  });
  ApiResponse.success(res, { message: "Test email triggered", data: { email } });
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

  // Send welcome email on first login or if it's been > 24 hours since last login
  const shouldSendWelcome = !user.lastLoginAt ||
    (Date.now() - new Date(user.lastLoginAt).getTime()) > 24 * 60 * 60 * 1000;
  if (shouldSendWelcome) {
    sendWelcomeEmail(user.email, user.name).catch(() => {});
  }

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
