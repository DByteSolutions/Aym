import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import { resolveMediaUrl } from "../services/upload.service.js";

// GET /media/resolve?key=videos/abc.mp4&kind=video
// Returns a temporary signed URL for an S3 object key (external URLs pass through).
export const resolve = asyncHandler(async (req, res) => {
  const { key, kind = "video" } = req.query;
  if (!key || typeof key !== "string") throw new ApiError(400, "key is required");
  if (!["video", "book", "image"].includes(kind)) throw new ApiError(400, "Invalid kind");
  const media = await resolveMediaUrl(key, { kind });
  ApiResponse.success(res, { data: media });
});
