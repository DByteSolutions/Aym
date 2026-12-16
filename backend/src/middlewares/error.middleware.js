import env from "../config/env.js";

// eslint-disable-next-line no-unused-vars
const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  const errors = err.errors;

  // Mongoose duplicate key
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || "field";
    message = `${field} already exists`;
  }

  // Mongoose validation
  if (err.name === "ValidationError") {
    statusCode = 400;
    const fieldErrors = {};
    for (const [key, val] of Object.entries(err.errors || {})) {
      fieldErrors[key] = val.message;
    }
    return res.status(statusCode).json({
      success: false,
      message: "Validation failed",
      errors: fieldErrors,
    });
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid ID format";
  }

  // Multer upload errors
  if (err.name === "MulterError") {
    statusCode = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "File is too large" : err.message;
  }

  if (!env.isProd && statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  });
};

export default errorMiddleware;
