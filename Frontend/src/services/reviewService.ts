import api from "@/services/api";

export interface Review {
  _id: string;
  experienceId: string;
  touristId: {
    _id: string;
    name: string;
    avatarUrl?: string;
  };
  reviewerDisplayName: string;
  rating: number;
  reviewText: string;
  createdAt: string;
  isDemo?: boolean;
}

export const reviewService = {
  async getByExperience(experienceId: string): Promise<Review[]> {
    const response = await api.get(`/reviews/experience/${experienceId}`);
    return response.data.data || [];
  },

  async addReview(data: {
    experienceId: string;
    bookingId: string;
    rating: number;
    reviewText: string;
  }): Promise<Review> {
    const response = await api.post("/reviews", data);
    return response.data.data;
  },
};

