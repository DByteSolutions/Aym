import { Router } from "express";
import validate from "../middlewares/validate.middleware.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import roleMiddleware from "../middlewares/role.middleware.js";
import {
  reviewSchema,
  assignmentSchema,
  assignmentUpdateSchema,
} from "../validators/assignment.validator.js";
import { meetingSchema, meetingUpdateSchema } from "../validators/meeting.validator.js";
import * as instructorController from "../controllers/instructor/instructor.controller.js";

const router = Router();

router.use(authMiddleware, roleMiddleware("instructor", "admin"));

router.get("/dashboard", instructorController.dashboard);
router.get("/courses", instructorController.courses);
router.get("/students", instructorController.students);
router.get("/meetings", instructorController.meetings);
router.get("/assignments", instructorController.assignments);
router.get("/submissions", instructorController.submissions);
router.patch("/submissions/:id/review", validate(reviewSchema), instructorController.reviewSubmission);

router.get("/assignments/:id", instructorController.getAssignment);
router.post("/courses/:courseId/assignments", validate(assignmentSchema), instructorController.createAssignment);
router.put("/assignments/:id", validate(assignmentUpdateSchema), instructorController.updateAssignment);
router.delete("/assignments/:id", instructorController.deleteAssignment);

router.post("/meetings/:id/accept", instructorController.acceptMeeting);
router.post("/meetings/:id/decline", instructorController.declineMeeting);
router.post("/meetings", validate(meetingSchema), instructorController.createMeeting);
router.put("/meetings/:id", validate(meetingUpdateSchema), instructorController.updateMeeting);
router.delete("/meetings/:id", instructorController.deleteMeeting);

export default router;
