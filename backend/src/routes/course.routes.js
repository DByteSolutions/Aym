import { Router } from "express";
import * as courseController from "../controllers/course/course.controller.js";

const router = Router();

router.get("/", courseController.listCourses);
router.get("/categories", courseController.listCategories);
router.get("/:id", courseController.getCourse);

export default router;
