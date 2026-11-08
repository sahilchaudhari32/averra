import api from "@/services/api";

export interface NotificationItem {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type?: string;
  data?: any;
  read: boolean;
  createdAt: string;
}

export type AppNotification = NotificationItem;

export const notificationService = {
  async getMine(): Promise<NotificationItem[]> {
    const response = await api.get("/notifications");
    const data = response.data.data;
    if (Array.isArray(data)) return data;
    if (data?.notifications && Array.isArray(data.notifications)) return data.notifications;
    return [];
  },

  async markAsRead(id: string): Promise<void> {
    await api.patch(`/notifications/${id}/read`);
  },

  async markAllAsRead(): Promise<void> {
    await api.patch("/notifications/read-all");
  },
};
