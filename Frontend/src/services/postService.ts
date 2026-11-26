import api from "@/services/api";

export interface Post {
  _id: string;
  authorId: string | {
    _id: string;
    name: string;
    username?: string;
    avatarUrl?: string;
    role?: string;
    verificationStatus?: string;
  };
  title: string;
  caption: string;
  destinationId?: string;
  destinationName?: string;
  locationId?: string;
  locationName?: string;
  countryName?: string;
  countryCode?: string;
  coordinates?: { type: string; coordinates: [number, number] };
  locationPrivacy: string;
  category: string;
  images: Array<{
    url: string;
    thumbnailUrl: string;
    publicId: string;
    caption: string;
    order: number;
  }>;
  hashtags: string[];
  mentions: string[];
  travelInfo: {
    bestTimeToVisit?: string;
    estimatedDuration?: string;
    difficulty?: string;
    entryFee?: string;
    accessibility?: string;
    safetyInformation?: string;
  };
  included?: string[];
  notIncluded?: string[];
  safetyDetails?: string[];
  isHiddenGem?: boolean;
  ratingAverage?: number;
  reviewCount?: number;
  distanceKm?: number;
  status: string;
  isDraft: boolean;
  likeCount: number;
  commentCount: number;
  saveCount: number;
  reportCount: number;
  moderationStatus: string;
  createdAt: string;
  updatedAt: string;
  author?: {
    _id: string;
    name: string;
    username: string;
    avatarUrl: string;
    role: string;
    verificationStatus: string;
  };
}

export interface CreatePostData {
  title: string;
  caption: string;
  destinationId?: string;
  destinationName?: string;
  locationId?: string;
  locationName?: string;
  countryName?: string;
  countryCode?: string;
  coordinates?: { latitude: number; longitude: number };
  locationPrivacy?: string;
  category: string;
  images: Array<{ url: string; thumbnailUrl?: string; publicId?: string; caption?: string; order?: number }>;
  hashtags?: string[];
  mentions?: string[];
  travelInfo?: any;
  included?: string[];
  notIncluded?: string[];
  safetyDetails?: string[];
  isHiddenGem?: boolean;
  status?: string;
  isDraft?: boolean;
  idempotencyKey?: string;
}

export interface PostFeedResponse {
  posts: Post[];
  total: number;
  totalPages: number;
  page: number;
  limit: number;
  users?: Array<{
    _id: string;
    name: string;
    username?: string;
    avatarUrl?: string;
    role?: string;
    bio?: string;
  }>;
}

export const postService = {
  async createPost(data: CreatePostData): Promise<{ post: Post }> {
    const response = await api.post("/posts", data);
    return response.data.data;
  },

  async getPosts(params?: {
    page?: number;
    limit?: number;
    category?: string;
    authorId?: string;
    country?: string;
    isHiddenGem?: boolean;
    status?: string;
    moderationStatus?: string;
    sort?: string;
  }): Promise<PostFeedResponse> {
    const response = await api.get("/posts", { params });
    return response.data.data;
  },

  async getPostById(id: string): Promise<{ post: Post }> {
    const response = await api.get(`/posts/${id}`);
    return response.data.data;
  },

  async updatePost(id: string, data: Partial<CreatePostData>): Promise<{ post: Post }> {
    const response = await api.patch(`/posts/${id}`, data);
    return response.data.data;
  },

  async deletePost(id: string): Promise<{ success: boolean; message: string }> {
    const response = await api.delete(`/posts/${id}`);
    return response.data;
  },

  async toggleLike(id: string): Promise<{ liked: boolean; likeCount: number }> {
    const response = await api.post(`/posts/${id}/like`);
    return response.data.data;
  },

  async getNearbyPosts(params: {
    longitude: number;
    latitude: number;
    maxDistance?: number;
    isHiddenGem?: boolean;
    page?: number;
    limit?: number;
  }): Promise<PostFeedResponse> {
    const response = await api.get("/posts/nearby", { params });
    return response.data.data;
  },

  async searchPosts(params: { query: string; page?: number; limit?: number }): Promise<PostFeedResponse> {
    const response = await api.get("/posts/search", { params });
    return response.data.data;
  },

  async uploadImage(uri: string): Promise<{ url: string; publicId: string; thumbnailUrl: string }> {
    const formData = new FormData();
    const filename = uri.split("/").pop() || `photo_${Date.now()}.jpg`;
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : "image/jpeg";
    formData.append("image", { uri, name: filename, type } as any);
    const response = await api.post("/media/image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data.data;
  },
};
