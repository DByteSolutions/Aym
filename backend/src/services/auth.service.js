import User from "../models/User.model.js";
import Otp from "../models/Otp.model.js";
import ApiError from "../utils/ApiError.js";
import { sendOtpEmail, sendWelcomeEmail } from "./email.service.js";
import { notifyAdmins } from "./notification.service.js";
import {
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
} from "../utils/generateToken.js";
import { normalizePhone } from "../validators/auth.validator.js";

const OTP_VERIFIED_WINDOW_MS = 30 * 60 * 1000;

export const sendSignupOtp = async (email) => {
  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, "An account with this email already exists");

  const otp = await Otp.createOtp(email, "signup");
  await sendOtpEmail(email, otp, "signup");
};

export const verifySignupOtp = async (email, otp) => {
  const result = await Otp.verifyOtp(email, "signup", otp);
  if (!result.ok) {
    const messages = {
      expired: "Code expired. Please request a new one.",
      invalid: "Incorrect code. Please try again.",
      too_many_attempts: "Too many attempts. Please request a new code.",
    };
    throw new ApiError(400, messages[result.reason] || "Verification failed", {
      otp: messages[result.reason] || "Verification failed",
    });
  }
};

export const registerUser = async ({ name, email, phone, country, postalCode, dob, password }) => {
  const verifiedOtp = await Otp.findOne({
    email,
    purpose: "signup",
    verified: true,
    verifiedAt: { $gt: new Date(Date.now() - OTP_VERIFIED_WINDOW_MS) },
  });
  if (!verifiedOtp) {
    throw new ApiError(403, "Please verify your email before signing up", {
      email: "Please verify your email",
    });
  }

  const exists = await User.findOne({ email });
  if (exists) throw new ApiError(409, "An account with this email already exists");

  const user = await User.create({
    name,
    email,
    phone: normalizePhone(phone),
    country: country || undefined,
    postalCode: postalCode || undefined,
    dob: dob || undefined,
    password,
  });
  user.isEmailVerified = true;
  await user.save();

  await Otp.deleteMany({ email, purpose: "signup" });
  sendWelcomeEmail(email, name).catch(() => {});
  // Notify admins about the new user
  notifyAdmins({
    type: "account",
    title: "New user registered",
    message: `${name} (${email}) just created an account.`,
    link: "/admin/students",
  }).catch(() => {});

  return user;
};

export const loginUser = async (email, password) => {
  const user = await User.findOne({ email }).select("+password +identities");
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }
  if (!user.isActive) throw new ApiError(403, "Account unavailable");
  return user;
};

export const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, "User not found");
  return user;
};

export const sendPasswordResetOtp = async (email) => {
  const user = await User.findOne({ email });
  if (!user) return; // do not reveal whether the email exists

  const otp = await Otp.createOtp(email, "password_reset");
  await sendOtpEmail(email, otp, "password_reset");
};

export const resetPassword = async (email, otp, newPassword) => {
  const user = await User.findOne({ email }).select("+password +identities");
  if (!user) throw new ApiError(400, "Invalid or expired code");

  const result = await Otp.verifyOtp(email, "password_reset", otp);
  if (!result.ok) {
    throw new ApiError(400, "Invalid or expired code", { otp: "Invalid or expired code" });
  }

  user.password = newPassword;
  await user.save();
  await Otp.deleteMany({ email, purpose: "password_reset" });
};

export const updateProfile = async (userId, { name, phone, country, postalCode, dob, bio, avatar }) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (country !== undefined) user.country = country || undefined;
  if (postalCode !== undefined) user.postalCode = postalCode || undefined;
  if (dob !== undefined) user.dob = dob ? new Date(dob) : undefined;
  if (bio !== undefined) user.bio = bio;
  if (avatar !== undefined) user.avatar = avatar;
  await user.save();
  return user.toPublicJSON();
};

export const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId).select("+password +identities");
  if (!user) throw new ApiError(404, "User not found");
  const ok = await user.comparePassword(currentPassword);
  if (!ok) throw new ApiError(400, "Current password is incorrect");
  user.password = newPassword;
  await user.save();
};


/* ---------------- refresh tokens ---------------- */

const REFRESH_COOKIE = "aym_refresh";
export const refreshCookieName = REFRESH_COOKIE;

export const issueRefreshToken = async (user) => {
  const token = signRefreshToken({ id: user._id.toString(), role: user.role });
  const filter = { _id: user._id, isActive: { $ne: false }, role: user.role };
  if (user.isSelected("refreshTokenHash")) filter.refreshTokenHash = user.refreshTokenHash;
  const result = await User.updateOne(filter, {
    $set: { refreshTokenHash: hashToken(token), lastLoginAt: new Date() },
  });
  if (!result.matchedCount) throw new ApiError(401, "Session unavailable");
  return token;
};

export const rotateRefreshToken = async (refreshToken) => {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, "Invalid or expired refresh token");
  }
  if (payload.type !== "refresh") throw new ApiError(401, "Invalid token type");

  const user = await User.findById(payload.id).select("+refreshTokenHash +password +identities");
  if (!user || !user.isActive) throw new ApiError(401, "Account unavailable");
  if (user.refreshTokenHash !== hashToken(refreshToken)) {
    throw new ApiError(401, "Refresh token revoked");
  }
  return user;
};

export const revokeRefreshToken = async (token) => {
  await User.updateOne({ refreshTokenHash: hashToken(token) }, { $set: { refreshTokenHash: "" } });
};
