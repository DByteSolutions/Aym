import { Router } from "express";
import * as recordedClassController from "../controllers/recordedClass/recordedClass.controller.js";

const router = Router();

router.get("/", recordedClassController.listRecordedClasses);
router.get("/:idOrSlug", recordedClassController.getRecordedClass);

export default router;
