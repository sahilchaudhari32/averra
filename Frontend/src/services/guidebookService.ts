import api from "@/services/api";

export interface GuidebookSectionItem {
  _id?: string;
  title: string;
  content: string;
}

export interface Guidebook {
  _id: string;
  id: string;
  destinationId: string;
  title: string;
  author: string;
  version: string;
  sections: GuidebookSectionItem[];
  source: string;
  isDemo?: boolean;
}

export const guidebookService = {
  async getForPlace(params: { destinationId?: string; place?: string }): Promise<Guidebook[]> {
    const response = await api.get("/guidebooks", { params });
    return response.data?.data || [];
  },

  async getById(id: string): Promise<Guidebook | null> {
    const response = await api.get(`/guidebooks/${id}`);
    return response.data?.data || null;
  },
};
