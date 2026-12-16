import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import * as courseService from "../../services/course.service.js";

export const listCourses = asyncHandler(async (req, res) => {
  const data = await courseService.listPublicCourses(req.query);
  ApiResponse.success(res, { data });
});

export const getCourse = asyncHandler(async (req, res) => {
  const course = await courseService.getPublicCourse(req.params.id);
  ApiResponse.success(res, { data: { course } });
});

export const listCategories = asyncHandler(async (req, res) => {
  const categories = await courseService.listCategories();
  ApiResponse.success(res, { data: { categories } });
});
