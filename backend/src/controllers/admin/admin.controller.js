import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import ApiError from "../../utils/ApiError.js";
import * as adminService from "../../services/admin.service.js";
import * as courseService from "../../services/course.service.js";
import * as paymentService from "../../services/payment.service.js";
import * as certificateService from "../../services/certificate.service.js";
import { uploadToS3 } from "../../services/upload.service.js";
import { cleanupTempFile } from "../../middlewares/upload.middleware.js";

export const dashboard = asyncHandler(async (req, res) => {
  const data = await adminService.getDashboard();
  ApiResponse.success(res, { data });
});

export const students = asyncHandler(async (req, res) => {
  const data = await adminService.listStudents(req.query);
  ApiResponse.success(res, { data });
});

export const studentDetail = asyncHandler(async (req, res) => {
  const data = await adminService.studentDetail(req.params.id);
  ApiResponse.success(res, { data, message: "Student fetched" });
});

export const deleteStudent = asyncHandler(async (req, res) => {
  await adminService.deleteStudent(req.params.id);
  ApiResponse.success(res, { message: "Student deleted successfully" });
});

export const instructors = asyncHandler(async (req, res) => {
  const data = await adminService.listInstructors();
  ApiResponse.success(res, { data: { instructors: data } });
});

export const createInstructor = asyncHandler(async (req, res) => {
  const { instructor, credentials } = await adminService.createInstructor(req.body);
  ApiResponse.success(res, {
    statusCode: 201,
    message: "Instructor created successfully",
    data: { instructor, credentials },
  });
});

export const deleteInstructor = asyncHandler(async (req, res) => {
  await adminService.deleteInstructor(req.params.id);
  ApiResponse.success(res, { message: "Instructor deleted successfully" });
});

export const courses = asyncHandler(async (req, res) => {
  const data = await courseService.adminListCourses(req.query);
  ApiResponse.success(res, { data: { courses: data } });
});

export const courseStudents = asyncHandler(async (req, res) => {
  const students = await adminService.courseStudents(req.params.id);
  ApiResponse.success(res, { data: { students }, message: "Students fetched" });
});

export const getCourse = asyncHandler(async (req, res) => {
  const course = await courseService.adminGetCourse(req.params.id);
  ApiResponse.success(res, { data: { course } });
});

export const createCourse = asyncHandler(async (req, res) => {
  const course = await courseService.adminCreateCourse(req.body);
  ApiResponse.success(res, {
    statusCode: 201,
    message: "Course created successfully",
    data: { course },
  });
});

export const updateCourse = asyncHandler(async (req, res) => {
  const course = await courseService.adminUpdateCourse(req.params.id, req.body, req.user?.id);
  ApiResponse.success(res, { message: "Course updated successfully", data: { course } });
});

export const listCourseCategories = asyncHandler(async (req, res) => {
  const categories = await courseService.listCourseCategories();
  ApiResponse.success(res, { data: { categories } });
});

export const createCourseCategory = asyncHandler(async (req, res) => {
  const category = await courseService.createCourseCategory(req.body);
  ApiResponse.success(res, { statusCode: 201, message: "Category created", data: { category } });
});

export const updateCourseCategory = asyncHandler(async (req, res) => {
  const category = await courseService.updateCourseCategory(req.params.id, req.body);
  ApiResponse.success(res, { message: "Category updated", data: { category } });
});

export const deleteCourseCategory = asyncHandler(async (req, res) => {
  await courseService.deleteCourseCategory(req.params.id);
  ApiResponse.success(res, { message: "Category deleted" });
});

export const deleteCourse = asyncHandler(async (req, res) => {
  await courseService.adminDeleteCourse(req.params.id);
  ApiResponse.success(res, { message: "Course deleted successfully" });
});

const handleUpload = (kind) =>
  asyncHandler(async (req, res) => {
    if (!req.file) throw new ApiError(400, "No file uploaded");
    try {
      const result = await uploadToS3({ file: req.file, kind });
      ApiResponse.success(res, {
        message: "File uploaded successfully",
        data: { key: result.key, kind, url: result.url || result.key },
      });
    } finally {
      cleanupTempFile(req.file);
    }
  });

export const uploadVideoFile = handleUpload("video");
export const uploadBookFile = handleUpload("book");
export const uploadImageFile = handleUpload("image");

export const payments = asyncHandler(async (req, res) => {
  const result = await paymentService.adminListPayments({
    status: req.query.status,
    gateway: req.query.gateway,
    courseId: req.query.courseId,
    search: req.query.search,
    page: req.query.page,
    limit: req.query.limit,
  });
  ApiResponse.success(res, { message: "Payments fetched", data: result });
});

export const certificates = asyncHandler(async (req, res) => {
  const items = await certificateService.adminList({
    courseId: req.query.courseId,
    search: req.query.search,
  });
  ApiResponse.success(res, { message: "Certificates fetched", data: { certificates: items } });
});

export const updateStudentStatus = asyncHandler(async (req, res) => {
  const result = await adminService.setStudentStatus(req.params.id, req.body.status);
  ApiResponse.success(res, { data: result, message: "Student status updated" });
});

export const exportPayments = asyncHandler(async (req, res) => {
  const filters = {
    status: req.query.status,
    gateway: req.query.gateway,
    search: req.query.search,
  };
  if (req.query.format === "json") {
    const rows = await adminService.exportPaymentsRows(filters);
    return ApiResponse.success(res, { data: { rows }, message: "Payments exported" });
  }
  const csv = await adminService.exportPaymentsCsv(filters);
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", 'attachment; filename="payments.csv"');
  res.send(csv);
});

export const getSettings = asyncHandler(async (req, res) => {
  const data = await adminService.getSettings();
  ApiResponse.success(res, { data });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const data = await adminService.updateSettings(req.body);
  ApiResponse.success(res, { data, message: "Settings updated" });
});

export const activityLogs = asyncHandler(async (req, res) => {
  const data = await adminService.listActivityLogs(req.query);
  ApiResponse.success(res, { data });
});
