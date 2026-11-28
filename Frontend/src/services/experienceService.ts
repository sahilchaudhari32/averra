import api from "@/services/api";
import type {
  CreateExperienceData,
  Experience,
  ExperienceFilters,
  ExperienceListResponse,
  UpdateExperienceData,
} from "@/types/experience.types";

export * from "@/types/experience.types";

export const experienceService = {
  async list(filters?: ExperienceFilters): Promise<ExperienceListResponse> {
    const response = await api.get("/experiences", { params: filters });
    const list = response.data.data || response.data.experiences || [];
    const meta = response.data.meta || {
      page: 1,
      limit: list.length,
      total: list.length,
      totalPages: 1,
    };
    return { experiences: list, meta };
  },

  async getById(id: string): Promise<Experience> {
    const response = await api.get(`/experiences/${id}`);
    const data = response.data.data;
    return data.experience || data;
  },

  async create(data: CreateExperienceData): Promise<Experience> {
    const response = await api.post("/experiences", data);
    return response.data.data.experience;
  },

  async update(id: string, data: UpdateExperienceData): Promise<Experience> {
    const response = await api.patch(`/experiences/${id}`, data);
    return response.data.data.experience;
  },

  async getHostExperiences(): Promise<Experience[]> {
    const response = await api.get("/experiences/hosts/me/experiences");
    return response.data.data;
  },

  async moderate(
    id: string,
    action: "approve" | "reject" | "deactivate",
    reason?: string
  ): Promise<Experience> {
    const response = await api.patch(`/admin/experiences/${id}/moderation`, { action, reason });
    return response.data.data.experience;
  },
};
