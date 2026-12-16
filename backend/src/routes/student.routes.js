import { Router } from "express";
import validate from "../middlewares/validate.middleware.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import { enrollSchema, progressSchema } from "../validators/enrollment.validator.js";
import { noteSchema, noteUpdateSchema } from "../validators/note.validator.js";
import * as studentController from "../controllers/student/student.controller.js";
import { uploadImage } from "../middlewares/upload.middleware.js";

const router = Router();

router.use(authMiddleware);

router.get("/enrollments", studentController.myEnrollments);
router.get("/courses/:courseId/progress", studentController.myCourseProgress);
router.post("/enrollments", validate(enrollSchema), studentController.enroll);
router.post("/progress", validate(progressSchema), studentController.updateProgress);
router.get("/courses/:courseId/lessons/:lessonId/stream", studentController.lessonStream);
router.get("/courses/:courseId/lessons/:lessonId/resources/:resourceIndex", studentController.lessonResource);

router.get("/notes", studentController.myNotes);
router.post("/notes", validate(noteSchema), studentController.createNote);
router.put("/notes/:id", validate(noteUpdateSchema), studentController.updateNote);
router.delete("/notes/:id", studentController.deleteNote);

router.get("/certificates", studentController.myCertificates);
router.get("/certificates/:id", studentController.myCertificate);
router.post("/upload/avatar", uploadImage, studentController.uploadAvatar);

export default router;
