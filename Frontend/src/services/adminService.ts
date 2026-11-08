import api from "@/services/api";
import { Experience } from "./experienceService";
import { User } from "./authService";

export interface DashboardStats {
  totalUsers: number;
  totalTourists: number;
  totalInsiders: number;
  totalExperiences: number;
  pendingModeration: number;
  approvedExperiences: number;
  totalBookings: number;
  pendingBookings: number;
  acceptedBookings: number;
  openReports: number;
}

export interface ReportItem {
  _id: string;
  reporterId: {
    _id: string;
    name: string;
    email: string;
  };
  targetType: "experience" | "user";
  targetId: string;
  reason: string;
  details?: string;
  status: "open" | "reviewing" | "resolved" | "dismissed";
  adminNote?: string;
  createdAt: string;
}

export const adminService = {
  async getStats(): Promise<DashboardStats> {
    const response = await api.get("/admin/stats");
    return response.data.data;
  },

  async listUsers(role?: string): Promise<User[]> {
    const response = await api.get("/admin/users", { params: { role } });
    return response.data.data;
  },

  async updateUserStatus(id: string, status: "active" | "suspended"): Promise<User> {
    const response = await api.patch(`/admin/users/${id}/status`, { status });
    return response.data.data.user;
  },

  async getModerationQueue(status?: string): Promise<Experience[]> {
    const response = await api.get("/admin/experiences", { params: { status } });
    return response.data.data;
  },

  async moderateExperience(
    id: string,
    action: "approve" | "reject" | "deactivate",
    reason?: string
  ): Promise<Experience> {
    const response = await api.patch(`/admin/experiences/${id}/moderation`, {
      action,
      reason,
    });
    return response.data.data.experience;
  },

  async listReports(): Promise<ReportItem[]> {
    const response = await api.get("/admin/reports");
    return response.data.data;
  },

  async updateReportStatus(
    id: string,
    status: "open" | "reviewing" | "resolved" | "dismissed",
    adminNote?: string
  ): Promise<ReportItem> {
    const response = await api.patch(`/admin/reports/${id}/status`, { status, adminNote });
    return response.data.data.report;
  },
};

