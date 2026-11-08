import api from "@/services/api";

export interface PopulatedPlace {
  _id: string;
  id: string;
  geonameId?: number;
  name: string;
  asciiName: string;
  countryCode: string;
  countryName: string;
  admin1Code?: string;
  latitude: number;
  longitude: number;
  population?: number;
  timezone?: string;
  isDemo?: boolean;
}

export const locationService = {
  async search(query: string, country?: string): Promise<PopulatedPlace[]> {
    const response = await api.get("/locations/search", {
      params: { q: query, country, limit: 15 },
    });
    return response.data.data || [];
  },

  async getById(id: string): Promise<PopulatedPlace> {
    const response = await api.get(`/locations/${id}`);
    return response.data.data;
  },
};

