import api from "@/services/api";

export interface Booking {
  _id: string;
  touristId: string;
  hostId: string;
  experienceId: string | any;
  requestedDate: string;
  partySize: number;
  totalPrice?: number;
  currency?: string;
  message: string;
  status: "pending" | "accepted" | "rejected" | "cancelled" | "completed";
  hostResponse?: string;
  createdAt: string;
  updatedAt: string;
  experience?: {
    _id: string;
    title: string;
    images?: string[];
    media?: Array<{ imageUrl?: string; url?: string }>;
    price: number;
    currency?: string;
    priceUnit?: string;
    city: string;
    neighbourhood?: string;
    durationMinutes?: number;
    isDemo?: boolean;
  };
  tourist?: {
    _id: string;
    name: string;
    email: string;
    avatarUrl?: string;
    phone?: string;
  };
  host?: {
    name: string;
    email: string;
    phonePublic?: string;
    whatsappPublic?: string;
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

  async cancel(id: string): Promise<Booking> {
    const response = await api.patch(`/bookings/${id}/cancel`);
    return response.data.data.booking;
  },

  async getAll(status?: string): Promise<Booking[]> {
    const response = await api.get("/bookings/all", { params: { status } });
    return response.data.data || [];
  },
};
