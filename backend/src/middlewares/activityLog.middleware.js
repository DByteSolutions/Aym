import ActivityLog from "../models/ActivityLog.model.js";

// Paths excluded from activity logging (polling / noise)
const SKIP_PATTERNS = [
  /^\/api\/v1\/notifications/,
  /^\/api\/v1\/admin\/logs/,
  /^\/api\/v1\/auth\/(me|refresh)/,
];

const activityLogMiddleware = (req, res, next) => {
  res.on("finish", () => {
    try {
      if (SKIP_PATTERNS.some((re) => re.test(req.originalUrl || req.path))) return;
      if (req.method === "OPTIONS") return;

      ActivityLog.create({
        user: req.user?._id || null,
        userEmail: req.user?.email || "",
        userRole: req.user?.role || "",
        method: req.method,
        path: req.originalUrl || req.path,
        statusCode: res.statusCode,
        ip: req.ip || req.headers["x-forwarded-for"] || "",
        userAgent: (req.headers["user-agent"] || "").slice(0, 200),
      }).catch(() => {});
    } catch {
      // never break requests because of logging
    }
  });

  next();
};

export default activityLogMiddleware;
