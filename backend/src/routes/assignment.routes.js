import { Router } from "express";
import validate from "../middlewares/validate.middleware.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import { submissionSchema } from "../validators/assignment.validator.js";
import * as assignmentController from "../controllers/assignment/assignment.controller.js";

const router = Router();
router.use(authMiddleware);

router.get("/", assignmentController.myAssignmentsAll);
router.get("/course/:courseId", assignmentController.myAssignments);
router.get("/:id", assignmentController.myAssignment);
router.post("/:id/submit", validate(submissionSchema), assignmentController.submitAssignment);

export default router;
