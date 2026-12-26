import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import * as meetingService from "../../services/meeting.service.js";

const mapMeetingInput = (body) => ({
  title: body.title,
  description: body.description,
  course: body.courseId || body.course || null,
  instructor: body.instructorId || undefined,
  platform: body.platform,
  joinUrl: body.joinUrl,
  meetingId: body.meetingId,
  passcode: body.passcode,
  scheduledAt: body.scheduledAt,
  durationMinutes: body.durationMinutes,
  status: body.status,
});

// Student
export const myMeetings = asyncHandler(async (req, res) => {
  const meetings = await meetingService.myMeetings(req.user._id, { scope: req.query.scope });
  ApiResponse.success(res, { data: { meetings }, message: "Meetings fetched" });
});

export const courseMeetings = asyncHandler(async (req, res) => {
  const meetings = await meetingService.courseMeetings(req.user._id, req.params.courseId);
  ApiResponse.success(res, { data: { meetings }, message: "Meetings fetched" });
});

// Admin
export const adminListMeetings = asyncHandler(async (req, res) => {
  const meetings = await meetingService.adminList({
    courseId: req.query.courseId,
    status: req.query.status,
    search: req.query.search,
  });
  ApiResponse.success(res, { data: { meetings }, message: "Meetings fetched" });
});

export const adminCreateMeeting = asyncHandler(async (req, res) => {
  const meeting = await meetingService.adminCreate(mapMeetingInput(req.body), req.user._id, {
    requiresAcceptance: Boolean(req.body.instructorId),
  });
  ApiResponse.success(res, { statusCode: 201, data: meeting, message: "Meeting created" });
});

export const adminUpdateMeeting = asyncHandler(async (req, res) => {
  const meeting = await meetingService.adminUpdate(req.params.id, mapMeetingInput(req.body));
  ApiResponse.success(res, { data: meeting, message: "Meeting updated" });
});

export const adminDeleteMeeting = asyncHandler(async (req, res) => {
  await meetingService.adminDelete(req.params.id);
  ApiResponse.success(res, { message: "Meeting deleted" });
});

export const adminApproveMeeting = asyncHandler(async (req, res) => {
  const meeting = await meetingService.adminReview(req.params.id, "approved");
  ApiResponse.success(res, { data: meeting, message: "Class approved" });
});

export const adminRejectMeeting = asyncHandler(async (req, res) => {
  const meeting = await meetingService.adminReview(req.params.id, "rejected");
  ApiResponse.success(res, { data: meeting, message: "Class rejected" });
});
