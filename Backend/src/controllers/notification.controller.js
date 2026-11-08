import Notification from "../models/notification.model.js";

export const notificationController = {
  async getMyNotifications(req, res, next) {
    try {
      const notifications = await Notification.find({ userId: req.user.userId })
        .sort({ createdAt: -1 })
        .limit(30);

      const unreadCount = await Notification.countDocuments({
        userId: req.user.userId,
        read: false,
      });

      return res.status(200).json({
        success: true,
        message: "Notifications retrieved",
        data: {
          notifications,
          unreadCount,
        },
      });
    } catch (error) {
      next(error);
    }
  },

  async markAsRead(req, res, next) {
    try {
      await Notification.updateMany(
        { userId: req.user.userId, _id: req.params.id },
        { $set: { read: true } }
      );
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
      await Notification.updateMany(
        { userId: req.user.userId, read: false },
        { $set: { read: true } }
      );
      return res.status(200).json({
        success: true,
        message: "All notifications marked as read",
      });
    } catch (error) {
      next(error);
    }
  },
};

