import api from "@/services/api";

export interface Notification {
  _id: string;
  userId: string;
  actorId: string | null;
  type: string;
  content: string;
  relatedContent: any;
  read: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationResponse {
  notifications: Notification[];
  total: number;
  unreadCount: number;
  totalPages: number;
  page: number;
  limit: number;
}

export const notificationService = {
  async getNotifications(params?: {
    page?: number;
    limit?: number;
    unreadOnly?: boolean;
  }): Promise<NotificationResponse> {
    const response = await api.get("/notifications", { params });
    return response.data.data;
  },

  async markAsRead(id: string): Promise<{ success: boolean; message: string }> {
    const response = await api.patch(`/notifications/${id}/read`);
    return response.data;
  },

  async markAllAsRead(): Promise<{ success: boolean; message: string }> {
    const response = await api.patch("/notifications/read-all");
    return response.data;
  },

  async getUnreadCount(): Promise<{ unreadCount: number }> {
    const response = await api.get("/notifications/unread-count");
    return response.data.data;
  },
};
