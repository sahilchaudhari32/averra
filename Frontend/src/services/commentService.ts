import api from "@/services/api";

export interface Comment {
  _id: string;
  postId: string;
  authorId: string;
  parentId: string | null;
  content: string;
  images: Array<{ url: string; publicId: string }>;
  likeCount: number;
  status: string;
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

export interface CommentResponse {
  comments: Comment[];
  total: number;
  totalPages: number;
  page: number;
  limit: number;
}

export interface LikeResponse {
  liked: boolean;
  likeCount: number;
}

export const commentService = {
  async getComments(params: {
    postId: string;
    page?: number;
    limit?: number;
    parentId?: string | null;
  }): Promise<CommentResponse> {
    const response = await api.get(`/comments/posts/${params.postId}`, {
      params: { page: params.page, limit: params.limit, parentId: params.parentId },
    });
    return response.data.data;
  },

  async createComment(data: {
    postId: string;
    content: string;
    images?: Array<{ url: string; publicId?: string }>;
    parentId?: string | null;
  }): Promise<{ comment: Comment }> {
    const response = await api.post(`/comments/posts/${data.postId}`, data);
    return response.data.data;
  },

  async updateComment(id: string, content: string): Promise<{ comment: Comment }> {
    const response = await api.patch(`/comments/${id}`, { content });
    return response.data.data;
  },

  async deleteComment(id: string): Promise<{ success: boolean; message: string }> {
    const response = await api.delete(`/comments/${id}`);
    return response.data;
  },

  async toggleLike(id: string, targetType: string = "post"): Promise<LikeResponse> {
    const response = await api.post(`/comments/${id}/like`, {}, { params: { targetType } });
    return response.data.data;
  },
};
