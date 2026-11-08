import api from "@/services/api";

export interface NotificationItem {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: "booking" | "moderation" | "account" | "system";
  data?: any;
  read: boolean;
  createdAt: string;
}

export const notificationService = {
  async getMine(): Promise<{ notifications: NotificationItem[]; unreadCount: number }> {
    const response = await api.get("/notifications");
    return response.data.data;
  },

  async markAsRead(id: string): Promise<void> {
    await api.patch(`/notifications/${id}/read`);
  },

  async markAllAsRead(): Promise<void> {
    await api.patch("/notifications/read-all");
  },
};

