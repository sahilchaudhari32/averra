import api from "@/services/api";

export interface Review {
  _id: string;
  experienceId: string;
  reviewerId: {
    _id: string;
    name: string;
    avatarUrl?: string;
  };
  reviewerDisplayName?: string;
  rating: number;
  comment: string;
  reviewText?: string;
  createdAt: string;
}

export interface PostReview {
  _id: string;
  postId: string;
  reviewerId: {
    _id: string;
    name: string;
    username: string;
    avatarUrl?: string;
  };
  rating: number;
  reviewText: string;
  status: string;
  createdAt: string;
}

export interface PostReviewsResponse {
  reviews: PostReview[];
  total: number;
  totalPages: number;
  page: number;
  ratingAverage: number;
  reviewCount: number;
  ratingBreakdown: Record<string, number>;
}

export const reviewService = {
  async getByExperience(experienceId: string): Promise<Review[]> {
    const response = await api.get(`/reviews/experience/${experienceId}`);
    return response.data.data || [];
  },

  async create(data: { experienceId: string; rating: number; comment: string }): Promise<Review> {
    const response = await api.post("/reviews", data);
    return response.data.data;
  },

  async getPostReviews(
    postId: string,
    params?: { page?: number; limit?: number }
  ): Promise<PostReviewsResponse> {
    const response = await api.get(`/reviews/post/${postId}`, { params });
    return response.data.data;
  },

  async addPostReview(postId: string, data: { rating: number; reviewText: string }): Promise<{ review: PostReview }> {
    const response = await api.post(`/reviews/post/${postId}`, data);
    return response.data.data;
  },
};
