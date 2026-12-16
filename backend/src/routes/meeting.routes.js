import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import * as meetingController from "../controllers/meeting/meeting.controller.js";

const router = Router();
router.use(authMiddleware);

router.get("/", meetingController.myMeetings);
router.get("/course/:courseId", meetingController.courseMeetings);

export default router;
