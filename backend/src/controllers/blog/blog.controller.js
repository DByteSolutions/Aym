import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import * as blogService from "../../services/blog.service.js";

// Public
export const listBlogs = asyncHandler(async (req, res) => {
  const { search, category, page, limit } = req.query;
  const result = await blogService.listPublished({ search, page, limit });
  ApiResponse.success(res, { data: result, message: "Blogs fetched" });
});

export const getBlog = asyncHandler(async (req, res) => {
  const blog = await blogService.getBySlug(req.params.slug);
  ApiResponse.success(res, { data: blog, message: "Blog fetched" });
});

// Admin
export const adminListBlogs = asyncHandler(async (req, res) => {
  const blogs = await blogService.adminList({ status: req.query.status, search: req.query.search });
  ApiResponse.success(res, { data: { blogs }, message: "Blogs fetched" });
});

export const adminGetBlog = asyncHandler(async (req, res) => {
  const blog = await blogService.adminGet(req.params.id);
  ApiResponse.success(res, { data: blog, message: "Blog fetched" });
});

export const adminCreateBlog = asyncHandler(async (req, res) => {
  const blog = await blogService.adminCreate(
    { ...req.body, authorName: req.body.authorName || req.user.name || "" },
    req.user._id
  );
  ApiResponse.success(res, { statusCode: 201, data: blog, message: "Blog created" });
});

export const adminUpdateBlog = asyncHandler(async (req, res) => {
  const blog = await blogService.adminUpdate(req.params.id, req.body);
  ApiResponse.success(res, { data: blog, message: "Blog updated" });
});

export const adminDeleteBlog = asyncHandler(async (req, res) => {
  await blogService.adminDelete(req.params.id);
  ApiResponse.success(res, { message: "Blog deleted" });
});
