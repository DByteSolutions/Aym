import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteOneNotification,
  clearAllReadNotifications,
} from "../controllers/notification/notification.controller.js";

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// Get notifications with pagination
router.get("/", getNotifications);

// Mark a notification as read
router.patch("/:id/read", markNotificationAsRead);

// Mark all notifications as read
router.patch("/read-all", markAllNotificationsAsRead);

// Delete a specific notification
router.delete("/:id", deleteOneNotification);

// Clear all read notifications
router.delete("/clear-read", clearAllReadNotifications);

export default router;
