import api from "@/services/api";

export interface UserProfile {
  userId: string;
  username?: string;
  name: string;
  email: string;
  role: string;
  accountStatus?: string;
  bio?: string;
  avatarUrl?: string;
  followersCount?: number;
  followingCount?: number;
  postsCount?: number;
  verificationStatus?: string;
}

export interface FollowResponse {
  followed: boolean;
  unfollowed?: boolean;
}

export interface FollowCounts {
  followersCount: number;
  followingCount: number;
}

export interface IsFollowingResponse {
  isFollowing: boolean;
}

export const followService = {
  async followUser(userId: string): Promise<FollowResponse> {
    const response = await api.post(`/follows/${userId}/follow`);
    return response.data.data;
  },

  async unfollowUser(userId: string): Promise<FollowResponse> {
    const response = await api.delete(`/follows/${userId}/follow`);
    return response.data.data;
  },

  async getFollowers(userId: string, params?: { page?: number; limit?: number }): Promise<{
    followers: UserProfile[];
    total: number;
    totalPages: number;
    page: number;
    limit: number;
  }> {
    const response = await api.get(`/follows/${userId}/followers`, { params });
    return response.data.data;
  },

  async getFollowing(userId: string, params?: { page?: number; limit?: number }): Promise<{
    following: UserProfile[];
    total: number;
    totalPages: number;
    page: number;
    limit: number;
  }> {
    const response = await api.get(`/follows/${userId}/following`, { params });
    return response.data.data;
  },

  async getCounts(userId: string): Promise<FollowCounts> {
    const response = await api.get(`/follows/${userId}/counts`);
    return response.data.data;
  },

  async isFollowing(userId: string): Promise<IsFollowingResponse> {
    const response = await api.get(`/follows/${userId}/is-following`);
    return response.data.data;
  },
};
