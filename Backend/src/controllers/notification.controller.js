import { notificationService } from "../services/notification.service.js";

export const notificationController = {
  async getNotifications(req, res, next) {
    try {
      const result = await notificationService.getNotifications({
        userId: req.user.userId,
        page: req.query.page,
        limit: req.query.limit,
        unreadOnly: req.query.unreadOnly === "true",
      });
      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  async markAsRead(req, res, next) {
    try {
      await notificationService.markAsRead(req.params.id, req.user.userId);
      return res.status(200).json({
        success: true,
        message: "Notification marked as read",
      });
    } catch (error) {
      next(error);
    }
  },

  async markAllAsRead(req, res, next) {
    try {
      await notificationService.markAllAsRead(req.user.userId);
      return res.status(200).json({
        success: true,
        message: "All notifications marked as read",
      });
    } catch (error) {
      next(error);
    }
  },

  async getUnreadCount(req, res, next) {
    try {
      const count = await notificationService.getUnreadCount(req.user.userId);
      return res.status(200).json({
        success: true,
        data: { unreadCount: count },
      });
    } catch (error) {
      next(error);
    }
  },
};
