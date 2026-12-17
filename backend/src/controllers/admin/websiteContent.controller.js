import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import ApiError from "../../utils/ApiError.js";
import * as websiteContentService from "../../services/websiteContent.service.js";

export const getHomepageContent = asyncHandler(async (req, res) => {
  try {
    const content = await websiteContentService.getHomepageContent();
    // Return clean JSON without mongoose internals
    const cleanContent = content.toObject ? content.toObject() : content;
    ApiResponse.success(res, { data: cleanContent });
  } catch (error) {
    console.error("Error in getHomepageContent controller:", error);
    throw new ApiError(500, "Failed to fetch website content");
  }
});

export const updateHomepageContent = asyncHandler(async (req, res) => {
  try {
    const content = await websiteContentService.updateHomepageContent(req.body);
    // Return clean JSON without mongoose internals
    const cleanContent = content.toObject ? content.toObject() : content;
    ApiResponse.success(res, {
      message: "Homepage content updated successfully",
      data: cleanContent,
    });
  } catch (error) {
    console.error("Error in updateHomepageContent controller:", error);
    throw new ApiError(500, "Failed to update website content");
  }
});

export const uploadHeroImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "No file uploaded");
  }

  try {
    const { galleryItemId } = req.body;
    const result = await websiteContentService.uploadHeroImage(
      req.file,
      galleryItemId
    );

    ApiResponse.success(res, {
      message: "Image uploaded successfully",
      data: result,
    });
  } catch (error) {
    console.error("Error in uploadHeroImage controller:", error);
    throw new ApiError(500, "Failed to upload image");
  }
});
