import api from "@/services/api";

export interface Report {
  _id: string;
  reporterId: string;
  targetType: "experience" | "user";
  targetId: string;
  reason: string;
  details: string;
  status: "open" | "reviewing" | "resolved" | "dismissed";
  adminNote: string;
  createdAt: string;
}

export interface CreateReportData {
  targetType: "experience" | "user";
  targetId: string;
  reason: string;
  details?: string;
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
}

export const adminService = {
  async getModerationQueue(status?: string): Promise<any[]> {
    const response = await api.get("/admin/experiences", {
      params: status ? { status } : undefined,
    });
    return response.data.data;
  },

  async moderateExperience(
    id: string,
    action: "approve" | "reject" | "deactivate",
    reason?: string
  ): Promise<any> {
    const response = await api.patch(`/admin/experiences/${id}/moderation`, {
      action,
      reason,
    });
    return response.data.data.experience;
  },

  async getUsers(): Promise<AdminUser[]> {
    const response = await api.get("/admin/users");
    return response.data.data;
  },

  async getReports(): Promise<Report[]> {
    const response = await api.get("/admin/reports");
    return response.data.data;
  },
};

export const reportService = {
  async create(data: CreateReportData): Promise<Report> {
    const response = await api.post("/reports", data);
    return response.data.data.report;
  },
};
