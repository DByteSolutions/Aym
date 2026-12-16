import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import * as enrollmentService from "../../services/enrollment.service.js";
import * as noteService from "../../services/note.service.js";
import * as certificateService from "../../services/certificate.service.js";
import { uploadToS3 } from "../../services/upload.service.js";
import { cleanupTempFile } from "../../middlewares/upload.middleware.js";
import ApiError from "../../utils/ApiError.js";
import User from "../../models/User.model.js";

export const myEnrollments = asyncHandler(async (req, res) => {
  const enrollments = await enrollmentService.listMyEnrollments(req.user._id);
  ApiResponse.success(res, { data: { enrollments } });
});

export const myCourseProgress = asyncHandler(async (req, res) => {
  const data = await enrollmentService.getMyCourseProgress(req.user._id, req.params.courseId);
  ApiResponse.success(res, { data });
});

export const enroll = asyncHandler(async (req, res) => {
  const { enrollment, alreadyEnrolled } = await enrollmentService.enrollInCourse(
    req.user._id,
    req.body.courseId
  );
  ApiResponse.success(res, {
    statusCode: alreadyEnrolled ? 200 : 201,
    message: alreadyEnrolled ? "Already enrolled" : "Enrolled successfully",
    data: {
      enrollmentId: enrollment._id.toString(),
      status: enrollment.status,
      progressPercent: enrollment.progressPercent,
    },
  });
});

export const updateProgress = asyncHandler(async (req, res) => {
  const data = await enrollmentService.updateLessonProgress(req.user._id, req.body);
  ApiResponse.success(res, { message: "Progress updated", data });
});

export const lessonStream = asyncHandler(async (req, res) => {
  const data = await enrollmentService.getLessonStream(
    req.user._id,
    req.params.courseId,
    req.params.lessonId
  );
  ApiResponse.success(res, { data });
});

/* ---------------- Notes ---------------- */

export const myNotes = asyncHandler(async (req, res) => {
  const notes = await noteService.listNotes(req.user._id, req.query.courseId, req.query.lessonId);
  ApiResponse.success(res, { data: { notes }, message: "Notes fetched" });
});

export const createNote = asyncHandler(async (req, res) => {
  const note = await noteService.createNote(req.user._id, req.body);
  ApiResponse.success(res, { statusCode: 201, data: note, message: "Note saved" });
});

export const updateNote = asyncHandler(async (req, res) => {
  const note = await noteService.updateNote(req.user._id, req.params.id, req.body);
  ApiResponse.success(res, { data: note, message: "Note updated" });
});

export const deleteNote = asyncHandler(async (req, res) => {
  await noteService.deleteNote(req.user._id, req.params.id);
  ApiResponse.success(res, { message: "Note deleted" });
});

/* ---------------- Certificates ---------------- */

export const myCertificates = asyncHandler(async (req, res) => {
  const certificates = await certificateService.myCertificates(req.user._id);
  ApiResponse.success(res, { data: { certificates }, message: "Certificates fetched" });
});

export const myCertificate = asyncHandler(async (req, res) => {
  const certificate = await certificateService.getMyCertificate(req.user._id, req.params.id);
  ApiResponse.success(res, { data: certificate, message: "Certificate fetched" });
});

export const lessonResource = asyncHandler(async (req, res) => {
  const result = await enrollmentService.getLessonResource(
    req.user._id,
    req.params.courseId,
    req.params.lessonId,
    req.params.resourceIndex
  );
  ApiResponse.success(res, { data: result, message: "Resource link generated" });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "No image uploaded");
  try {
    const result = await uploadToS3({ file: req.file, kind: "image", folder: "avatars" });
    await User.updateOne({ _id: req.user._id }, { $set: { avatar: result.key } });
    ApiResponse.success(res, {
      message: "Profile photo updated",
      data: { avatar: result.key },
    });
  } finally {
    cleanupTempFile(req.file);
  }
});
