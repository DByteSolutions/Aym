import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import * as assignmentService from "../../services/assignment.service.js";

const mapAssignmentInput = (body) => ({
  title: body.title,
  description: body.description,
  instructions: body.instructions,
  course: body.courseId || body.course || null,
  moduleId: body.moduleId,
  lessonId: body.lessonId,
  dueDate: body.dueDate || null,
  maxScore: body.maxScore,
  passingScore: body.passingScore,
  submissionType: body.submissionType,
  attachmentName: body.attachmentName,
  attachmentUrl: body.attachmentUrl,
  allowResubmission: body.allowResubmission,
  maxAttempts: body.maxAttempts,
  status: body.status,
  questions: body.questions,
});

// Student
export const myAssignments = asyncHandler(async (req, res) => {
  const assignments = await assignmentService.myAssignments(req.user._id, req.params.courseId);
  ApiResponse.success(res, { data: { assignments }, message: "Assignments fetched" });
});

export const myAssignmentsAll = asyncHandler(async (req, res) => {
  const assignments = await assignmentService.myAssignments(req.user._id, null);
  ApiResponse.success(res, { data: { assignments }, message: "Assignments fetched" });
});

export const myAssignment = asyncHandler(async (req, res) => {
  const assignment = await assignmentService.getMyAssignment(req.user._id, req.params.id);
  ApiResponse.success(res, { data: assignment, message: "Assignment fetched" });
});

export const submitAssignment = asyncHandler(async (req, res) => {
  const submission = await assignmentService.submitAssignment(req.user._id, req.params.id, req.body);
  ApiResponse.success(res, { statusCode: 201, data: submission, message: "Assignment submitted" });
});

// Admin / Instructor
export const adminListAssignments = asyncHandler(async (req, res) => {
  const assignments = await assignmentService.adminList({
    courseId: req.query.courseId,
    status: req.query.status,
    search: req.query.search,
  });
  ApiResponse.success(res, { data: { assignments }, message: "Assignments fetched" });
});

export const adminGetAssignment = asyncHandler(async (req, res) => {
  const assignment = await assignmentService.adminGet(req.params.id);
  ApiResponse.success(res, { data: assignment, message: "Assignment fetched" });
});

export const adminCreateAssignment = asyncHandler(async (req, res) => {
  const assignment = await assignmentService.adminCreate(mapAssignmentInput(req.body), req.user._id);
  ApiResponse.success(res, { statusCode: 201, data: assignment, message: "Assignment created" });
});

export const adminUpdateAssignment = asyncHandler(async (req, res) => {
  const assignment = await assignmentService.adminUpdate(req.params.id, mapAssignmentInput(req.body));
  ApiResponse.success(res, { data: assignment, message: "Assignment updated" });
});

export const adminDeleteAssignment = asyncHandler(async (req, res) => {
  await assignmentService.adminDelete(req.params.id);
  ApiResponse.success(res, { message: "Assignment deleted" });
});

export const adminListSubmissions = asyncHandler(async (req, res) => {
  const submissions = await assignmentService.listSubmissions({
    assignmentId: req.query.assignmentId,
    courseId: req.query.courseId,
    reviewStatus: req.query.reviewStatus,
    search: req.query.search,
  });
  ApiResponse.success(res, { data: { submissions }, message: "Submissions fetched" });
});

export const adminGetSubmission = asyncHandler(async (req, res) => {
  const submission = await assignmentService.getSubmission(req.params.id);
  ApiResponse.success(res, { data: submission, message: "Submission fetched" });
});

export const adminReviewSubmission = asyncHandler(async (req, res) => {
  const submission = await assignmentService.reviewSubmission(req.params.id, req.body, req.user._id);
  ApiResponse.success(res, { data: submission, message: "Submission reviewed" });
});

export const adminAssignmentAnalytics = asyncHandler(async (req, res) => {
  const analytics = await assignmentService.assignmentAnalytics(req.params.id);
  ApiResponse.success(res, { data: analytics, message: "Analytics fetched" });
});
