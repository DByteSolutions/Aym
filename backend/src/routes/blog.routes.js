import { Router } from "express";
import * as blogController from "../controllers/blog/blog.controller.js";

const router = Router();

router.get("/", blogController.listBlogs);
router.get("/:slug", blogController.getBlog);

export default router;
