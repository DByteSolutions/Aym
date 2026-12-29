import { Router } from "express";
import validate from "../middlewares/validate.middleware.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import roleMiddleware from "../middlewares/role.middleware.js";
import {
  createInstructorSchema,
  createCourseSchema,
  studentStatusSchema,
} from "../validators/admin.validator.js";
import { coursePayloadSchema } from "../validators/course.validator.js";
import { blogPayloadSchema, blogUpdateSchema } from "../validators/blog.validator.js";
import { contactStatusSchema } from "../validators/contact.validator.js";
import { meetingSchema, meetingUpdateSchema } from "../validators/meeting.validator.js";
import {
  assignmentSchema,
  assignmentUpdateSchema,
  reviewSchema,
} from "../validators/assignment.validator.js";
import {
  recordedClassSchema,
  recordedClassUpdateSchema,
} from "../validators/recordedClass.validator.js";
import {
  uploadVideo,
  uploadBook,
  uploadImage,
} from "../middlewares/upload.middleware.js";
import * as adminController from "../controllers/admin/admin.controller.js";
import * as blogController from "../controllers/blog/blog.controller.js";
import * as contactController from "../controllers/contact/contact.controller.js";
import * as meetingController from "../controllers/meeting/meeting.controller.js";
import * as assignmentController from "../controllers/assignment/assignment.controller.js";
import * as recordedClassController from "../controllers/recordedClass/recordedClass.controller.js";
import * as websiteContentController from "../controllers/admin/websiteContent.controller.js";
import * as paymentPolicyController from "../controllers/admin/paymentPolicy.controller.js";

const router = Router();

router.use(authMiddleware, roleMiddleware("admin"));

router.get("/dashboard", adminController.dashboard);
router.get("/logs", adminController.activityLogs);
router.get("/students", adminController.students);
router.get("/students/:id", adminController.studentDetail);
router.delete("/students/:id", adminController.deleteStudent);
router.patch("/students/:id/status", validate(studentStatusSchema), adminController.updateStudentStatus);

router.get("/instructors", adminController.instructors);
router.post("/instructors", validate(createInstructorSchema), adminController.createInstructor);
router.delete("/instructors/:id", adminController.deleteInstructor);

router.get("/courses", adminController.courses);
router.get("/courses/:id", adminController.getCourse);
router.get("/courses/:id/students", adminController.courseStudents);
router.post("/courses", validate(coursePayloadSchema), adminController.createCourse);
router.put("/courses/:id", validate(coursePayloadSchema), adminController.updateCourse);
router.delete("/courses/:id", adminController.deleteCourse);

router.get("/course-categories", adminController.listCourseCategories);
router.post("/course-categories", adminController.createCourseCategory);
router.put("/course-categories/:id", adminController.updateCourseCategory);
router.delete("/course-categories/:id", adminController.deleteCourseCategory);

router.post("/upload/video", uploadVideo, adminController.uploadVideoFile);
router.post("/upload/book", uploadBook, adminController.uploadBookFile);
router.post("/upload/image", uploadImage, adminController.uploadImageFile);

/* Payments + certificates */
router.get("/payments", adminController.payments);
router.get("/payments/export", adminController.exportPayments);
router.get("/payment-policies", paymentPolicyController.listPolicies);
router.get("/payment-policies/:id", paymentPolicyController.getPolicy);
router.post("/payment-policies", paymentPolicyController.createPolicy);
router.put("/payment-policies/:id", paymentPolicyController.updatePolicy);
router.delete("/payment-policies/:id", paymentPolicyController.deletePolicy);
router.get("/certificates", adminController.certificates);

/* Blogs */
router.get("/blogs", blogController.adminListBlogs);
router.get("/blogs/:id", blogController.adminGetBlog);
router.post("/blogs", validate(blogPayloadSchema), blogController.adminCreateBlog);
router.put("/blogs/:id", validate(blogUpdateSchema), blogController.adminUpdateBlog);
router.delete("/blogs/:id", blogController.adminDeleteBlog);

/* Contact messages */
router.get("/contacts", contactController.adminListContacts);
router.patch("/contacts/:id/status", validate(contactStatusSchema), contactController.adminUpdateContactStatus);

/* Meetings / live classes */
router.get("/meetings", meetingController.adminListMeetings);
router.post("/meetings", validate(meetingSchema), meetingController.adminCreateMeeting);
router.put("/meetings/:id", validate(meetingUpdateSchema), meetingController.adminUpdateMeeting);
router.delete("/meetings/:id", meetingController.adminDeleteMeeting);
router.post("/meetings/:id/approve", meetingController.adminApproveMeeting);
router.post("/meetings/:id/reject", meetingController.adminRejectMeeting);

/* Assignments + submissions */
router.get("/assignments", assignmentController.adminListAssignments);
router.get("/assignments/:id/analytics", assignmentController.adminAssignmentAnalytics);
router.get("/assignments/:id", assignmentController.adminGetAssignment);
router.post("/assignments", validate(assignmentSchema), assignmentController.adminCreateAssignment);
router.put("/assignments/:id", validate(assignmentUpdateSchema), assignmentController.adminUpdateAssignment);
router.delete("/assignments/:id", assignmentController.adminDeleteAssignment);
router.get("/submissions", assignmentController.adminListSubmissions);
router.get("/submissions/:id", assignmentController.adminGetSubmission);
router.patch("/submissions/:id/review", validate(reviewSchema), assignmentController.adminReviewSubmission);

/* Recorded classes */
router.get("/recorded-classes", recordedClassController.adminListRecordedClasses);
router.get("/recorded-classes/:id", recordedClassController.adminGetRecordedClass);
router.post("/recorded-classes", validate(recordedClassSchema), recordedClassController.adminCreateRecordedClass);
router.put("/recorded-classes/:id", validate(recordedClassUpdateSchema), recordedClassController.adminUpdateRecordedClass);
router.delete("/recorded-classes/:id", recordedClassController.adminDeleteRecordedClass);

/* Settings */
router.get("/settings", adminController.getSettings);
router.put("/settings", adminController.updateSettings);

/* Website Content */
router.get("/website-content", websiteContentController.getHomepageContent);

export default router;
