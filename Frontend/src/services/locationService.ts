import api from "@/services/api";

export interface Location {
  _id: string;
  id: string;
  name: string;
  countryName: string;
  countryCode: string;
  admin1Code: string;
  latitude: number | null;
  longitude: number | null;
  category: string;
  description: string;
  isUserSubmitted: boolean;
  submittedBy?: string;
  verificationStatus: string;
  coordinatesPrivacy: string;
  coordinates?: { type: string; coordinates: [number, number] };
  approximateCoordinates?: { latitude: number; longitude: number };
  images: Array<{ url: string; publicId: string; caption: string }>;
  bestTimeToVisit: string;
  estimatedDuration: string;
  difficulty: string;
  entryFee: string;
  parking: string;
  transportation: string;
  accessibility: string;
  facilities: string;
  safetyInformation: string;
  environmentalGuidelines: string;
  likeCount: number;
  saveCount: number;
  reviewCount: number;
  ratingAverage: number;
  reportCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface LocationResponse {
  locations: Location[];
  total: number;
  totalPages: number;
  page: number;
  limit: number;
}

export interface CreateLocationData {
  name: string;
  country: string;
  stateRegion?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  category?: string;
  description?: string;
  images?: Array<{ url: string; publicId?: string; caption?: string }>;
  bestTimeToVisit?: string;
  estimatedDuration?: string;
  travelDifficulty?: string;
  entryFee?: string;
  parking?: string;
  transportation?: string;
  accessibility?: string;
  facilities?: string;
  safetyInformation?: string;
  environmentalGuidelines?: string;
  locationPrivacy?: string;
}

export const locationService = {
  async createLocation(data: CreateLocationData): Promise<{ location: Location }> {
    const response = await api.post("/locations", data);
    return response.data.data;
  },

  async getLocations(params?: {
    page?: number;
    limit?: number;
    category?: string;
    country?: string;
    verificationStatus?: string;
    near?: string;
    maxDistance?: number;
  }): Promise<LocationResponse> {
    const response = await api.get("/locations", { params });
    return response.data.data;
  },

  async getLocationById(id: string): Promise<{ location: Location }> {
    const response = await api.get(`/locations/${id}`);
    return response.data.data;
  },

  async searchLocations(params: { query: string; page?: number; limit?: number }): Promise<LocationResponse> {
    const response = await api.get("/locations/search", { params });
    return response.data.data;
  },

  async getPendingLocations(params?: { page?: number; limit?: number }): Promise<LocationResponse> {
    const response = await api.get("/locations/pending", { params });
    return response.data.data;
  },
};
