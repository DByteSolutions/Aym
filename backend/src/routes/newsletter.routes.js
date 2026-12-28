import { Router } from "express";
import validate from "../middlewares/validate.middleware.js";
import { newsletterSchema } from "../validators/newsletter.validator.js";
import * as newsletterController from "../controllers/newsletter/newsletter.controller.js";

const router = Router();

router.post("/", validate(newsletterSchema), newsletterController.subscribe);

export default router;
