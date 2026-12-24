import ApiError from "../utils/ApiError.js";

// Simple in-memory fixed-window rate limiter.
// For multi-instance production, swap for Redis-backed limiter (e.g. rate-limit-redis).
const buckets = new Map();

const rateLimit = ({ windowMs = 15 * 60 * 1000, max = 20, keyPrefix = "rl" } = {}) =>
  (req, res, next) => {
    const key = `${keyPrefix}:${req.ip}`;
    const now = Date.now();
    let bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      buckets.set(key, bucket);
    }

    bucket.count += 1;
    if (bucket.count > max) {
      return next(
        new ApiError(429, "Too many requests. Please try again later.")
      );
    }
    next();
  };

// Stricter limits for OTP / auth endpoints
export const authRateLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 15, keyPrefix: "auth" });
export const otpRateLimit = rateLimit({ windowMs: 10 * 60 * 1000, max: 10, keyPrefix: "otp" });

export default rateLimit;
