import api from "@/services/api";

export interface Collection {
  _id: string;
  userId: string;
  name: string;
  description: string;
  coverImage: string;
  isPublic: boolean;
  isShareable: boolean;
  shareToken: string;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCollectionData {
  name: string;
  description?: string;
  coverImage?: string;
  isPublic?: boolean;
  isShareable?: boolean;
}

export interface BookmarkResponse {
  bookmarked: boolean;
}

export const collectionService = {
  async createCollection(data: CreateCollectionData): Promise<{ collection: Collection }> {
    const response = await api.post("/collections", data);
    return response.data.data;
  },

  async getCollections(): Promise<{ collections: Collection[] }> {
    const response = await api.get("/collections");
    return response.data.data;
  },

  async getCollectionById(id: string): Promise<{ collection: Collection }> {
    const response = await api.get(`/collections/${id}`);
    return response.data.data;
  },

  async updateCollection(id: string, data: Partial<CreateCollectionData>): Promise<{ collection: Collection }> {
    const response = await api.patch(`/collections/${id}`, data);
    return response.data.data;
  },

  async deleteCollection(id: string): Promise<{ success: boolean; message: string }> {
    const response = await api.delete(`/collections/${id}`);
    return response.data;
  },

  async toggleBookmark(data: {
    collectionId: string;
    targetType: string;
    targetId: string;
  }): Promise<BookmarkResponse> {
    const response = await api.post("/collections/bookmark", data);
    return response.data.data;
  },

  async getBookmarks(collectionId: string, params?: { page?: number; limit?: number }): Promise<{
    bookmarks: any[];
    total: number;
    totalPages: number;
    page: number;
    limit: number;
  }> {
    const response = await api.get(`/collections/${collectionId}/bookmarks`, { params });
    return response.data.data;
  },
};
