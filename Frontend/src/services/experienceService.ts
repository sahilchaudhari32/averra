import api from "@/services/api";

export interface Experience {
  _id: string;
  hostId: string;
  title: string;
  summary: string;
  description: string;
  category: string;
  tags: string[];
  city: string;
  neighbourhood: string;
  approximateAddress: string;
  price: number;
  currency: string;
  durationMinutes: number;
  minGroupSize: number;
  maxGroupSize: number;
  images: string[];
  inclusions: string[];
  requirements: string[];
  status: string;
  rejectionReason: string;
  ratingAverage: number;
  ratingCount: number;
  host?: {
    _id: string;
    name: string;
    bio: string;
    avatarUrl: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ExperienceListResponse {
  experiences: Experience[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ExperienceFilters {
  q?: string;
  city?: string;
  category?: string;
  priceMin?: number;
  priceMax?: number;
  durationMin?: number;
  durationMax?: number;
  page?: number;
  limit?: number;
  sort?: string;
}

export interface CreateExperienceData {
  title: string;
  summary?: string;
  description: string;
  category: string;
  tags?: string[];
  city: string;
  neighbourhood?: string;
  approximateAddress?: string;
  price: number;
  currency?: string;
  durationMinutes: number;
  minGroupSize?: number;
  maxGroupSize?: number;
  images?: string[];
  inclusions?: string[];
  requirements?: string[];
}

export interface UpdateExperienceData {
  title?: string;
  summary?: string;
  description?: string;
  category?: string;
  city?: string;
  price?: number;
  durationMinutes?: number;
  minGroupSize?: number;
  maxGroupSize?: number;
  images?: string[];
  inclusions?: string[];
  requirements?: string[];
  status?: string;
}

export const experienceService = {
  async list(filters?: ExperienceFilters): Promise<ExperienceListResponse> {
    const response = await api.get("/experiences", { params: filters });
    return response.data;
  },

  async getById(id: string): Promise<Experience> {
    const response = await api.get(`/experiences/${id}`);
    return response.data.data.experience;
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
    const response = await api.patch(`/admin/experiences/${id}/moderation`, {
      action,
      reason,
    });
    return response.data.data.experience;
  },
};
