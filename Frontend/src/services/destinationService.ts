import api from "@/services/api";

export interface FeaturedBanner {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  destinationId?: string;
  isSponsored: boolean;
  sponsoredLabel?: string;
  countryName: string;
  tag?: string;
}

export interface Destination {
  _id: string;
  id: string;
  name: string;
  countryName: string;
  countryCode: string;
  shortDescription: string;
  fullDescription?: string;
  heroImage: string;
  bestTimeToVisit: string;
  featured: boolean;
  rankingScore?: number;
  rankingLabel?: string;
}

export interface CountryOption {
  code: string;
  name: string;
  flagUrl?: string;
  locationCount?: number;
}

export const destinationService = {
  async list(params?: { country?: string }): Promise<Destination[]> {
    const response = await api.get("/destinations", { params });
    return response.data.data;
  },

  async getById(id: string): Promise<Destination> {
    const response = await api.get(`/destinations/${id}`);
    return response.data.data;
  },

  async getCountries(): Promise<CountryOption[]> {
    const response = await api.get("/destinations/countries");
    return response.data.data;
  },

  async getFeaturedBanners(country: string): Promise<FeaturedBanner[]> {
    const response = await api.get("/destinations/featured", { params: { country } });
    return response.data.data;
  },
};
