import { Router } from "express";
import validate from "../middlewares/validate.middleware.js";
import { contactSchema } from "../validators/contact.validator.js";
import * as contactController from "../controllers/contact/contact.controller.js";

const router = Router();

router.post("/", validate(contactSchema), contactController.submitContact);

export default router;
