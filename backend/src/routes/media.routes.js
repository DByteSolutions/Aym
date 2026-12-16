import { Router } from "express";
import * as mediaController from "../controllers/media.controller.js";

const router = Router();

router.get("/resolve", mediaController.resolve);

export default router;
