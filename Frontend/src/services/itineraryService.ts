import api from "@/services/api";

export interface ItineraryItem {
  experienceId: string;
  date?: string;
  dayIndex?: number;
  order?: number;
}

export interface Itinerary {
  _id: string;
  userId: string;
  name: string;
  city: string;
  startDate?: string;
  endDate?: string;
  items: ItineraryItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateItineraryData {
  name: string;
  city?: string;
  startDate?: string;
  endDate?: string;
  items?: ItineraryItem[];
}

export interface UpdateItineraryData {
  name?: string;
  city?: string;
  startDate?: string;
  endDate?: string;
  items?: ItineraryItem[];
}

export const itineraryService = {
  async list(): Promise<Itinerary[]> {
    const response = await api.get("/itineraries");
    return response.data.data;
  },

  async create(data: CreateItineraryData): Promise<Itinerary> {
    const response = await api.post("/itineraries", data);
    return response.data.data.itinerary;
  },

  async getById(id: string): Promise<Itinerary> {
    const response = await api.get(`/itineraries/${id}`);
    return response.data.data.itinerary;
  },

  async update(id: string, data: UpdateItineraryData): Promise<Itinerary> {
    const response = await api.patch(`/itineraries/${id}`, data);
    return response.data.data.itinerary;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/itineraries/${id}`);
  },
};
