import { Router } from "express";
import authRoutes from "./auth.routes.js";
import adminRoutes from "./admin.routes.js";
import courseRoutes from "./course.routes.js";
import studentRoutes from "./student.routes.js";
import paymentRoutes from "./payment.routes.js";
import blogRoutes from "./blog.routes.js";
import contactRoutes from "./contact.routes.js";
import meetingRoutes from "./meeting.routes.js";
import assignmentRoutes from "./assignment.routes.js";
import recordedClassRoutes from "./recordedClass.routes.js";
import instructorRoutes from "./instructor.routes.js";
import mediaRoutes from "./media.routes.js";
import publicContentRoutes from "./publicContent.routes.js";
import cmsRoutes from "./cms.routes.js";
import notificationRoutes from "./notification.routes.js";
import newsletterRoutes from "./newsletter.routes.js";

const router = Router();

/**
* Health Check Route
*/
router.get("/health", (req, res) => {
res.status(200).json({
  success: true,
  message: "AYM Yoga School LMS API is running",
});
});

router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);
router.use("/admin/cms", cmsRoutes);
router.use("/courses", courseRoutes);
router.use("/user", studentRoutes);
router.use("/payment", paymentRoutes);
router.use("/blogs", blogRoutes);
router.use("/contact", contactRoutes);
router.use("/meetings", meetingRoutes);
router.use("/assignments", assignmentRoutes);
router.use("/recorded-classes", recordedClassRoutes);
router.use("/instructor", instructorRoutes);
router.use("/media", mediaRoutes);
router.use("/content", publicContentRoutes);
router.use("/notifications", notificationRoutes);
router.use("/newsletter", newsletterRoutes);

export default router;
