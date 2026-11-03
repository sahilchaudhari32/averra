import api from "@/services/api";

export interface Booking {
  _id: string;
  touristId: string;
  hostId: string;
  experienceId: string;
  requestedDate: string;
  partySize: number;
  message: string;
  status: "pending" | "accepted" | "rejected" | "cancelled";
  hostResponse: string;
  createdAt: string;
  updatedAt: string;
  experience?: {
    _id: string;
    title: string;
    images: string[];
    price: number;
    city: string;
    durationMinutes: number;
  };
  tourist?: {
    _id: string;
    name: string;
    email: string;
    avatarUrl: string;
  };
}

export interface CreateBookingData {
  experienceId: string;
  requestedDate: string;
  partySize: number;
  message?: string;
}

export interface UpdateBookingStatusData {
  status: "accepted" | "rejected";
  hostResponse?: string;
}

export const bookingService = {
  async create(data: CreateBookingData): Promise<Booking> {
    const response = await api.post("/bookings", data);
    return response.data.data.booking;
  },

  async getMine(): Promise<Booking[]> {
    const response = await api.get("/bookings/mine");
    return response.data.data;
  },

  async getHostBookings(): Promise<Booking[]> {
    const response = await api.get("/bookings/host");
    return response.data.data;
  },

  async updateStatus(
    id: string,
    data: UpdateBookingStatusData
  ): Promise<Booking> {
    const response = await api.patch(`/bookings/${id}/status`, data);
    return response.data.data.booking;
  },
};
