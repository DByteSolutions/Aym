import asyncHandler from "../../utils/asyncHandler.js";
import ApiResponse from "../../utils/ApiResponse.js";
import ApiError from "../../utils/ApiError.js";
import {
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearReadNotifications,
} from "../../services/notification.service.js";

/**
 * Get notifications for the authenticated user
 */
export const getNotifications = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const unreadOnly = req.query.unreadOnly === "true";

  const result = await getUserNotifications({
    userId,
    page,
    limit,
    unreadOnly,
  });

  ApiResponse.success(res, {
    message: "Notifications fetched successfully",
    data: result,
  });
});

/**
 * Mark a notification as read
 */
export const markNotificationAsRead = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const notification = await markAsRead(id, userId);

  ApiResponse.success(res, {
    message: "Notification marked as read",
    data: notification,
  });
});

/**
 * Mark all notifications as read
 */
export const markAllNotificationsAsRead = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const result = await markAllAsRead(userId);

  ApiResponse.success(res, {
    message: "All notifications marked as read",
    data: result,
  });
});

/**
 * Delete a notification
 */
export const deleteOneNotification = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const notification = await deleteNotification(id, userId);

  ApiResponse.success(res, {
    message: "Notification deleted",
    data: notification,
  });
});

/**
 * Clear all read notifications
 */
export const clearAllReadNotifications = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const result = await clearReadNotifications(userId);

  ApiResponse.success(res, {
    message: "Read notifications cleared",
    data: result,
  });
});
