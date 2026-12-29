import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import * as instructorService from "../../services/instructor.service.js";

export const dashboard = asyncHandler(async (req, res) => {
  const data = await instructorService.getDashboard(req.user._id);
  ApiResponse.success(res, { data, message: "Dashboard fetched" });
});

export const courses = asyncHandler(async (req, res) => {
  const courses = await instructorService.listCourses(req.user._id);
  ApiResponse.success(res, { data: { courses }, message: "Courses fetched" });
});

export const students = asyncHandler(async (req, res) => {
  const students = await instructorService.listStudents(req.user._id);
  ApiResponse.success(res, { data: { students }, message: "Students fetched" });
});

export const meetings = asyncHandler(async (req, res) => {
  const meetings = await instructorService.listMeetings(req.user._id);
  ApiResponse.success(res, { data: { meetings }, message: "Meetings fetched" });
});

export const assignments = asyncHandler(async (req, res) => {
  const assignments = await instructorService.listAssignments(req.user._id, req.query);
  ApiResponse.success(res, { data: { assignments }, message: "Assignments fetched" });
});

export const submissions = asyncHandler(async (req, res) => {
  const submissions = await instructorService.listSubmissions(req.user._id, req.query);
  ApiResponse.success(res, { data: { submissions }, message: "Submissions fetched" });
});

export const reviewSubmission = asyncHandler(async (req, res) => {
  const submission = await instructorService.reviewOwnSubmission(
    req.user._id,
    req.params.id,
    req.body
  );
  ApiResponse.success(res, { data: submission, message: "Submission reviewed" });
});

export const getAssignment = asyncHandler(async (req, res) => {
  const assignment = await instructorService.getAssignment(req.user._id, req.params.id);
  ApiResponse.success(res, { data: assignment, message: "Assignment fetched" });
});

export const createAssignment = asyncHandler(async (req, res) => {
  const assignment = await instructorService.createAssignment(
    req.user._id,
    req.params.courseId,
    req.body
  );
  ApiResponse.success(res, { statusCode: 201, data: assignment, message: "Assignment created" });
});

export const updateAssignment = asyncHandler(async (req, res) => {
  const assignment = await instructorService.updateAssignment(req.user._id, req.params.id, req.body);
  ApiResponse.success(res, { data: assignment, message: "Assignment updated" });
});

export const deleteAssignment = asyncHandler(async (req, res) => {
  await instructorService.deleteAssignment(req.user._id, req.params.id);
  ApiResponse.success(res, { message: "Assignment deleted" });
});

export const createMeeting = asyncHandler(async (req, res) => {
  const meeting = await instructorService.createMeeting(req.user._id, req.body);
  ApiResponse.success(res, { statusCode: 201, data: meeting, message: "Class scheduled" });
});

export const updateMeeting = asyncHandler(async (req, res) => {
  const meeting = await instructorService.updateMeeting(req.user._id, req.params.id, req.body);
  ApiResponse.success(res, { data: meeting, message: "Class updated" });
});

export const deleteMeeting = asyncHandler(async (req, res) => {
  await instructorService.deleteMeeting(req.user._id, req.params.id);
  ApiResponse.success(res, { message: "Class deleted" });
});

export const acceptMeeting = asyncHandler(async (req, res) => {
  const result = await instructorService.respondToMeeting(req.user._id, req.params.id, "accepted");
  ApiResponse.success(res, { data: result, message: "Class accepted" });
});

export const declineMeeting = asyncHandler(async (req, res) => {
  const result = await instructorService.respondToMeeting(req.user._id, req.params.id, "declined");
  ApiResponse.success(res, { data: result, message: "Class declined" });
});
