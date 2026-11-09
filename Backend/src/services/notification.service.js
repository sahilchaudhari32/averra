import Notification from "../models/notification.model.js";

export const notificationService = {
  async getNotifications({ userId, page = 1, limit = 50, unreadOnly = false }) {
    const filter = { userId };
    if (unreadOnly) {
      filter.read = false;
    }

    const skip = (Math.max(1, Number(page)) - 1) * Number(limit);

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Notification.countDocuments(filter),
      Notification.countDocuments({ userId, read: false }),
    ]);

    return {
      notifications,
      total,
      unreadCount,
      totalPages: Math.ceil(total / Number(limit)),
      page: Number(page),
      limit: Number(limit),
    };
  },

  async markAsRead(notificationId, userId) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { read: true },
      { new: true }
    );
    if (!notification) {
      const error = new Error("Notification not found");
      error.statusCode = 404;
      throw error;
    }
    return notification;
  },

  async markAllAsRead(userId) {
    await Notification.updateMany({ userId, read: false }, { read: true });
    return { success: true, message: "All notifications marked as read" };
  },

  async getUnreadCount(userId) {
    return Notification.countDocuments({ userId, read: false });
  },

  async createNotification({ userId, actorId, type, content, relatedContent = {} }) {
    // Prevent duplicate notifications for the same event within a short window
    const existing = await Notification.findOne({
      userId,
      actorId,
      type,
      createdAt: { $gt: new Date(Date.now() - 60 * 60 * 1000) }, // within 1 hour
    });

    if (existing) {
      return existing;
    }

    return Notification.create({
      userId,
      actorId: actorId || null,
      type,
      content,
      relatedContent,
      read: false,
    });
  },
};
