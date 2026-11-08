import api from "@/services/api";

export interface Destination {
  _id: string;
  id: string;
  name: string;
  locationId?: string;
  countryCode: string;
  countryName: string;
  shortDescription: string;
  fullDescription?: string;
  heroImage: string;
  bestTimeToVisit?: string;
  featured: boolean;
  source?: string;
  isDemo?: boolean;
}

export const destinationService = {
  async list(): Promise<Destination[]> {
    const response = await api.get("/destinations");
    return response.data.data || [];
  },

  async getById(id: string): Promise<Destination> {
    const response = await api.get(`/destinations/${id}`);
    return response.data.data;
  },
};

