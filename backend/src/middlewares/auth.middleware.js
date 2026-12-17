import ApiError from "../utils/ApiError.js";
import RevokedAccess from "../models/RevokedAccess.model.js";
import { verifyToken, hashToken } from "../utils/generateToken.js";
import env from "../config/env.js";
import User from "../models/User.model.js";
import asyncHandler from "../utils/asyncHandler.js";

const authMiddleware = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[env.cookie.name];
  if (!token) throw new ApiError(401, "Authentication required");

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new ApiError(401, "Invalid or expired session");
  }

  const [user, revoked] = await Promise.all([
    User.findById(payload.id), RevokedAccess.exists({ _id: hashToken(token) }),
  ]);
  if (revoked) throw new ApiError(401, "Session revoked");
  if (!user) throw new ApiError(401, "User no longer exists");
  if (user.isActive === false) throw new ApiError(403, "This account has been disabled");

  req.user = user;
  next();
});

export default authMiddleware;
